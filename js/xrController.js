import * as THREE from 'three';

/**
 * WebXR VR Controller, Left-Wrist Command Deck & Floating 3D Observatory Menu
 * (modeled directly on gfp-investor-xr XRControllerManager).
 */
export class XRControllerManager {
  constructor(renderer, scene, camera, dolly, interactableObjects, onInteract) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.dolly = dolly;
    this.interactableObjects = interactableObjects;
    this.onInteract = onInteract || (() => {});

    this.controllers = [];
    this.raycaster = new THREE.Raycaster();
    this.tempMatrix = new THREE.Matrix4();
    this.wristMeshes = new Set();
    this.snapCooldown = 0;
    this.floatingMenu = null;
    this.floatingMenuVisible = false;

    this.buildTeleportMarker();
    this.setupControllers();
    this.buildFloatingVRMenu();
  }

  buildTeleportMarker() {
    const geo = new THREE.RingGeometry(0.28, 0.42, 32);
    geo.rotateX(-Math.PI / 2);
    this.teleportMarker = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    this.teleportMarker.visible = false;
    this.scene.add(this.teleportMarker);
  }

  createControllerGripModel(colorHex) {
    const g = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.024, 0.14, 14),
      new THREE.MeshStandardMaterial({ color: 0x151822, metalness: 0.85, roughness: 0.25 })
    );
    handle.rotation.x = -Math.PI / 4;
    handle.position.set(0, -0.03, 0.04);
    g.add(handle);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.034, 0.005, 10, 22),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    ring.position.set(0, 0, -0.02);
    g.add(ring);
    return g;
  }

  createMenu3DButton(label, action, colorHex, w, h, d) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0d1426, emissive: colorHex, emissiveIntensity: 0.45, metalness: 0.8, roughness: 0.25
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.userData = { action, tooltip: label };
    group.add(mesh);
    this.interactableObjects.push(mesh);

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    const hex = '#' + colorHex.toString(16).padStart(6, '0');
    ctx.fillStyle = '#070b16';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = hex;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 90);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${label.length > 13 ? 21 : (label.length > 9 ? 25 : 29)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 48);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.95, h * 0.92),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    face.position.z = d / 2 + 0.001;
    face.userData = { action, tooltip: label };
    group.add(face);
    this.interactableObjects.push(face);
    return group;
  }

  buildWristCommandDeck(grip) {
    const remote = new THREE.Group();
    remote.position.set(0, 0.085, -0.03);
    remote.rotation.x = -Math.PI / 4.5;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.23, 0.175, 0.014),
      new THREE.MeshStandardMaterial({ color: 0x090d18, metalness: 0.9, roughness: 0.25 })
    );
    remote.add(body);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.236, 0.181, 0.011),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true })
    );
    remote.add(trim);

    this.remoteCanvas = document.createElement('canvas');
    this.remoteCanvas.width = 512;
    this.remoteCanvas.height = 160;
    this.remoteCtx = this.remoteCanvas.getContext('2d');
    this.remoteTex = new THREE.CanvasTexture(this.remoteCanvas);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.21, 0.05),
      new THREE.MeshBasicMaterial({ map: this.remoteTex })
    );
    screen.position.set(0, 0.055, 0.009);
    remote.add(screen);

    const rows = [
      {
        y: 0.01,
        buttons: [
          { action: 'vr:booth_prev', label: '◄ SLIDE', color: 0x00f0ff },
          { action: 'vr:booth_narrate', label: 'NARRATE', color: 0x00ff88 },
          { action: 'vr:booth_next', label: 'SLIDE ►', color: 0x00f0ff },
          { action: 'vr:booth_view', label: 'AUDIT', color: 0xb26bff }
        ]
      },
      {
        y: -0.025,
        buttons: [
          { action: 'vr:cycle_booth', label: 'BOOTHS', color: 0x00f0ff },
          { action: 'teleport:holoscapes', label: 'SCAPES', color: 0xff2a9d },
          { action: 'teleport:exhibits', label: 'EXHIBITS', color: 0xffc400 },
          { action: 'holo:exit', label: 'HOME', color: 0x00ff88 }
        ]
      },
      {
        y: -0.06,
        buttons: [
          { action: 'prev', label: '◄ SND', color: 0x00f0ff },
          { action: 'play', label: 'PLAY', color: 0xff007f },
          { action: 'next', label: 'SND ►', color: 0x00f0ff },
          { action: 'vr:toggle_menu', label: '☰ MENU', color: 0xffc400 }
        ]
      }
    ];

    const xs = [-0.078, -0.026, 0.026, 0.078];
    rows.forEach((row) => {
      row.buttons.forEach((b, idx) => {
        const btn = this.createMenu3DButton(b.label, b.action, b.color, 0.048, 0.026, 0.012);
        btn.position.set(xs[idx], row.y, 0.01);
        remote.add(btn);
      });
    });

    grip.add(remote);
    remote.traverse((ch) => { if (ch.isMesh) this.wristMeshes.add(ch); });
    this.renderWristStatus('Theophany XR Ready');
  }

  renderWristStatus(text) {
    if (!this.remoteCtx) return;
    const ctx = this.remoteCtx;
    ctx.fillStyle = '#060c1b';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, 506, 154);
    ctx.fillStyle = '#ffc400';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('GFP THEOPHANY XR', 20, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(String(text).slice(0, 26), 20, 114);
    this.remoteTex.needsUpdate = true;
  }

  buildFloatingVRMenu() {
    const menu = new THREE.Group();
    menu.visible = false;
    this.floatingMenu = menu;
    this.scene.add(menu);

    const panelW = 1.66;
    const panelH = 1.38;

    const bg = new THREE.Mesh(
      new THREE.BoxGeometry(panelW, panelH, 0.026),
      new THREE.MeshStandardMaterial({ color: 0x060b18, metalness: 0.85, roughness: 0.25, transparent: true, opacity: 0.96 })
    );
    menu.add(bg);

    const border = new THREE.Mesh(
      new THREE.BoxGeometry(panelW + 0.02, panelH + 0.02, 0.018),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true })
    );
    menu.add(border);

    // Header
    const hc = document.createElement('canvas');
    hc.width = 1024;
    hc.height = 128;
    const hx = hc.getContext('2d');
    hx.fillStyle = '#070d1f';
    hx.fillRect(0, 0, 1024, 128);
    hx.strokeStyle = '#00f0ff';
    hx.lineWidth = 4;
    hx.strokeRect(4, 4, 1016, 120);
    hx.textAlign = 'center';
    hx.fillStyle = '#00f0ff';
    hx.font = 'bold 34px monospace';
    hx.fillText('THEOPHANY XR  •  3D TELEPORT & RIGOR COMMAND DECK', 512, 52);
    hx.fillStyle = '#a4b9db';
    hx.font = '22px sans-serif';
    hx.fillText('Click Any 3D Button with Mouse or VR Laser • Press [M] to Close', 512, 96);
    const ht = new THREE.CanvasTexture(hc);
    ht.colorSpace = THREE.SRGBColorSpace;
    const hMesh = new THREE.Mesh(new THREE.PlaneGeometry(panelW - 0.08, 0.14), new THREE.MeshBasicMaterial({ map: ht }));
    hMesh.position.set(0, panelH / 2 - 0.10, 0.016);
    menu.add(hMesh);

    const grid = [
      [
        { label: '01 EPISTEMOLOGY', action: 'teleport:booth:foundations', color: 0x00f0ff },
        { label: '02 COMPARATIVE', action: 'teleport:booth:comparative', color: 0xffc400 },
        { label: '03 SCIENCE & BIO', action: 'teleport:booth:science', color: 0xb26bff },
        { label: '04 ETHICAL PRAXIS', action: 'teleport:booth:praxis', color: 0x00ff88 }
      ],
      [
        { label: 'VR: PRISM CAVERN', action: 'holo:prism:immerse', color: 0x00f0ff },
        { label: 'VR: BAYES HALL', action: 'holo:aquarium_bayes:immerse', color: 0xff2a9d },
        { label: 'VR: QUANTUM TEMPLE', action: 'holo:temple_omni:immerse', color: 0xb26bff },
        { label: 'VR: METANOIA ARK', action: 'holo:metanoia:immerse', color: 0xffc400 }
      ],
      [
        { label: 'VR: GALACTIC PLANE', action: 'holo:galactic_temple:immerse', color: 0x38bdf8 },
        { label: 'VR: OMEGA VORTEX', action: 'holo:omega_vortex:immerse', color: 0x00ff88 },
        { label: 'POP-UP ALL HOLO', action: 'holo:all_on', color: 0xffc400 },
        { label: 'EXIT FULL VR', action: 'holo:exit', color: 0xff5277 }
      ],
      [
        { label: '◄ PREV SLIDE', action: 'vr:booth_prev', color: 0x00f0ff },
        { label: 'NARRATE SLIDE', action: 'vr:booth_narrate', color: 0xff007f },
        { label: 'NEXT SLIDE ►', action: 'vr:booth_next', color: 0x00f0ff },
        { label: 'RIGOR AUDIT', action: 'vr:booth_view', color: 0xb26bff }
      ],
      [
        { label: '3D EXHIBITS', action: 'teleport:exhibits', color: 0xffc400 },
        { label: 'DOCENT TOUR', action: 'docent:tour', color: 0x00ff88 },
        { label: 'OVERVIEW', action: 'teleport:observatory', color: 0x00f0ff },
        { label: '✕ CLOSE [M]', action: 'vr:toggle_menu', color: 0xff3b6b }
      ]
    ];

    const btnW = 0.36;
    const btnH = 0.145;
    const xs = [-0.585, -0.195, 0.195, 0.585];
    const ys = [0.39, 0.20, 0.01, -0.18, -0.37];

    grid.forEach((row, rIdx) => {
      row.forEach((b, cIdx) => {
        const btn = this.createMenu3DButton(b.label, b.action, b.color, btnW, btnH, 0.025);
        btn.position.set(xs[cIdx], ys[rIdx], 0.022);
        menu.add(btn);
      });
    });
  }

  toggleFloatingMenu(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !this.floatingMenuVisible;
    this.floatingMenuVisible = next;
    this.floatingMenu.visible = next;

    if (next) {
      const camPos = new THREE.Vector3();
      const camDir = new THREE.Vector3();
      this.camera.getWorldPosition(camPos);
      this.camera.getWorldDirection(camDir);
      camDir.y = 0;
      if (camDir.lengthSq() < 0.001) camDir.set(0, 0, -1);
      camDir.normalize();

      this.floatingMenu.position.copy(camPos).addScaledVector(camDir, 2.05);
      this.floatingMenu.position.y = Math.max(1.2, camPos.y - 0.05);
      this.floatingMenu.lookAt(camPos.x, this.floatingMenu.position.y, camPos.z);
    }
    return next;
  }

  setupControllers() {
    for (let i = 0; i < 2; i++) {
      const ctrl = this.renderer.xr.getController(i);
      const grip = this.renderer.xr.getControllerGrip(i);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, -10)
      ]);
      const line = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({ color: i === 0 ? 0x00f0ff : 0xffc400 })
      );
      ctrl.add(line);

      grip.add(this.createControllerGripModel(i === 0 ? 0x00f0ff : 0xffc400));
      if (i === 0) this.buildWristCommandDeck(grip);

      ctrl.addEventListener('selectstart', () => this.onSelect(ctrl));
      this.dolly.add(ctrl);
      this.dolly.add(grip);
      this.controllers.push({ ctrl, grip, index: i });
    }
  }

  onSelect(ctrl) {
    this.tempMatrix.identity().extractRotation(ctrl.matrixWorld);
    this.raycaster.ray.origin.setFromMatrixPosition(ctrl.matrixWorld);
    this.raycaster.ray.direction.set(0, 0, -1).applyMatrix4(this.tempMatrix);

    const hits = this.raycaster.intersectObjects(this.interactableObjects, true);
    for (const h of hits) {
      if (!h.object.visible) continue;
      let vis = true;
      let p = h.object;
      while (p) { if (!p.visible) { vis = false; break; } p = p.parent; }
      if (!vis) continue;
      if (h.object.userData && h.object.userData.action) {
        this.onInteract(h.object.userData.action);
        return;
      }
    }
  }

  update(delta) {
    const session = this.renderer.xr.getSession();
    if (!session) return;
    if (this.snapCooldown > 0) this.snapCooldown -= delta;

    for (const src of session.inputSources) {
      if (!src.gamepad) continue;
      const axes = src.gamepad.axes || [];
      const axX = axes.length >= 4 ? axes[2] : (axes[0] || 0);
      const axY = axes.length >= 4 ? axes[3] : (axes[1] || 0);

      if (src.handedness === 'left') {
        // Smooth locomotion on deck
        if (Math.hypot(axX, axY) > 0.16) {
          const forward = new THREE.Vector3();
          this.camera.getWorldDirection(forward);
          forward.y = 0;
          forward.normalize();
          const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
          this.dolly.position.addScaledVector(forward, -axY * 4.0 * delta);
          this.dolly.position.addScaledVector(right, axX * 4.0 * delta);
          this.dolly.position.x = Math.max(-16.5, Math.min(16.5, this.dolly.position.x));
          this.dolly.position.z = Math.max(-16.5, Math.min(17.5, this.dolly.position.z));
        }
        // Left stick press toggles 3D floating menu
        const stickBtn = src.gamepad.buttons[3];
        if (stickBtn && stickBtn.pressed && !this._leftStickPrev) {
          this.onInteract('vr:toggle_menu');
        }
        this._leftStickPrev = Boolean(stickBtn && stickBtn.pressed);
      } else if (src.handedness === 'right') {
        if (Math.abs(axX) > 0.65 && this.snapCooldown <= 0) {
          this.dolly.rotation.y -= Math.sign(axX) * (Math.PI / 6);
          this.snapCooldown = 0.35;
        }
      }
    }
  }
}
