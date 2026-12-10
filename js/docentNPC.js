import * as THREE from 'three';
import { STOPS, TOUR_ORDER, EXHIBIT_ORDER, GREETING, NOTHING_NEARBY } from './docentScript.js?v=2.3';

const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

function wrapLines(ctx, text, maxW) {
  const words = String(text).split(/\s+/);
  const out = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      out.push(line);
      line = w;
    } else {
      line = t;
    }
  }
  if (line) out.push(line);
  return out;
}

/**
 * Autonomous Procedural Guide: Docent Lux (modeled on gfp-investor-xr DocentNPC).
 * Features a white-and-gold articulated humanoid with halo, floor ring, floating
 * speech-bubble caption sprite, 4-button ASK THE DOCENT kiosk, Web Speech narration,
 * and real interaction demonstrations at booths and 3D exhibits.
 */
export class DocentNPC {
  constructor(scene, { boothManager, exhibitPavilion, holoScapes, home = [0, 0, -5.8], onVoiceChange, onNotify } = {}) {
    this.scene = scene;
    this.booths = boothManager;
    this.exhibits = exhibitPavilion;
    this.holoScapes = holoScapes || null;
    this.onVoiceChange = onVoiceChange || (() => {});
    this.onNotify = onNotify || (() => {});
    this.home = new THREE.Vector3(home[0], home[1], home[2]);
    this.interactableObjects = [];

    this.queue = [];
    this.current = null;
    this.walking = false;
    this.walkTarget = null;
    this.heading = 0;
    this.walkPhase = 0;
    this.speaking = false;
    this.touring = false;
    this.bubbleTimer = 0;

    this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    this.voice = null;
    if (this.synth) {
      this.pickVoice();
      this.synth.addEventListener?.('voiceschanged', () => this.pickVoice());
    }

    this.buildHumanoid();
    this.buildKiosk();
  }

  pickVoice() {
    if (!this.synth) return;
    const voices = this.synth.getVoices ? this.synth.getVoices() : [];
    const en = voices.filter((v) => /^en/i.test(v.lang));
    en.sort((a, b) => {
      const score = (v) => (v.localService ? 4 : 0) + (/zira|hazel|samantha|aria|jenny|google/i.test(v.name) ? 3 : 0);
      return score(b) - score(a);
    });
    this.voice = en[0] || voices[0] || null;
  }

  unlockVoice() {
    if (this._unlocked) return;
    this._unlocked = true;
    try {
      if (this.synth) {
        if (this.synth.paused) this.synth.resume();
        const u = new SpeechSynthesisUtterance('');
        u.volume = 0;
        this.synth.speak(u);
      }
    } catch (e) {}
  }

