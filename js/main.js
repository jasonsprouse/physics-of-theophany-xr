import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { AudioManager } from './audioManager.js?v=2.3';
import { ObservatoryScene } from './observatoryScene.js?v=2.3';
import { BOOTH_DEFS } from './boothData.js?v=2.3';
import { BoothManager } from './boothManager.js?v=2.3';
import { ExhibitPavilion } from './exhibitPavilion.js?v=2.3';
import { HoloScapeManager, HOLO_SCAPES, render2DHoloScape } from './holoScapes.js?v=2.3';
import { DocentNPC } from './docentNPC.js?v=2.3';
import { XRControllerManager } from './xrController.js?v=2.3';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Multi-tier safe WebGLRenderer creation so hardware-constrained or sandboxed
 * browser contexts degrade smoothly instead of crashing immediately.
 */
function createSafeWebGLRenderer(forceFallback2D = false) {
  if (forceFallback2D) {
    throw new Error('Forced 2D fallback mode via query parameter');
  }
  // Tier 1: Preferred high-performance antialiased WebGL
  try {
    return new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch (e1) {
    console.warn('WebGL Tier 1 failed, trying default/software-tolerant fallback:', e1?.message || e1);
  }
  // Tier 2: Software-tolerant, default/low-power, no antialias
  for (const pref of ['default', 'low-power']) {
    try {
      return new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: pref,
        failIfMajorPerformanceCaveat: false
      });
    } catch (e2) {
      console.warn(`WebGL Tier 2 (${pref}) failed:`, e2?.message || e2);
    }
  }
  // Tier 3: Manual webgl2 / webgl / experimental-webgl context
  const canvas = document.createElement('canvas');
  const opts = { alpha: false, antialias: false, failIfMajorPerformanceCaveat: false };
  const ctx = canvas.getContext('webgl2', opts)
    || canvas.getContext('webgl', opts)
    || canvas.getContext('experimental-webgl', opts);
  if (ctx) {
    return new THREE.WebGLRenderer({ canvas, context: ctx, antialias: false });
  }
  throw new Error('WebGL context disabled by browser (GL_VENDOR = Disabled)');
}

class TheophanyApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();
    this.activeBoothId = 'foundations';
    this.activeReaderBooth = null;
    this.lastUnlockTime = 0;
    this.isFallback2D = false;
    this.fallback2DScapeId = 'omega_vortex';
    this.fallback2DImmersed = true;
    this.fallbackCam = { yaw: 0, pitch: 0.06 };
    this.fallbackBooths = [];

    // Camera yaw/pitch for smooth drag-look when pointer isn't locked
    this.yaw = 0;
    this.pitch = 0;
    this.isDragging = false;
    this.dragMoved = false;
    this.dragStart = { x: 0, y: 0 };

    const q = new URLSearchParams(window.location.search);
    const force2D = q.get('fallback2d') === '1';

    this.initAudio();

    try {
      this.initThree(force2D);
      this.initScene();
      this.initXR();
      this.initDesktopControls();
      this.initHUD();
      this.teleportToPreset('observatory', false);
    } catch (webglErr) {
      console.warn('Entering graceful 2D Interactive Observatory Mode:', webglErr?.message || webglErr);
      this.init2DFallbackMode(webglErr);
      this.initHUD();
    }

    window.addEventListener('resize', () => this.onWindowResize());
  }

  // ---------- 3D WebGL + WebXR Initialization ----------
  initThree(force2D = false) {
    this.renderer = createSafeWebGLRenderer(force2D);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.xr.enabled = true;
    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050711);
    this.scene.fog = new THREE.FogExp2(0x050711, 0.015);

    this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 175);
    this.camera.position.set(0, 1.65, 0);
    this.camera.rotation.order = 'YXZ';

    this.dolly = new THREE.Group();
    this.dolly.position.set(0, 0, 1.8);
    this.dolly.add(this.camera);
    this.scene.add(this.dolly);

    // Handle live GPU context loss gracefully
    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.showNotification('WebGL context paused by GPU — waiting to restore...');
    });
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.boothManager?.refreshAllScreens();
      this.showNotification('WebGL 3D Observatory restored!');
    });

    // WebXR Button
    const vrBtn = VRButton.createButton(this.renderer);
    document.body.appendChild(vrBtn);

    this.renderer.xr.addEventListener('sessionstart', () => {
      this.audioManager.resumeAudioContext();
      this.docent?.unlockVoice();
      document.getElementById('hud-overlay').style.display = 'none';
      document.getElementById('instructions-modal')?.classList.add('hidden');
      this.boothManager?.refreshAllScreens();
    });

    this.renderer.xr.addEventListener('sessionend', () => {
      document.getElementById('hud-overlay').style.display = 'flex';
    });
  }

  // ---------- Graceful 2D Interactive Observatory Fallback (Zero Crash when WebGL is Disabled) ----------
  init2DFallbackMode() {
    this.isFallback2D = true;
    this.container.innerHTML = '';

    const canvas = document.createElement('canvas');
    canvas.id = 'fallback-2d-canvas';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.cssText = 'width:100%;height:100%;display:block;cursor:grab;';
    this.container.appendChild(canvas);
    this.fallbackCanvas = canvas;
    this.fallbackCtx = canvas.getContext('2d');

    // Full 360° mouse-drag look-around in Software-3D mode!
    let dragging2D = false;
    let lastX = 0;
    let lastY = 0;
    canvas.addEventListener('pointerdown', (e) => {
      dragging2D = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging2D) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      this.fallbackCam.yaw -= dx * 0.0055;
      this.fallbackCam.pitch = Math.max(-0.85, Math.min(0.85, this.fallbackCam.pitch - dy * 0.0042));
    });
    window.addEventListener('pointerup', () => {
      dragging2D = false;
      canvas.style.cursor = 'grab';
    });

    // Lightweight Booth state mirrors so 100% of slides, Rigor Audits, Sources & Narration work identically!
    this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    this.fallbackBooths = BOOTH_DEFS.map((def) => ({
      def,
      data: def.slides,
      index: 0,
      view: 'slide',
      viewIndex: 0,
      narrating: false
    }));

    // Display friendly non-blocking diagnostic banner with 1-click Copy URL & Chrome/Edge instructions
    document.getElementById('webgl-fallback-banner')?.classList.remove('hidden');

    // Keyboard shortcuts + arrow-key 360° camera orbit in Software-3D mode
    document.addEventListener('keydown', (e) => {
      const readerOpen = !document.getElementById('reader-modal')?.classList.contains('hidden');
      if (e.code === 'Escape') {
        if (readerOpen) { this.closeReader(); return; }
        this.toggleScapesDrawer(false);
        return;
      }
      if (e.code === 'KeyG') { this.toggleScapesDrawer(); return; }
      if (e.code === 'KeyR') {
        if (readerOpen) this.closeReader();
        else this.openReader(this.getTargetBooth());
      } else if (e.code === 'KeyZ') this.commandTargetBooth('prev');
      else if (e.code === 'KeyC') this.commandTargetBooth('next');
      else if (e.code === 'KeyB') this.commandTargetBooth('view');
      else if (e.code === 'KeyX') this.commandTargetBooth('toggle');
      else if (!readerOpen && (e.code === 'ArrowLeft' || e.code === 'KeyA')) this.fallbackCam.yaw += 0.14;
      else if (!readerOpen && (e.code === 'ArrowRight' || e.code === 'KeyD')) this.fallbackCam.yaw -= 0.14;
      else if (!readerOpen && (e.code === 'ArrowUp' || e.code === 'KeyW')) this.fallbackCam.pitch = Math.min(0.85, this.fallbackCam.pitch + 0.1);
      else if (!readerOpen && (e.code === 'ArrowDown' || e.code === 'KeyS')) this.fallbackCam.pitch = Math.max(-0.85, this.fallbackCam.pitch - 0.1);
    });
  }

  initAudio() {
    this.audioManager = new AudioManager((track, isPlaying) => {
      this.updateHUDTrackInfo(track, isPlaying);
    });
  }

  initScene() {
    this.obsScene = new ObservatoryScene(this.scene);

    this.boothManager = new BoothManager(this.scene, {
      onNarrationChange: (active) => this.setVoiceDucked('booth', active),
      onOpenReader: (booth) => this.openReader(booth),
      onNotify: (msg) => this.showNotification(msg)
    });
    this.boothManager.interactableObjects.forEach((o) => this.obsScene.interactableObjects.push(o));

    this.exhibitPavilion = new ExhibitPavilion(this.scene, {
      renderer: this.renderer,
      audioManager: this.audioManager,
      position: [0, 0, 8.2],
      onNotify: (msg) => this.showNotification(msg)
    });
    this.exhibitPavilion.interactableObjects.forEach((o) => this.obsScene.interactableObjects.push(o));

    this.holoScapes = new HoloScapeManager(this.scene, {
      obsScene: this.obsScene,
      onNotify: (msg) => this.showNotification(msg),
      onImmersionChange: (scapeDef) => this.updateImmersionUI(scapeDef)
    });
    this.holoScapes.interactableObjects.forEach((o) => this.obsScene.interactableObjects.push(o));

    this.docent = new DocentNPC(this.scene, {
      boothManager: this.boothManager,
      exhibitPavilion: this.exhibitPavilion,
      holoScapes: this.holoScapes,
      home: [0, 0, -5.8],
      onVoiceChange: (active) => this.setVoiceDucked('docent', active),
      onNotify: (msg) => this.showNotification(msg)
    });
    this.docent.interactableObjects.forEach((o) => this.obsScene.interactableObjects.push(o));

    this.voiceSources = { booth: false, docent: false };
  }

  setVoiceDucked(src, active) {
    if (!this.voiceSources) this.voiceSources = {};
    this.voiceSources[src] = Boolean(active);
    const any = Boolean(this.voiceSources.booth || this.voiceSources.docent);
    this.audioManager.setDucked(any);
  }

  initXR() {
    this.xrController = new XRControllerManager(
      this.renderer,
      this.scene,
      this.camera,
      this.dolly,
      this.obsScene.interactableObjects,
      (action) => this.handleAction(action)
    );
  }

  initDesktopControls() {
    this.controls = new PointerLockControls(this.camera, document.body);
    this.move = { f: false, b: false, l: false, r: false, sprint: false };
    this.raycaster = new THREE.Raycaster();
    this.mouseNDC = new THREE.Vector2();

    const reticle = document.getElementById('reticle');
    const tooltip = document.getElementById('hover-tooltip');

    this.controls.addEventListener('lock', () => {
      reticle.style.display = 'block';
      tooltip.style.display = 'none';
      document.getElementById('btn-walk-lock')?.classList.add('active');
    });

    this.controls.addEventListener('unlock', () => {
      this.lastUnlockTime = performance.now();
      reticle.style.display = 'none';
      document.getElementById('btn-walk-lock')?.classList.remove('active');
      this.yaw = this.camera.rotation.y;
      this.pitch = this.camera.rotation.x;
    });

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      if (this.controls.isLocked) {
        this.performCrosshairRaycast();
        return;
      }
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStart = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (this.controls.isLocked) return;
      if (this.isDragging) {
        const dx = e.clientX - this.dragStart.x;
        const dy = e.clientY - this.dragStart.y;
        if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
        this.dragStart = { x: e.clientX, y: e.clientY };
        this.yaw -= dx * 0.0042;
        this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - dy * 0.0036));
        this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
        tooltip.style.display = 'none';
        return;
      }

      if (e.target !== dom) {
        tooltip.style.display = 'none';
        return;
      }
      const hit = this.raycastPointer(e.clientX, e.clientY);
      if (hit && hit.object.userData && hit.object.userData.tooltip) {
        dom.style.cursor = 'pointer';
        tooltip.textContent = hit.object.userData.tooltip;
        tooltip.style.left = `${e.clientX + 14}px`;
        tooltip.style.top = `${e.clientY + 14}px`;
        tooltip.style.display = 'block';
      } else {
        dom.style.cursor = 'grab';
        tooltip.style.display = 'none';
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (!this.dragMoved && e.target === dom) {
        this.docent?.unlockVoice();
        this.audioManager.resumeAudioContext();
        const hit = this.raycastPointer(e.clientX, e.clientY);
        if (hit && hit.object.userData && hit.object.userData.action) {
          this.handleAction(hit.object.userData.action);
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      const readerOpen = !document.getElementById('reader-modal')?.classList.contains('hidden');
      const scapesOpen = !document.getElementById('scapes-drawer')?.classList.contains('hidden');

      if (e.code === 'Escape') {
        if (readerOpen) { this.closeReader(); return; }
        if (scapesOpen) { this.toggleScapesDrawer(false); return; }
        if (this.holoScapes?.activeImmersionId) { this.holoScapes.exitImmersion(); return; }
      }

      switch (e.code) {
        case 'KeyW': case 'ArrowUp': if (!readerOpen) this.move.f = true; break;
        case 'KeyS': case 'ArrowDown': if (!readerOpen) this.move.b = true; break;
        case 'KeyA': case 'ArrowLeft': if (!readerOpen) this.move.l = true; break;
        case 'KeyD': case 'ArrowRight': if (!readerOpen) this.move.r = true; break;
        case 'ShiftLeft': case 'ShiftRight': this.move.sprint = true; break;
        case 'KeyG': this.toggleScapesDrawer(); break;
        case 'KeyZ': this.commandTargetBooth('prev'); break;
        case 'KeyX': this.commandTargetBooth('toggle'); break;
        case 'KeyC': this.commandTargetBooth('next'); break;
        case 'KeyV': this.commandTargetBooth('auto'); break;
        case 'KeyB': this.commandTargetBooth('view'); break;
        case 'KeyR':
          if (readerOpen) this.closeReader();
          else this.openReader(this.getTargetBooth());
          break;
        case 'KeyT':
          this.docent?.unlockVoice();
          if (this.docent?.touring) this.docent.stop(true);
          else this.docent?.startTour();
          break;
        case 'KeyH':
          this.docent?.unlockVoice();
          this.docent?.explainNearest(this.dolly.position);
          break;
        case 'KeyM':
          this.handleAction('vr:toggle_menu');
          break;
        case 'KeyN':
          this.handleAction('next');
          break;
        case 'KeyP':
          this.handleAction('prev');
          break;
      }
    });

    document.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW': case 'ArrowUp': this.move.f = false; break;
        case 'KeyS': case 'ArrowDown': this.move.b = false; break;
        case 'KeyA': case 'ArrowLeft': this.move.l = false; break;
        case 'KeyD': case 'ArrowRight': this.move.r = false; break;
        case 'ShiftLeft': case 'ShiftRight': this.move.sprint = false; break;
      }
    });
  }

  raycastPointer(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);
    return this.firstVisibleHit(this.raycaster.intersectObjects(this.obsScene.interactableObjects, true));
  }

  performCrosshairRaycast() {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const hit = this.firstVisibleHit(this.raycaster.intersectObjects(this.obsScene.interactableObjects, true));
    if (hit && hit.object.userData && hit.object.userData.action) {
      this.handleAction(hit.object.userData.action);
    }
  }

  firstVisibleHit(hits) {
    for (const h of hits) {
      let vis = true;
      let p = h.object;
      while (p) { if (!p.visible) { vis = false; break; } p = p.parent; }
      if (vis) return h;
    }
    return null;
  }

  getTargetBooth() {
    if (this.isFallback2D) {
      return this.activeReaderBooth
        || this.fallbackBooths.find((b) => b.def.id === this.activeBoothId)
        || this.fallbackBooths[0];
    }
    return this.activeReaderBooth
      || this.boothManager.getNearbyBooth(this.dolly.position, 10.5)
      || this.boothManager.getBooth(this.activeBoothId)
      || this.boothManager.booths[0];
  }

  commandTargetBooth(cmd) {
    const b = this.getTargetBooth();
    if (!b) return;
    this.activeBoothId = b.def.id;

    if (this.isFallback2D) {
      const views = ['slide', 'audit', 'sources'];
      if (cmd === 'prev') b.index = (b.index - 1 + b.data.length) % b.data.length;
      else if (cmd === 'next') b.index = (b.index + 1) % b.data.length;
      else if (cmd === 'view') {
        b.viewIndex = (b.viewIndex + 1) % views.length;
        b.view = views[b.viewIndex];
      } else if (cmd === 'toggle' && this.synth) {
        if (b.narrating) {
          this.synth.cancel();
          b.narrating = false;
          this.setVoiceDucked('booth', false);
        } else {
          this.synth.cancel();
          const u = new SpeechSynthesisUtterance(b.data[b.index].narration);
          u.onend = () => { b.narrating = false; this.setVoiceDucked('booth', false); };
          b.narrating = true;
          this.setVoiceDucked('booth', true);
          this.synth.speak(u);
        }
      }
      if (this.activeReaderBooth === b) this.renderReaderModal();
      return;
    }

    this.boothManager.runCommand(`booth:${b.def.id}:${cmd}`);
    if (this.activeReaderBooth === b) this.renderReaderModal();
  }

  // ---------- Unified Action Router ----------
  handleAction(action) {
    if (!action) return;
    this.audioManager.resumeAudioContext();
    this.docent?.unlockVoice();

    if (action === 'play') { this.audioManager.togglePlay(); return; }
    if (action === 'next') { this.audioManager.nextTrack(); return; }
    if (action === 'prev') { this.audioManager.prevTrack(); return; }

    if (action.startsWith('holo:')) {
      if (this.isFallback2D) {
        const parts = action.split(':');
        if (parts[1] === 'exit') {
          this.fallback2DImmersed = false;
          this.updateImmersionUI(null);
          this.showNotification('Returned to Software-3D Observatory Preview');
        } else if (parts[1] && parts[1] !== 'all_on' && parts[1] !== 'all_off') {
          this.fallback2DScapeId = parts[1];
          this.fallback2DImmersed = parts[2] === 'immerse';
          this.fallbackCam = { yaw: 0, pitch: 0.06 };
          const sc = HOLO_SCAPES.find((s) => s.id === parts[1]);
          if (sc) {
            this.updateImmersionUI(this.fallback2DImmersed ? sc : null);
            this.showNotification(`360° Software-3D Scape: ${sc.title} — Drag to Look Around!`);
          }
        }
        return;
      }

      this.holoScapes.runCommand(action);
      if (action.endsWith(':immerse') && this.xrController?.floatingMenuVisible) {
        this.xrController.toggleFloatingMenu(false);
      }
      return;
    }

    if (this.isFallback2D) {
      if (action.startsWith('teleport:booth:')) {
        const id = action.slice('teleport:booth:'.length);
        const b = this.fallbackBooths.find((x) => x.def.id === id);
        if (b) this.openReader(b);
      }
      return;
    }

    if (action === 'cycleScreen') {
      const name = this.obsScene.cycleScreenMode();
      const btn = document.getElementById('btn-mode');
      if (btn) btn.innerHTML = `<i class="fas fa-sliders-h"></i> ${name}`;
      this.showNotification(`Observatory Main Screen -> ${name}`);
      return;
    }

    if (action.startsWith('teleport:')) {
      const view = action.slice('teleport:'.length);
      this.teleportToPreset(view, true);
      if (this.xrController.floatingMenuVisible) this.xrController.toggleFloatingMenu(false);
      return;
    }

    if (action.startsWith('vr:')) {
      const cmd = action.slice('vr:'.length);
      if (cmd === 'toggle_menu') {
        const open = this.xrController.toggleFloatingMenu();
        this.showNotification(open ? '3D Command Deck Opened — Click Any Button' : '3D Command Deck Closed');
      } else if (cmd === 'cycle_booth') {
        const ids = ['booth:foundations', 'booth:comparative', 'booth:science', 'booth:praxis'];
        this._cycleIdx = typeof this._cycleIdx === 'number' ? (this._cycleIdx + 1) % ids.length : 0;
        this.teleportToPreset(ids[this._cycleIdx], true);
      } else if (cmd === 'booth_prev') this.commandTargetBooth('prev');
      else if (cmd === 'booth_next') this.commandTargetBooth('next');
      else if (cmd === 'booth_narrate') this.commandTargetBooth('toggle');
      else if (cmd === 'booth_view') this.commandTargetBooth('view');
      return;
    }

    if (action.startsWith('booth:')) {
      const [, id] = action.split(':');
      this.activeBoothId = id;
      this.boothManager.runCommand(action);
      if (this.activeReaderBooth && this.activeReaderBooth.def.id === id) {
        this.renderReaderModal();
      }
      return;
    }

    if (action.startsWith('exhibit:')) {
      this.exhibitPavilion.runCommand(action);
      return;
    }

    if (action.startsWith('docent:')) {
      const cmd = action.slice('docent:'.length);
      if (cmd === 'tour') this.docent.startTour();
      else if (cmd === 'explain') this.docent.explainNearest(this.dolly.position);
      else if (cmd === 'exhibits') this.docent.startExhibitsTour();
      else if (cmd === 'stop') this.docent.stop(true);
    }
  }

  // ---------- Spatial Teleport Presets ----------
  placeAndLookAt(px, py, pz, lx, ly, lz) {
    this.dolly.position.set(px, py, pz);
    const eye = new THREE.Vector3(px, py + this.camera.position.y, pz);
    const dx = lx - eye.x;
    const dy = ly - eye.y;
    const dz = lz - eye.z;
    const horiz = Math.hypot(dx, dz) || 1;
    this.yaw = Math.atan2(-dx, -dz);
    this.pitch = Math.max(-1.05, Math.min(1.05, Math.atan2(dy, horiz)));
    this.dolly.rotation.y = 0;
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }

  teleportToPreset(view, notify = true) {
    document.querySelectorAll('.btn-preset').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === view);
    });

    if (this.isFallback2D) {
      if (view.startsWith('booth:')) {
        const id = view.slice('booth:'.length);
        const b = this.fallbackBooths.find((x) => x.def.id === id);
        if (b) this.openReader(b);
      } else if (view === 'holoscapes') {
        this.toggleScapesDrawer(true);
      } else {
        this.showNotification('2D Mode Active — Click any Booth or VR Scapes [G]');
      }
      return;
    }

    if (view === 'vrmenu') {
      this.handleAction('vr:toggle_menu');
      return;
    }

    if (view.startsWith('booth:')) {
      const id = view.slice('booth:'.length);
      const b = this.boothManager.getBooth(id);
      if (b) {
        this.activeBoothId = id;
        const stand = b.group.localToWorld(new THREE.Vector3(0, 0, 3.65));
        const look = b.group.localToWorld(new THREE.Vector3(0, 2.75, -1.9));
        this.placeAndLookAt(stand.x, 0, stand.z, look.x, look.y, look.z);
        this.boothManager.paintSlide(b);
        if (notify) this.showNotification(`Booth ${b.def.num}: ${b.def.title}`);
        this.xrController.renderWristStatus(`Booth ${b.def.num}: ${b.def.id}`);
      }
      return;
    }

    if (view.startsWith('holo:')) {
      const id = view.slice('holo:'.length);
      const info = this.holoScapes.getPedestalStandView(id);
      if (info) {
        this.holoScapes.setPopup(id, true, true);
        this.placeAndLookAt(info.stand.x, 0, info.stand.z, info.look.x, info.look.y, info.look.z);
        if (notify) this.showNotification(`Holographic Pop-Up: ${info.def.title}`);
      }
      return;
    }

    if (view.startsWith('exhibit:')) {
      const id = view.slice('exhibit:'.length);
      const wp = this.exhibitPavilion.getClusterWorldPos(id);
      const look = this.exhibitPavilion.group.localToWorld(
        new THREE.Vector3(this.exhibitPavilion.clusters[id].x, 1.35, -0.2)
      );
      this.placeAndLookAt(wp.x, 0, wp.z - 1.5, look.x, look.y, look.z);
      if (notify) this.showNotification(`3D Exhibit: ${this.exhibitPavilion.clusters[id].title}`);
      return;
    }

    if (view === 'holoscapes') {
      this.holoScapes.setAllPopups(true);
      this.placeAndLookAt(0, 0, 4.0, 0, 2.1, -6.8);
      if (notify) this.showNotification('Holographic Scape Avenue — Click Any Pedestal or [G] for Full 360° VR');
    } else if (view === 'observatory') {
      this.placeAndLookAt(0, 0, 2.0, 0, 3.2, -15.6);
      if (notify) this.showNotification('Observatory Overview — Charter, 4 Booths & 6 Holo-Scapes');
    } else if (view === 'exhibits') {
      this.placeAndLookAt(0, 0, -3.2, 0, 1.55, 8.2);
      if (notify) this.showNotification('Sea of Glass — Interactive 3D Exhibits Pavilion');
    } else if (view === 'docent') {
      this.placeAndLookAt(0.5, 0, -1.6, 0.7, 1.45, -5.8);
      if (notify) this.showNotification('Docent Lux Kiosk — Press [T] for Guided Tour');
    }
  }

  // ---------- VR Scapes Drawer & Immersion Banner ----------
  toggleScapesDrawer(force) {
    const drawer = document.getElementById('scapes-drawer');
    if (!drawer) return;
    const willOpen = typeof force === 'boolean' ? force : drawer.classList.contains('hidden');
    drawer.classList.toggle('hidden', !willOpen);
    document.getElementById('btn-holo-scapes')?.classList.toggle('active', willOpen);
  }

  updateImmersionUI(scapeDef) {
    const banner = document.getElementById('immersion-banner');
    if (banner) {
      if (scapeDef) {
        document.getElementById('immersion-title').textContent = scapeDef.title;
        document.getElementById('immersion-note').textContent = scapeDef.rigorNote;
        banner.classList.remove('hidden');
        document.getElementById('webgl-fallback-banner')?.classList.add('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }
    const activeId = scapeDef ? scapeDef.id : null;
    document.querySelectorAll('.scape-card').forEach((card) => {
      card.classList.toggle('immersed', card.dataset.scapeId === activeId);
    });
  }

  populateScapesDrawer() {
    const list = document.getElementById('scapes-list');
    if (!list) return;
    list.innerHTML = '';

    HOLO_SCAPES.forEach((sc) => {
      const card = document.createElement('div');
      card.className = 'scape-card';
      card.dataset.scapeId = sc.id;
      card.style.borderLeftColor = sc.accentCss;
      card.innerHTML = `
        <div class="scape-card-top">
          <span class="scape-card-title">${escapeHtml(sc.num)}. ${escapeHtml(sc.title)}</span>
        </div>
        <div class="scape-card-src">${escapeHtml(sc.sourceTag)} &bull; ${escapeHtml(sc.epistemic)}</div>
        <div class="scape-card-note">${escapeHtml(sc.rigorNote)}</div>
        <div class="scape-card-btns">
          <button class="btn-hud btn-do-popup" style="border-color:${sc.accentCss};"><i class="fas fa-cube"></i> Holo Pop-Up</button>
          <button class="btn-hud btn-do-immerse" style="border-color:#00ff88;color:#c8ffe3;"><i class="fas fa-vr-cardboard"></i> Full 360° VR</button>
        </div>
      `;
      card.querySelector('.btn-do-popup').addEventListener('click', () => {
        if (this.isFallback2D) {
          this.handleAction(`holo:${sc.id}:popup`);
        } else {
          this.teleportToPreset(`holo:${sc.id}`, true);
        }
        this.toggleScapesDrawer(false);
      });
      card.querySelector('.btn-do-immerse').addEventListener('click', () => {
        if (!this.isFallback2D) {
          this.placeAndLookAt(0, 0, 3.2, 0, 4.6, -16);
        }
        this.handleAction(`holo:${sc.id}:immerse`);
        this.toggleScapesDrawer(false);
      });
      list.appendChild(card);
    });
  }

  // ---------- 2D High-Legibility Slide & Rigor Audit Reader ----------
  openReader(booth) {
    if (!booth) return;
    if (!this.isFallback2D && this.controls?.isLocked) this.controls.unlock();
    this.activeReaderBooth = booth;
    this.activeBoothId = booth.def.id;
    document.getElementById('reader-modal').classList.remove('hidden');
    this.renderReaderModal();
  }

  closeReader() {
    this.activeReaderBooth = null;
    document.getElementById('reader-modal').classList.add('hidden');
  }

  renderReaderModal() {
    const booth = this.activeReaderBooth;
    if (!booth) return;
    const s = booth.data[booth.index];
    if (!s) return;

    document.getElementById('reader-kicker').textContent = `BOOTH ${booth.def.num} • ${booth.def.title} • SLIDE ${booth.index + 1} / ${booth.data.length}`;
    document.getElementById('reader-title').textContent = s.title;
    document.getElementById('reader-epistemic').textContent = s.epistemic;
    document.getElementById('reader-progress').textContent = `Slide ${booth.index + 1} of ${booth.data.length}`;

    // Show linked VR Scape launch button if this slide corresponds to a background scape
    const launchBtn = document.getElementById('reader-launch-scape');
    if (launchBtn) {
      if (s.scapeId) {
        const sc = HOLO_SCAPES.find((x) => x.id === s.scapeId);
        launchBtn.classList.remove('hidden');
        launchBtn.dataset.scapeId = s.scapeId;
        launchBtn.innerHTML = `<i class="fas fa-vr-cardboard"></i> VR Scape: ${escapeHtml(sc ? sc.shortTitle : s.scapeId)}`;
      } else {
        launchBtn.classList.add('hidden');
      }
    }

    document.querySelectorAll('.reader-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-mode') === booth.view);
    });

    const body = document.getElementById('reader-body');
    if (booth.view === 'slide') {
      const photosHtml = s.photos
        ? `<div class="reader-photos">
             <figure><img src="${s.photos[0]}" alt="Dallas World Aquarium 2005 Photo 1"><figcaption>Photo 1 (Dec 2005): Curved acrylic tunnel reflection &amp; caustic silhouette</figcaption></figure>
             <figure><img src="${s.photos[1]}" alt="Dallas World Aquarium 2005 Photo 2"><figcaption>Photo 2 (Dec 2005): Stretched total-internal reflection on right curved arch</figcaption></figure>
           </div>`
        : '';
      const pts = s.points.map((p) => {
        const idx = p.indexOf(':');
        if (idx > 0 && idx < 48) {
          return `<li><strong>${escapeHtml(p.slice(0, idx + 1))}</strong>${escapeHtml(p.slice(idx + 1))}</li>`;
        }
        return `<li>${escapeHtml(p)}</li>`;
      }).join('');
      body.innerHTML = `
        <div class="reader-thesis">${escapeHtml(s.thesis)}</div>
        ${photosHtml}
        <ul class="reader-points">${pts}</ul>
      `;
    } else if (booth.view === 'audit') {
      body.innerHTML = `
        <div class="audit-grid">
          <div class="audit-col orig">
            <h4>1. Original Framing</h4>
            <p>${escapeHtml(s.audit.orig)}</p>
          </div>
          <div class="audit-col issue">
            <h4>2. Rigor Issue Identified</h4>
            <p>${escapeHtml(s.audit.issue)}</p>
          </div>
          <div class="audit-col fixed">
            <h4>3. Upgraded Steelman</h4>
            <p>${escapeHtml(s.audit.fixed)}</p>
          </div>
        </div>
      `;
    } else {
      const srcs = s.sources.map((src, i) => `<li><strong>[${i + 1}]</strong> ${escapeHtml(src)}</li>`).join('');
      body.innerHTML = `
        <h4 style="color:#b26bff;font-family:Consolas,monospace;font-size:12px;letter-spacing:1px;margin-bottom:10px;">AUDITED SCHOLARLY SOURCES</h4>
        <ul class="source-list">${srcs}</ul>
        <h4 style="color:#00f0ff;font-family:Consolas,monospace;font-size:12px;letter-spacing:1px;margin-bottom:8px;">SPOKEN NARRATION TRANSCRIPT</h4>
        <div class="transcript-box">${escapeHtml(s.narration)}</div>
      `;
    }
  }

  // ---------- HUD Wiring ----------
  initHUD() {
    document.getElementById('btn-start-observatory')?.addEventListener('click', () => {
      document.getElementById('instructions-modal')?.classList.add('hidden');
      this.audioManager.resumeAudioContext();
      this.docent?.unlockVoice();
      if (this.isFallback2D) {
        this.showNotification('Software 3D 360° Mode — Drag to look around, press [G] for all 6 VR Scapes, or click any Booth!');
      } else {
        this.showNotification('Welcome! Explore Booths, click glowing Holo-Scapes, or press [G] for Full 360° VR.');
      }
    });

    document.getElementById('btn-docent-tour')?.addEventListener('click', () => {
      if (this.isFallback2D) { this.openReader(this.getTargetBooth()); return; }
      this.docent.unlockVoice();
      if (this.docent.touring) this.docent.stop(true);
      else this.docent.startTour();
    });

    document.getElementById('btn-holo-scapes')?.addEventListener('click', () => this.toggleScapesDrawer());
    document.getElementById('btn-close-scapes')?.addEventListener('click', () => this.toggleScapesDrawer(false));
    document.getElementById('btn-popup-all')?.addEventListener('click', () => {
      this.handleAction('holo:all_on');
      if (!this.isFallback2D) this.teleportToPreset('holoscapes', false);
      this.toggleScapesDrawer(false);
    });
    document.getElementById('btn-fold-all')?.addEventListener('click', () => this.handleAction('holo:all_off'));
    document.getElementById('btn-drawer-exit-vr')?.addEventListener('click', () => {
      this.handleAction('holo:exit');
      this.toggleScapesDrawer(false);
    });
    document.getElementById('btn-exit-immersion')?.addEventListener('click', () => this.handleAction('holo:exit'));

    document.getElementById('btn-copy-url')?.addEventListener('click', async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        this.showNotification('Live URL copied — paste into Chrome, Edge, Firefox, or Quest Browser for full GPU WebXR!');
      } catch (e) {
        this.showNotification(`Open in external browser: ${url}`);
      }
    });
    document.getElementById('btn-retry-webgl')?.addEventListener('click', () => window.location.reload());
    document.getElementById('btn-dismiss-fallback')?.addEventListener('click', () => {
      document.getElementById('webgl-fallback-banner')?.classList.add('hidden');
    });

    document.getElementById('btn-open-reader')?.addEventListener('click', () => {
      this.openReader(this.getTargetBooth());
    });

    document.getElementById('btn-mode')?.addEventListener('click', () => this.handleAction('cycleScreen'));

    document.getElementById('btn-walk-lock')?.addEventListener('click', () => {
      if (this.isFallback2D || !this.controls) return;
      if (this.controls.isLocked) this.controls.unlock();
      else {
        try { Promise.resolve(document.body.requestPointerLock()).catch(() => {}); } catch (e) {}
      }
    });

    document.getElementById('btn-help')?.addEventListener('click', () => {
      document.getElementById('instructions-modal')?.classList.toggle('hidden');
    });

    // Reader Modal controls
    document.getElementById('btn-close-reader')?.addEventListener('click', () => this.closeReader());
    document.getElementById('reader-prev')?.addEventListener('click', () => this.commandTargetBooth('prev'));
    document.getElementById('reader-narrate')?.addEventListener('click', () => this.commandTargetBooth('toggle'));
    document.getElementById('reader-next')?.addEventListener('click', () => this.commandTargetBooth('next'));
    document.getElementById('reader-launch-scape')?.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.scapeId;
      if (!id) return;
      this.closeReader();
      if (!this.isFallback2D) this.placeAndLookAt(0, 0, 3.2, 0, 4.6, -16);
      this.handleAction(`holo:${id}:immerse`);
    });
    document.querySelectorAll('.reader-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        if (!this.activeReaderBooth) return;
        const mode = tab.getAttribute('data-mode');
        if (this.isFallback2D) {
          this.activeReaderBooth.view = mode;
        } else {
          this.boothManager.setView(this.activeReaderBooth, mode);
        }
        this.renderReaderModal();
      });
    });

    document.querySelectorAll('.btn-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.teleportToPreset(btn.getAttribute('data-view'), true);
      });
    });

    // Soundscape player controls
    document.getElementById('btn-play')?.addEventListener('click', () => this.audioManager.togglePlay());
    document.getElementById('btn-next')?.addEventListener('click', () => this.audioManager.nextTrack());
    document.getElementById('btn-prev')?.addEventListener('click', () => this.audioManager.prevTrack());
    document.getElementById('volume-slider')?.addEventListener('input', (e) => this.audioManager.setVolume(e.target.value));

    const drawer = document.getElementById('playlist-drawer');
    document.getElementById('btn-playlist-toggle')?.addEventListener('click', () => drawer.classList.toggle('hidden'));
    document.getElementById('btn-close-playlist')?.addEventListener('click', () => drawer.classList.add('hidden'));

    const itemsEl = document.getElementById('playlist-items');
    if (itemsEl) {
      itemsEl.innerHTML = '';
      this.audioManager.playlist.forEach((tr, i) => {
        const row = document.createElement('div');
        row.className = `playlist-row ${i === 0 ? 'active' : ''}`;
        row.dataset.index = String(i);
        row.innerHTML = `
          <span class="pl-idx">0${i + 1}</span>
          <div class="pl-meta">
            <div class="pl-title">${escapeHtml(tr.title)}</div>
            <div class="pl-type">${escapeHtml(tr.type)}</div>
          </div>
          <i class="fas fa-play" style="color:#00f0ff;font-size:11px;"></i>
        `;
        row.addEventListener('click', () => {
          this.audioManager.selectTrack(i);
          drawer.classList.add('hidden');
        });
        itemsEl.appendChild(row);
      });
    }

    this.populateScapesDrawer();
  }

  updateHUDTrackInfo(track, isPlaying) {
    const icon = document.querySelector('#btn-play i');
    if (icon) icon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
    const tEl = document.getElementById('track-title');
    const bEl = document.getElementById('track-badge');
    if (tEl) tEl.textContent = track.title;
    if (bEl) bEl.textContent = isPlaying ? `Playing • ${track.type}` : track.type;
    document.querySelectorAll('.playlist-row').forEach((r) => {
      r.classList.toggle('active', Number(r.dataset.index) === this.audioManager.currentIndex);
    });
  }

  showNotification(msg) {
    let el = document.getElementById('hud-notification');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hud-notification';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this._notifyTimer);
    this._notifyTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  updateProximityHUD() {
    if (this.isFallback2D || this.renderer.xr.isPresenting) return;
    let el = document.getElementById('proximity-hud');
    if (!el) {
      el = document.createElement('div');
      el.id = 'proximity-hud';
      document.body.appendChild(el);
    }

    const booth = this.boothManager.getNearbyBooth(this.dolly.position, 6.4);
    const ped = this.holoScapes.getNearbyPedestal(this.dolly.position, 2.8);
    const cluster = this.exhibitPavilion.getNearbyCluster(this.dolly.position, 3.3);
    let html = '';

    if (booth) {
      this.activeBoothId = booth.def.id;
      html = `<strong>BOOTH ${booth.def.num}: ${booth.def.title}</strong> &bull; <span class="badge-action">[Z/C] SLIDES &nbsp;[B] RIGOR AUDIT &nbsp;[X] NARRATE &nbsp;[R] 2D READER</span>`;
    } else if (ped) {
      html = `<strong>HOLO-SCAPE ${ped.def.num}: ${ped.def.shortTitle}</strong> &bull; <span class="badge-action">CLICK [POP-UP] OR [FULL VR] &nbsp;&bull;&nbsp; [G] ALL SCAPES</span>`;
    } else if (cluster) {
      html = `<strong>${cluster.title}</strong> &bull; <span class="badge-action">${cluster.hint.toUpperCase()} &nbsp;[H] DOCENT</span>`;
    } else if (this.docent.isNearKiosk(this.dolly.position)) {
      html = `<strong>DOCENT LUX</strong> &bull; <span class="badge-action">[T] GUIDED TOUR &nbsp;[H] EXPLAIN NEAREST</span>`;
    }

    if (html) {
      el.style.display = 'block';
      if (this._lastProx !== html) {
        el.innerHTML = html;
        this._lastProx = html;
      }
    } else if (this._lastProx) {
      el.style.display = 'none';
      this._lastProx = '';
    }
  }

  updateDesktopMovement(delta) {
    const anyKey = this.move.f || this.move.b || this.move.l || this.move.r;
    if (!anyKey) return;

    const speed = (this.move.sprint ? 8.5 : 4.8) * delta;
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    if (this.move.f) this.dolly.position.addScaledVector(forward, speed);
    if (this.move.b) this.dolly.position.addScaledVector(forward, -speed);
    if (this.move.r) this.dolly.position.addScaledVector(right, speed);
    if (this.move.l) this.dolly.position.addScaledVector(right, -speed);

    this.dolly.position.x = Math.max(-16.5, Math.min(16.5, this.dolly.position.x));
    this.dolly.position.z = Math.max(-16.5, Math.min(17.5, this.dolly.position.z));
    this.dolly.position.y = 0;
  }

  start() {
    if (this.isFallback2D) {
      const loop2D = () => {
        const delta = Math.min(this.clock.getDelta(), 0.1);
        const t = this.clock.getElapsedTime();
        this.audioManager.updateAudioData(delta);
        if (this.fallbackCtx) {
          render2DHoloScape(
            this.fallbackCtx,
            this.fallbackCanvas.width,
            this.fallbackCanvas.height,
            this.fallback2DScapeId,
            t,
            this.fallbackCam,
            this.fallback2DImmersed
          );
        }
        requestAnimationFrame(loop2D);
      };
      requestAnimationFrame(loop2D);
      return;
    }

    this.renderer.setAnimationLoop(() => {
      const delta = Math.min(this.clock.getDelta(), 0.1);
      const t = this.clock.getElapsedTime();

      this.audioManager.updateAudioData(delta);
      this.obsScene.update(delta, t, this.audioManager);
      this.boothManager.update(delta, t, this.audioManager);
      this.exhibitPavilion.update(delta, t);
      this.holoScapes.update(delta, t);
      this.docent.update(delta, t, this.dolly.position, (act) => this.handleAction(act));

      if (this.renderer.xr.isPresenting) {
        this.xrController.update(delta);
      } else {
        this.updateDesktopMovement(delta);
        this.updateProximityHUD();
      }

      this.renderer.render(this.scene, this.camera);
    });
  }

  onWindowResize() {
    if (this.isFallback2D && this.fallbackCanvas) {
      this.fallbackCanvas.width = window.innerWidth;
      this.fallbackCanvas.height = window.innerHeight;
      return;
    }
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  try {
    const app = new TheophanyApp();
    app.start();
    window.__theophanyApp = app;

    // Deep-link query hooks:
    // ?enter=1&view=holoscapes&scape=omega_vortex&immerse=1&popupAll=1&fallback2d=1
    const q = new URLSearchParams(window.location.search);
    if (q.get('clean')) {
      document.getElementById('instructions-modal')?.classList.add('hidden');
      const hud = document.getElementById('hud-overlay');
      if (hud) hud.style.display = 'none';
    }
    if (q.get('enter')) {
      document.getElementById('instructions-modal')?.classList.add('hidden');
    }
    if (q.get('voice') === '0') {
      if (app.docent) app.docent.synth = null;
      if (app.boothManager) app.boothManager.synth = null;
      app.synth = null;
    }
    if (q.get('popupAll') === '1') {
      app.handleAction('holo:all_on');
    }
    if (q.get('view')) {
      app.teleportToPreset(q.get('view'), false);
    }
    if (q.get('scape')) {
      const scapeId = q.get('scape');
      if (q.get('immerse') === '1') {
        if (!app.isFallback2D) app.placeAndLookAt(0, 0, 3.2, 0, 4.6, -16);
        app.handleAction(`holo:${scapeId}:immerse`);
      } else {
        app.teleportToPreset(`holo:${scapeId}`, false);
      }
    }
    if (q.get('do')) {
      setTimeout(() => {
        q.get('do').split(',').forEach((act) => app.handleAction(act.trim()));
      }, 600);
    }
  } catch (err) {
    console.error('Initialization error:', err);
    const box = document.getElementById('debug-error-box');
    if (box) {
      box.style.display = 'block';
      box.textContent += `[Startup Crash] ${err.stack || err}\n`;
    }
  }
});