  buildHumanoid() {
    const root = new THREE.Group();
    root.position.set(this.home.x + 1.35, this.home.y, this.home.z + 0.3);
    this.scene.add(root);
    this.root = root;

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a688, roughness: 0.55 });
    const robeMat = new THREE.MeshStandardMaterial({ color: 0xf4efe0, roughness: 0.3, metalness: 0.35, emissive: 0x302818, emissiveIntensity: 0.25 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffc400, emissive: 0xffc400, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x362719, roughness: 0.75 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x161b2a, metalness: 0.7, roughness: 0.35 });

    // Legs
    this.leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.88, 12), darkMat);
    this.leftLeg.position.set(-0.1, 0.44, 0);
    this.rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.88, 12), darkMat);
    this.rightLeg.position.set(0.1, 0.44, 0);
    root.add(this.leftLeg, this.rightLeg);

    // Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.58, 16), robeMat);
    torso.position.y = 1.16;
    root.add(torso);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.045, 16), goldMat);
    belt.position.y = 0.94;
    root.add(belt);

    // Arms (pivoting at shoulder)
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.22, 1.38, 0);
    const laMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.54, 10), robeMat);
    laMesh.position.y = -0.25;
    this.leftArm.add(laMesh);
    root.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.22, 1.38, 0);
    const raMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.54, 10), robeMat);
    raMesh.position.y = -0.25;
    this.rightArm.add(raMesh);
    root.add(this.rightArm);

    // Head + Visor + Halo
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.62, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), skinMat);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.132, 16, 16), hairMat);
    hair.position.set(0, 0.03, -0.02);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.04, 0.09), goldMat);
    visor.position.set(0, 0.01, 0.085);
    this.headGroup.add(head, hair, visor);
    root.add(this.headGroup);

    this.halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.013, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xffc400 })
    );
    this.halo.rotation.x = Math.PI / 2;
    this.halo.position.set(0, 1.98, 0);
    root.add(this.halo);

    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.50, 40),
      new THREE.MeshBasicMaterial({ color: 0xffc400, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.02;
    root.add(floorRing);

    // Overhead Caption Sprite
    this.bubbleCanvas = document.createElement('canvas');
    this.bubbleCanvas.width = 1024;
    this.bubbleCanvas.height = 280;
    this.bubbleTex = new THREE.CanvasTexture(this.bubbleCanvas);
    this.bubbleTex.colorSpace = THREE.SRGBColorSpace;
    this.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.bubbleTex, transparent: true, depthTest: false }));
    this.bubble.scale.set(3.2, 0.88, 1);
    this.bubble.position.set(0, 2.55, 0);
    this.bubble.renderOrder = 25;
    this.bubble.visible = false;
    root.add(this.bubble);

    root.traverse((child) => {
      if (child.isMesh && child !== this.bubble) {
        child.userData = { action: 'docent:explain', tooltip: 'Click Docent Lux to Explain Nearest Exhibit' };
        this.interactableObjects.push(child);
      }
    });
  }

  buildKiosk() {
    const g = new THREE.Group();
    g.position.copy(this.home);
    this.scene.add(g);
    this.kiosk = g;

    const metal = new THREE.MeshStandardMaterial({ color: 0x0c1220, metalness: 0.85, roughness: 0.28 });
    const gold = new THREE.MeshBasicMaterial({ color: 0xffc400 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.92, 24), metal);
    base.position.y = 0.46;
    base.userData = { action: 'docent:explain', tooltip: 'Ask Docent Lux' };
    g.add(base);
    this.interactableObjects.push(base);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.02, 8, 32), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.92;
    g.add(ring);

    // Header Sign
    const hc = document.createElement('canvas');
    hc.width = 768;
    hc.height = 192;
    const hx = hc.getContext('2d');
    hx.fillStyle = '#050914';
    hx.fillRect(0, 0, 768, 192);
    hx.strokeStyle = '#ffc400';
    hx.lineWidth = 6;
    hx.strokeRect(4, 4, 760, 184);
    hx.textAlign = 'center';
    hx.fillStyle = '#ffc400';
    hx.font = 'bold 34px monospace';
    hx.fillText('ASK THE DOCENT  •  PRESS [T]', 384, 62);
    hx.fillStyle = '#ffffff';
    hx.font = 'bold 54px sans-serif';
    hx.fillText('DOCENT LUX', 384, 134);
    const ht = new THREE.CanvasTexture(hc);
    ht.colorSpace = THREE.SRGBColorSpace;
    const header = new THREE.Mesh(
      new THREE.PlaneGeometry(1.55, 0.39),
      new THREE.MeshBasicMaterial({ map: ht, side: THREE.DoubleSide })
    );
    header.position.set(0, 1.85, 0);
    header.userData = { action: 'docent:tour', tooltip: 'Start Guided Tour with Docent Lux [T]' };
    g.add(header);
    this.interactableObjects.push(header);

    // 4 Tactile Buttons: TOUR | EXPLAIN | EXHIBITS | STOP
    const buttons = [
      { cmd: 'tour', label: 'TOUR', color: 0xffc400, x: -0.35, z: 0.16, tip: 'Full Guided Tour [T]' },
      { cmd: 'explain', label: 'EXPLAIN', color: 0x00f0ff, x: 0.35, z: 0.16, tip: 'Explain Nearest Station [H]' },
      { cmd: 'exhibits', label: 'EXHIBITS', color: 0xb26bff, x: -0.35, z: -0.16, tip: 'Tour 3D Sea of Glass Exhibits' },
      { cmd: 'stop', label: 'STOP', color: 0xff3b6b, x: 0.35, z: -0.16, tip: 'Stop Guided Tour' }
    ];
    buttons.forEach((b) => {
      const mat = new THREE.MeshStandardMaterial({ color: b.color, emissive: b.color, emissiveIntensity: 0.7, roughness: 0.3 });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.28), mat);
      mesh.position.set(b.x, 1.0, b.z);
      mesh.userData = { action: `docent:${b.cmd}`, tooltip: `Docent Lux: ${b.tip}` };
      g.add(mesh);
      this.interactableObjects.push(mesh);

      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 112;
      const cx = c.getContext('2d');
      cx.fillStyle = '#05070f';
      cx.font = 'bold 42px sans-serif';
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText(b.label, 128, 58);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const lbl = new THREE.Mesh(
        new THREE.PlaneGeometry(0.58, 0.24),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true })
      );
      lbl.rotation.x = -Math.PI / 2;
      lbl.position.set(b.x, 1.045, b.z);
      lbl.userData = mesh.userData;
      g.add(lbl);
      this.interactableObjects.push(lbl);
    });
  }

  drawBubble(text) {
    const ctx = this.bubbleCanvas.getContext('2d');
    const W = 1024;
    const H = 280;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(6, 11, 24, 0.94)';
    ctx.fillRect(8, 8, W - 16, H - 16);
    ctx.strokeStyle = '#ffc400';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, W - 16, H - 16);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffc400';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('DOCENT LUX', 34, 48);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    const lines = wrapLines(ctx, text, W - 68).slice(0, 4);
    lines.forEach((ln, i) => ctx.fillText(ln, 34, 98 + i * 44));

    this.bubbleTex.needsUpdate = true;
    this.bubble.visible = true;
  }

  getStopPosition(at) {
    if (at === 'welcome') return new THREE.Vector3(this.home.x + 1.35, 0, this.home.z + 0.3);
    if (at.startsWith('booth:')) {
      const id = at.slice('booth:'.length);
      const b = this.booths.getBooth(id);
      if (b) return b.group.localToWorld(new THREE.Vector3(-2.3, 0, 1.6));
    }
    if (at.startsWith('exhibit:')) {
      const id = at.slice('exhibit:'.length);
      const p = this.exhibits.getClusterWorldPos(id);
      return new THREE.Vector3(p.x, 0, p.z - 0.6);
    }
    if (at.startsWith('holo:') && this.holoScapes) {
      const id = at.slice('holo:'.length);
      const view = this.holoScapes.getPedestalStandView(id);
      if (view) return new THREE.Vector3(view.stand.x - 1.2, 0, view.stand.z);
    }
    return this.home.clone();
  }

  enqueueStop(stopKey) {
    const stop = STOPS[stopKey];
    if (!stop) return;
    this.queue.push({ type: 'walk', target: this.getStopPosition(stop.at) });
    stop.steps.forEach((step) => {
      if (step.say) {
        step.say.forEach((line) => this.queue.push({ type: 'say', text: line }));
      } else if (step.act) {
        this.queue.push({ type: 'act', action: step.act });
      } else if (step.wait) {
        this.queue.push({ type: 'wait', dur: step.wait });
      }
    });
  }

  greet() {
    if (this.touring || this.speaking) return;
    GREETING.forEach((line) => this.queue.push({ type: 'say', text: line }));
  }

  startTour() {
    this.stop(false);
    this.touring = true;
    TOUR_ORDER.forEach((k) => this.enqueueStop(k));
    this.onNotify('Docent Lux: Guided Tour Started (Press [T] to Stop)');
  }

  startExhibitsTour() {
    this.stop(false);
    this.touring = true;
    EXHIBIT_ORDER.forEach((k) => this.enqueueStop(k));
    this.onNotify('Docent Lux: Sea of Glass 3D Exhibits Tour Started');
  }

  explainNearest(playerPos) {
    this.stop(false);
    const booth = this.booths ? this.booths.getNearbyBooth(playerPos, 9.5) : null;
    const cluster = this.exhibits ? this.exhibits.getNearbyCluster(playerPos, 5.0) : null;
    if (booth) {
      this.enqueueStop(`booth:${booth.def.id}`);
      this.onNotify(`Docent Lux explaining ${booth.def.title}`);
    } else if (cluster) {
      this.enqueueStop(`exhibit:${cluster.id}`);
      this.onNotify(`Docent Lux explaining ${cluster.title}`);
    } else {
      NOTHING_NEARBY.forEach((line) => this.queue.push({ type: 'say', text: line }));
    }
  }

  stop(notify = true) {
    this.queue = [];
    this.current = null;
    this.walking = false;
    this.touring = false;
    this.speaking = false;
    this.bubble.visible = false;
    if (this.synth) {
      try { this.synth.cancel(); } catch (e) {}
    }
    this.onVoiceChange(false);
    if (notify) this.onNotify('Docent Lux: Tour Stopped');
  }

  isNearKiosk(playerPos) {
    return Math.hypot(playerPos.x - this.home.x, playerPos.z - this.home.z) < 4.5;
  }

  beginStep(step, onRunAction) {
    this.current = step;
    if (step.type === 'walk') {
      this.walking = true;
      this.walkTarget = step.target.clone();
    } else if (step.type === 'say') {
      this.speaking = true;
      this.drawBubble(step.text);
      this.onVoiceChange(true);
      const fallbackDur = Math.max(3.0, Math.min(8.5, step.text.length * 0.055));
      step.elapsed = 0;
      step.fallbackDur = fallbackDur;
      step.done = false;
      if (this.synth) {
        try {
          this.synth.cancel();
          const u = new SpeechSynthesisUtterance(step.text);
          if (this.voice) u.voice = this.voice;
          u.rate = 1.0;
          u.onend = () => { step.done = true; };
          u.onerror = () => { step.done = true; };
          this.synth.speak(u);
        } catch (e) {
          step.useTimerOnly = true;
        }
      } else {
        step.useTimerOnly = true;
      }
    } else if (step.type === 'act') {
      if (onRunAction) onRunAction(step.action);
      this.current = null;
    } else if (step.type === 'wait') {
      step.elapsed = 0;
    }
  }

  update(delta, time, playerPos, onRunAction) {
    // Halo gentle hover
    if (this.halo) {
      this.halo.position.y = 1.98 + Math.sin(time * 2.4) * 0.03;
      this.halo.rotation.z = time * 0.6;
    }

    if (!this.current && this.queue.length > 0) {
      this.beginStep(this.queue.shift(), onRunAction);
    } else if (!this.current && this.queue.length === 0) {
      if (this.speaking) {
        this.speaking = false;
        this.onVoiceChange(false);
      }
      this.touring = false;
      // Gently face visitor when idle
      if (playerPos) {
        const desired = Math.atan2(playerPos.x - this.root.position.x, playerPos.z - this.root.position.z);
        this.heading += angleDiff(this.heading, desired) * Math.min(1, delta * 3.0);
        this.root.rotation.y = this.heading;
      }
      this.leftLeg.rotation.x *= 0.85;
      this.rightLeg.rotation.x *= 0.85;
      this.rightArm.rotation.x *= 0.85;
      return;
    }

    const cur = this.current;
    if (!cur) return;

    if (cur.type === 'walk') {
      const dx = this.walkTarget.x - this.root.position.x;
      const dz = this.walkTarget.z - this.root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25) {
        this.walking = false;
        this.current = null;
      } else {
        const speed = 3.2;
        const step = Math.min(dist, speed * delta);
        this.root.position.x += (dx / dist) * step;
        this.root.position.z += (dz / dist) * step;
        const targetYaw = Math.atan2(dx, dz);
        this.heading += angleDiff(this.heading, targetYaw) * Math.min(1, delta * 8);
        this.root.rotation.y = this.heading;
        this.walkPhase += delta * 9.0;
        this.leftLeg.rotation.x = Math.sin(this.walkPhase) * 0.35;
        this.rightLeg.rotation.x = -Math.sin(this.walkPhase) * 0.35;
        this.leftArm.rotation.x = -Math.sin(this.walkPhase) * 0.25;
        this.rightArm.rotation.x = Math.sin(this.walkPhase) * 0.25;
      }
    } else if (cur.type === 'say') {
      cur.elapsed += delta;
      // Face visitor while speaking & gently gesture with right arm
      if (playerPos) {
        const desired = Math.atan2(playerPos.x - this.root.position.x, playerPos.z - this.root.position.z);
        this.heading += angleDiff(this.heading, desired) * Math.min(1, delta * 4);
        this.root.rotation.y = this.heading;
      }
      this.rightArm.rotation.x = -0.55 + Math.sin(time * 3.5) * 0.12;
      if (cur.done || (cur.useTimerOnly && cur.elapsed >= cur.fallbackDur) || cur.elapsed >= cur.fallbackDur + 5.0) {
        this.current = null;
        if (this.queue.length === 0) {
          this.bubble.visible = false;
          this.speaking = false;
          this.onVoiceChange(false);
        }
      }
    } else if (cur.type === 'wait') {
      cur.elapsed += delta;
      if (cur.elapsed >= cur.dur) {
        this.current = null;
      }
    }
  }
}
