import * as THREE from 'three';

/**
 * Six Iconic Background Scapes inspired directly by:
 *  - NotebookLM Video Overview ("The Good Faith Paradigm" / "Cognitive Renewal")
 *  - "The Good Faith Paradigm" 15-Slide Visual Deck
 *  - "Theophany and Specified Complexity" (June 2026)
 *
 * Every scape supports DUAL XR MODES:
 *  1. HOLOGRAPHIC POP-UP DIORAMA: volumetric 3D miniature above an Observatory emitter pedestal
 *  2. FULL-IMMERSION 360° VR ENVIRONMENT: transforms the entire skybox, lighting, fog, and horizon
 * Also provides a live 2D Canvas renderer so even browsers without WebGL get full visual immersion.
 */
export const HOLO_SCAPES = [
  {
    id: 'prism',
    num: '01',
    title: 'Prismatic Blueprint & Crystal Cavern',
    shortTitle: 'Prismatic Cavern',
    sourceTag: 'PDF P1–P2 • Video 00:00–01:58',
    epistemic: 'PHENOMENOLOGY & OPTICS',
    accent: 0x00f0ff,
    accentCss: '#00f0ff',
    bgHex: 0x04091b,
    fogHex: 0x06122c,
    fogDensity: 0.011,
    pedestalPos: [-8.0, 0, -9.6],
    pedestalRotY: Math.PI / 5,
    summary: 'Golden wireframe pyramid prism refracting coherent light over a cyan blueprint cavern — framing "The Light > The Word" as experiential priority without breaking classical optics.',
    rigorNote: 'Grounded in phenomenology (James, Buber) & classical Snell optics — never conflating electromagnetic refraction with dogmatic literalism.'
  },
  {
    id: 'aquarium_bayes',
    num: '02',
    title: 'Neon Aquarium & Cathedral Gyroscope',
    shortTitle: 'Cathedral & Bayes',
    sourceTag: 'Video 02:29, 08:34, 09:05 • Doc Ch 2–3',
    epistemic: 'CONSILIENCE & MATH AUDIT',
    accent: 0xff2a9d,
    accentCss: '#ff2a9d',
    bgHex: 0x070614,
    fogHex: 0x0d0820,
    fogDensity: 0.012,
    pedestalPos: [8.0, 0, -9.6],
    pedestalRotY: -Math.PI / 5,
    summary: 'Dark classical stone chamber enclosing a radiant neon saltwater aquarium and towering pink/cyan/lime orbital gyroscope rings examining the 8-domain convergence model.',
    rigorNote: 'Audits subjective 3.96e23 Bayes-factor claims honestly (independence & look-elsewhere limits) while preserving Whewellian consilience & real retinal phototransduction.'
  },
  {
    id: 'temple_omni',
    num: '03',
    title: 'Sacred Temple Ruins & Quantum Corridor',
    shortTitle: 'Quantum Temple',
    sourceTag: 'Video 04:48–06:28 • PDF P3 & P6',
    epistemic: 'QUANTUM & COGNITIVE ANALOGY',
    accent: 0xb26bff,
    accentCss: '#b26bff',
    bgHex: 0x070517,
    fogHex: 0x100828,
    fogDensity: 0.012,
    pedestalPos: [-6.5, 0, -3.4],
    pedestalRotY: Math.PI / 2.6,
    summary: 'Weathered megalithic temple arches lit by a neon-cyan Flower of Life, violet astrolabe dome, and split cyan-wave / gold-particle quantum corridor.',
    rigorNote: 'Honors Bell No-Communication, decoherence, and Prigogine open-system Burning Bush — keeping wave-particle language as conceptual metaphor.'
  },
  {
    id: 'metanoia',
    num: '04',
    title: 'Cognitive Renewal Mandala & Ark Blueprint',
    shortTitle: 'Metanoia & Ark',
    sourceTag: 'PDF P7, P10–P11 • Video 04:48 • Doc Ch 5, 7',
    epistemic: 'NEUROBIOLOGY & STEWARDSHIP',
    accent: 0xffc400,
    accentCss: '#ffc400',
    bgHex: 0x0b0912,
    fogHex: 0x141020,
    fogDensity: 0.011,
    pedestalPos: [6.5, 0, -3.4],
    pedestalRotY: -Math.PI / 2.6,
    summary: 'Golden 5-node neuroplasticity sacred mandala intertwined with deluge-ark blueprints (Noah, Utnapishtim, Atrahasis) and the Tripartite Covenant.',
    rigorNote: 'Grounds metanoia in interpersonal neurobiology & Lally (2010) habit science alongside clinical care — dropping unverified drug-free cure claims.'
  },
  {
    id: 'galactic_temple',
    num: '05',
    title: 'Edge-On Galactic Temple (Sea of Glass)',
    shortTitle: 'Galactic Temple',
    sourceTag: 'PDF P12 • Doc Ch 6 • Rev 15:2',
    epistemic: 'ASTROPHYSICS & SONIFICATION',
    accent: 0x38bdf8,
    accentCss: '#38bdf8',
    bgHex: 0x03060f,
    fogHex: 0x060d1f,
    fogDensity: 0.0085,
    pedestalPos: [-5.4, 0, 1.8],
    pedestalRotY: Math.PI / 1.8,
    summary: 'Monumental 360° edge-on spiral galaxy disc with blazing golden galactic core, luminous silicate dust lanes, and observatory astrometric crosshairs.',
    rigorNote: 'Celebrates real Milky Way & Sgr A* astrophysics + NASA data sonification as artistic liturgy, without claiming vacuum sound or EEG-gravity coupling.'
  },
  {
    id: 'omega_vortex',
    num: '06',
    title: 'Omega Point Evolutionary Convergence',
    shortTitle: 'Omega Vortex',
    sourceTag: 'Video 06:59–07:31 • PDF P13 • Doc Ch 4.3',
    epistemic: 'TELEOLOGICAL PHILOSOPHY',
    accent: 0x00ff88,
    accentCss: '#00ff88',
    bgHex: 0x030b14,
    fogHex: 0x051824,
    fogDensity: 0.010,
    pedestalPos: [5.4, 0, 1.8],
    pedestalRotY: -Math.PI / 1.8,
    summary: 'Concentric evolutionary tunnel progressing from Geosphere wireframe terrain through Biosphere DNA and Noosphere neural constellations toward an Omega Horizon.',
    rigorNote: 'Elevates Teilhard de Chardin’s ethical convergence while noting Frank Tipler’s Big Crunch model is disfavored by 1998 dark-energy acceleration.'
  }
];

function wrapLines(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = t;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export class HoloScapeManager {
  constructor(scene, { obsScene, onNotify, onImmersionChange } = {}) {
    this.scene = scene;
    this.obsScene = obsScene || null;
    this.onNotify = onNotify || (() => {});
    this.onImmersionChange = onImmersionChange || (() => {});

    this.interactableObjects = [];
    this.pedestals = new Map();
    this.immersiveGroups = new Map();
    this.activeImmersionId = null;

    this.defaultBg = new THREE.Color(0x050711);
    this.defaultFogColor = new THREE.Color(0x050711);
    this.defaultFogDensity = 0.015;

    this.buildAllPedestals();
    this.buildAllImmersiveWorlds();
    this.buildVRReturnPortal();

    // Start with two hero holograms popped up so the Observatory greets visitors with living volumetric scapes
    this.setPopup('prism', true, true);
    this.setPopup('omega_vortex', true, true);
  }

  addInteractive(mesh, action, tooltip) {
    mesh.userData = { action, tooltip };
    this.interactableObjects.push(mesh);
    return mesh;
  }

  // ============================================================================
  // 1. HOLOGRAPHIC POP-UP PEDESTALS & VOLUMETRIC 3D DIORAMAS
  // ============================================================================
  buildAllPedestals() {
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x0b1220, metalness: 0.88, roughness: 0.26 });

    HOLO_SCAPES.forEach((def) => {
      const group = new THREE.Group();
      group.position.set(def.pedestalPos[0], def.pedestalPos[1], def.pedestalPos[2]);
      group.rotation.y = def.pedestalRotY;
      this.scene.add(group);

      const accentMat = new THREE.MeshBasicMaterial({ color: def.accent });

      // Octagonal obsidian emitter base
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.86, 0.92, 8), darkMetal);
      plinth.position.y = 0.46;
      group.add(plinth);

      // Glowing collar rings
      const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.028, 10, 32), accentMat);
      topRing.rotation.x = Math.PI / 2;
      topRing.position.y = 0.93;
      group.add(topRing);

      const baseRing = new THREE.Mesh(
        new THREE.RingGeometry(0.92, 1.02, 32),
        new THREE.MeshBasicMaterial({ color: def.accent, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
      );
      baseRing.rotation.x = -Math.PI / 2;
      baseRing.position.y = 0.02;
      group.add(baseRing);

      // Optical lens core
      const lens = new THREE.Mesh(
        new THREE.CircleGeometry(0.54, 24),
        new THREE.MeshBasicMaterial({ color: def.accent, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
      );
      lens.rotation.x = -Math.PI / 2;
      lens.position.y = 0.935;
      this.addInteractive(lens, `holo:${def.id}:popup`, `${def.title} — Toggle Holographic Pop-Up`);
      group.add(lens);

      // Translucent upward holographic projection beam cone
      const beamMat = new THREE.MeshBasicMaterial({
        color: def.accent,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.44, 1.75, 24, 1, true), beamMat);
      beam.position.y = 1.82;
      group.add(beam);

      // Floating holographic containment ring
      const holoHalo = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.015, 8, 40),
        new THREE.MeshBasicMaterial({ color: def.accent, transparent: true, opacity: 0.65 })
      );
      holoHalo.rotation.x = Math.PI / 2;
      holoHalo.position.y = 1.48;
      group.add(holoHalo);

      // Miniature 3D volumetric diorama inside the projection field
      const diorama = this.buildDiorama(def);
      diorama.position.set(0, 2.05, 0);
      group.add(diorama);

      // Invisible clickable volume around diorama so clicking the hologram itself toggles pop-up
      const hitSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.85, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitSphere.position.set(0, 2.05, 0);
      this.addInteractive(hitSphere, `holo:${def.id}:popup`, `${def.title} — Expand / Fold Hologram`);
      group.add(hitSphere);

      // Floating Rigor Hologram Placard (appears cleanly above diorama when expanded)
      const cardCanvas = document.createElement('canvas');
      cardCanvas.width = 768;
      cardCanvas.height = 256;
      const cardTex = new THREE.CanvasTexture(cardCanvas);
      cardTex.colorSpace = THREE.SRGBColorSpace;
      const cardMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 0.70),
        new THREE.MeshBasicMaterial({ map: cardTex, transparent: true, opacity: 0.94, side: THREE.DoubleSide })
      );
      cardMesh.position.set(0, 3.22, 0);
      this.addInteractive(cardMesh, `holo:${def.id}:immerse`, `Step Inside Full 360° VR: ${def.title}`);
      group.add(cardMesh);

      // Front Angled Pedestal Label + Two Tactile Buttons: POP-UP & FULL VR
      const labelCanvas = document.createElement('canvas');
      labelCanvas.width = 512;
      labelCanvas.height = 176;
      const labelTex = new THREE.CanvasTexture(labelCanvas);
      labelTex.colorSpace = THREE.SRGBColorSpace;
      const labelMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.16, 0.40),
        new THREE.MeshBasicMaterial({ map: labelTex, side: THREE.DoubleSide })
      );
      labelMesh.position.set(0, 0.74, 0.76);
      labelMesh.rotation.x = -0.58;
      group.add(labelMesh);

      // Button 1: POP-UP
      const btnPop = this.makePedestalButton('POP-UP', def.accent, -0.34, 0.96, 0.56);
      this.addInteractive(btnPop.mesh, `holo:${def.id}:popup`, `${def.shortTitle}: Toggle Holographic Pop-Up`);
      this.addInteractive(btnPop.face, `holo:${def.id}:popup`, `${def.shortTitle}: Toggle Holographic Pop-Up`);
      group.add(btnPop.group);

      // Button 2: FULL VR
      const btnVR = this.makePedestalButton('FULL VR', 0x00ff88, 0.34, 0.96, 0.56);
      this.addInteractive(btnVR.mesh, `holo:${def.id}:immerse`, `${def.shortTitle}: Enter Full 360° VR Immersion`);
      this.addInteractive(btnVR.face, `holo:${def.id}:immerse`, `${def.shortTitle}: Enter Full 360° VR Immersion`);
      group.add(btnVR.group);

      const worldPos = new THREE.Vector3();
      group.getWorldPosition(worldPos);

      const entry = {
        def,
        group,
        diorama,
        beam,
        beamMat,
        holoHalo,
        cardMesh,
        cardCanvas,
        cardTex,
        labelCanvas,
        labelTex,
        btnPop,
        btnVR,
        worldPos,
        popped: false,
        popAmount: 0.32 // compact standby hover when folded; expands to 1.0 when popped
      };

      this.paintPedestalCanvases(entry);
      this.pedestals.set(def.id, entry);
    });
  }

  makePedestalButton(text, colorHex, x, y, z) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.x = -0.38;

    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.5
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.24), mat);
    group.add(mesh);

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#060c18';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = '#' + colorHex.toString(16).padStart(6, '0');
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 88);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 50);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.20),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    face.position.y = 0.042;
    face.rotation.x = -Math.PI / 2;
    group.add(face);

    return { group, mesh, face, mat };
  }

  paintPedestalCanvases(entry) {
    const { def, cardCanvas, cardTex, labelCanvas, labelTex, popped } = entry;
    const isImmersed = this.activeImmersionId === def.id;

    // 1. Pedestal Collar Label
    const lctx = labelCanvas.getContext('2d');
    lctx.fillStyle = 'rgba(5, 10, 22, 0.96)';
    lctx.fillRect(0, 0, 512, 176);
    lctx.strokeStyle = isImmersed ? '#00ff88' : def.accentCss;
    lctx.lineWidth = 6;
    lctx.strokeRect(5, 5, 502, 166);
    lctx.textAlign = 'center';
    lctx.fillStyle = def.accentCss;
    lctx.font = 'bold 21px monospace';
    lctx.fillText(`HOLO-SCAPE ${def.num}  •  ${isImmersed ? 'IMMERSION ACTIVE' : (popped ? 'POP-UP OPEN' : 'STANDBY')}`, 256, 44);
    lctx.fillStyle = '#ffffff';
    let sz = 32;
    lctx.font = `bold ${sz}px sans-serif`;
    while (lctx.measureText(def.shortTitle).width > 460 && sz > 20) {
      sz -= 2;
      lctx.font = `bold ${sz}px sans-serif`;
    }
    lctx.fillText(def.shortTitle, 256, 98);
    lctx.fillStyle = '#b9d4ee';
    lctx.font = '19px monospace';
    lctx.fillText(def.epistemic, 256, 142);
    labelTex.needsUpdate = true;

    // 2. Floating Holographic Banner (visible when popped)
    const cctx = cardCanvas.getContext('2d');
    cctx.clearRect(0, 0, 768, 256);
    cctx.fillStyle = 'rgba(4, 10, 24, 0.90)';
    cctx.fillRect(0, 0, 768, 256);
    cctx.strokeStyle = def.accentCss;
    cctx.lineWidth = 5;
    cctx.strokeRect(5, 5, 758, 246);
    // Subtle holo scanlines
    cctx.fillStyle = 'rgba(0, 240, 255, 0.05)';
    for (let y = 12; y < 248; y += 10) cctx.fillRect(8, y, 752, 2);

    cctx.textAlign = 'left';
    cctx.fillStyle = def.accentCss;
    cctx.font = 'bold 21px monospace';
    cctx.fillText(`HOLOGRAPHIC SCAPE ${def.num}  •  ${def.sourceTag}`, 24, 38);
    cctx.fillStyle = '#ffffff';
    let titleSz = 31;
    cctx.font = `bold ${titleSz}px sans-serif`;
    while (cctx.measureText(def.title).width > 720 && titleSz > 20) {
      titleSz -= 2;
      cctx.font = `bold ${titleSz}px sans-serif`;
    }
    cctx.fillText(def.title, 24, 80);

    cctx.fillStyle = '#d7ecff';
    cctx.font = '21px sans-serif';
    const lines = wrapLines(cctx, def.rigorNote, 718);
    lines.slice(0, 3).forEach((ln, i) => cctx.fillText(ln, 24, 120 + i * 30));

    cctx.fillStyle = '#00ff88';
    cctx.font = 'bold 20px monospace';
    cctx.fillText('CLICK BANNER OR [FULL VR] TO STEP INSIDE 360° SCAPE', 24, 232);
    cardTex.needsUpdate = true;
  }

  // Build bespoke miniature 3D holographic sculpture for each of the 6 scapes
  buildDiorama(def) {
    const g = new THREE.Group();
    g.userData.scapeId = def.id;

    if (def.id === 'prism') {
      // Golden wireframe pyramid prism splitting a white beam into rainbow spectrum + crystal ring
      const pyrGeo = new THREE.ConeGeometry(0.62, 0.88, 4);
      const pyrWire = new THREE.Mesh(
        pyrGeo,
        new THREE.MeshBasicMaterial({ color: 0xffd15c, wireframe: true })
      );
      g.add(pyrWire);

      const innerCore = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.72, wireframe: false })
      );
      g.add(innerCore);

      // Incoming white ray
      const inRay = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.72, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      inRay.rotation.z = Math.PI / 2;
      inRay.position.set(-0.56, 0.04, 0);
      g.add(inRay);

      // 7 outgoing rainbow refracted rays
      const rainbow = [0xff3355, 0xff8800, 0xffdd00, 0x00ff88, 0x00e5ff, 0x4f7cff, 0xc06bff];
      rainbow.forEach((col, i) => {
        const angle = (i - 3) * 0.13;
        const ray = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.012, 0.78, 6),
          new THREE.MeshBasicMaterial({ color: col })
        );
        ray.rotation.z = Math.PI / 2 + angle;
        ray.position.set(0.54, angle * 0.42, 0);
        g.add(ray);
      });

      // Miniature blueprint grid ring
      const grid = new THREE.GridHelper(1.25, 8, 0x00f0ff, 0x164e78);
      grid.position.y = -0.48;
      g.add(grid);
    } else if (def.id === 'aquarium_bayes') {
      // Glowing neon aquarium cube + 3 counter-rotating neon gyroscope rings (Pink, Cyan, Lime)
      const tankEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.86, 0.58, 0.56)),
        new THREE.LineBasicMaterial({ color: 0x00f0ff })
      );
      g.add(tankEdges);

      const tankGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.56, 0.54),
        new THREE.MeshBasicMaterial({ color: 0x0099cc, transparent: true, opacity: 0.16 })
      );
      g.add(tankGlass);

      // 3 vibrant neon gyroscope rings matching Video 09:05
      const ringCols = [0xff2a9d, 0x00f0ff, 0x80ff33];
      ringCols.forEach((c, idx) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.68 + idx * 0.08, 0.015, 8, 48),
          new THREE.MeshBasicMaterial({ color: c })
        );
        ring.rotation.set(idx * 0.9, idx * 1.1, idx * 0.6);
        ring.userData.spinAxis = idx;
        g.add(ring);
      });

      // Miniature scales beam above tank
      const beamBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.025, 0.025),
        new THREE.MeshBasicMaterial({ color: 0xffd15c })
      );
      beamBar.position.y = 0.52;
      g.add(beamBar);
    } else if (def.id === 'temple_omni') {
      // Neon cyan Flower-of-Life circle + violet astrolabe rings + golden Burning Tree core
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(
          new THREE.TorusGeometry(0.28, 0.01, 6, 28),
          new THREE.MeshBasicMaterial({ color: 0x00f0ff })
        );
        petal.position.set(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0);
        g.add(petal);
      }
      const astro1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.66, 0.018, 8, 40),
        new THREE.MeshBasicMaterial({ color: 0xb26bff })
      );
      astro1.rotation.x = Math.PI / 3;
      g.add(astro1);
      const astro2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.76, 0.014, 8, 40),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff })
      );
      astro2.rotation.y = Math.PI / 3;
      g.add(astro2);

      // Radiant golden burning-bush / eye core
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.18, 1),
        new THREE.MeshBasicMaterial({ color: 0xffc400, wireframe: true })
      );
      g.add(core);
    } else if (def.id === 'metanoia') {
      // Golden 5-step neuroplasticity mandala orbiting a glowing Covenant Coin/Ark emblem
      const outer = new THREE.Mesh(
        new THREE.TorusGeometry(0.66, 0.018, 8, 48),
        new THREE.MeshBasicMaterial({ color: 0xffc400 })
      );
      g.add(outer);

      const nodeColors = [0xffc400, 0x00f0ff, 0x00ff88, 0xb26bff, 0xff7733];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
        const node = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.11, 0),
          new THREE.MeshBasicMaterial({ color: nodeColors[i] })
        );
        node.position.set(Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0);
        g.add(node);
      }

      // Central platinum Covenant Coin disc
      const coin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.05, 28),
        new THREE.MeshStandardMaterial({ color: 0xd9e8ff, metalness: 0.9, roughness: 0.15, emissive: 0x446688, emissiveIntensity: 0.6 })
      );
      coin.rotation.x = Math.PI / 2;
      g.add(coin);
    } else if (def.id === 'galactic_temple') {
      // Edge-on spiral galaxy disc with golden core and cyan observatory reticle
      const count = 420;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = Math.pow(Math.random(), 0.7) * 0.85;
        const ang = Math.random() * Math.PI * 2 + r * 3.5;
        pos[i * 3] = Math.cos(ang) * r;
        pos[i * 3 + 1] = (Math.random() - 0.5) * (0.12 * (1 - r * 0.7));
        pos[i * 3 + 2] = Math.sin(ang) * r;
        const t = r / 0.85;
        col[i * 3] = 1.0 - t * 0.6;
        col[i * 3 + 1] = 0.88 - t * 0.12;
        col[i * 3 + 2] = 0.45 + t * 0.55;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const disc = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({ size: 0.04, vertexColors: true, transparent: true, opacity: 0.95 })
      );
      disc.rotation.x = 0.25;
      g.add(disc);

      // Blazing galactic core
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
      );
      g.add(core);

      // Astrometric reticle ring
      const reticle = new THREE.Mesh(
        new THREE.TorusGeometry(0.88, 0.012, 8, 48),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
      );
      reticle.rotation.x = Math.PI / 2.2;
      g.add(reticle);
    } else if (def.id === 'omega_vortex') {
      // Horizontal 4-stage evolutionary convergence tunnel (Geosphere -> Biosphere -> Noosphere -> Omega)
      const stageColors = [0xff8833, 0x00ff88, 0x00f0ff, 0xb26bff, 0xffd75e];
      for (let i = 0; i < 6; i++) {
        const rad = 0.68 - i * 0.095;
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(rad, 0.018, 8, 36),
          new THREE.MeshBasicMaterial({ color: stageColors[Math.min(i, stageColors.length - 1)] })
        );
        ring.position.z = -0.45 + i * 0.18;
        g.add(ring);
      }
      const omegaStar = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 1),
        new THREE.MeshBasicMaterial({ color: 0xfff2a8 })
      );
      omegaStar.position.z = 0.56;
      g.add(omegaStar);
    }

    return g;
  }

  // ============================================================================
  // 2. FULL-IMMERSION 360° VR ENVIRONMENTS (Step Inside Any Background Scape!)
  // ============================================================================
  buildAllImmersiveWorlds() {
    HOLO_SCAPES.forEach((def) => {
      const world = new THREE.Group();
      world.visible = false;
      world.name = `vr_scape_${def.id}`;
      this.scene.add(world);

      if (def.id === 'prism') this.populatePrismWorld(world);
      else if (def.id === 'aquarium_bayes') this.populateCathedralWorld(world);
      else if (def.id === 'temple_omni') this.populateQuantumTempleWorld(world);
      else if (def.id === 'metanoia') this.populateMetanoiaWorld(world);
      else if (def.id === 'galactic_temple') this.populateGalacticWorld(world);
      else if (def.id === 'omega_vortex') this.populateOmegaVortexWorld(world);

      this.immersiveGroups.set(def.id, world);
    });
  }

  populatePrismWorld(world) {
    // 1. Towering Crystal Cavern spires ringing the Observatory perimeter (Video 01:58)
    const crystalColors = [0x00f0ff, 0x6f5bff, 0xff66cc, 0x4de2ff, 0xffc400];
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2;
      const dist = 25 + (i % 3) * 6;
      const h = 11 + (i % 5) * 4.5;
      const r = 1.4 + (i % 3) * 0.7;
      const col = crystalColors[i % crystalColors.length];
      const crystal = new THREE.Mesh(
        new THREE.ConeGeometry(r, h, 6),
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.45,
          metalness: 0.35,
          roughness: 0.15,
          transparent: true,
          opacity: 0.78
        })
      );
      crystal.position.set(Math.cos(ang) * dist, h * 0.35 - 4, Math.sin(ang) * dist);
      crystal.rotation.z = (Math.random() - 0.5) * 0.35;
      crystal.rotation.x = (Math.random() - 0.5) * 0.35;
      world.add(crystal);
    }

    // 2. Colossal Golden Wireframe Pyramid Dome enclosing the entire Observatory
    const bigPyramid = new THREE.Mesh(
      new THREE.ConeGeometry(44, 42, 4, 4, true),
      new THREE.MeshBasicMaterial({ color: 0xffd15c, wireframe: true, transparent: true, opacity: 0.32 })
    );
    bigPyramid.position.set(0, 17, 0);
    bigPyramid.userData.spinY = 0.03;
    world.add(bigPyramid);

    // 3. Overhead 7-band Prismatic Light Ribbons arcing across the sky
    const rainbow = [0xff3355, 0xff8800, 0xffdd00, 0x00ff88, 0x00e5ff, 0x4f7cff, 0xc06bff];
    rainbow.forEach((col, i) => {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(28 + i * 1.4, 0.14, 8, 72, Math.PI),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72 })
      );
      arc.position.set(0, -1, -6 + i * 0.8);
      arc.rotation.y = 0.12 * (i - 3);
      world.add(arc);
    });

    // 4. Illuminated Cyan Blueprint Grid Dome
    const bpDome = new THREE.Mesh(
      new THREE.SphereGeometry(62, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0x0a5e9e, wireframe: true, transparent: true, opacity: 0.18 })
    );
    world.add(bpDome);

    world.add(new THREE.PointLight(0x00f0ff, 2.2, 70));
  }

  populateCathedralWorld(world) {
    // Classical Dark Stone Cathedral Colonnade + Colossal Neon Pink/Cyan/Lime Gyroscope Rings (Video 09:05 & 02:29)
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x161826, roughness: 0.85, metalness: 0.18 });
    const count = 16;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const rad = 28;
      const col = new THREE.Mesh(new THREE.BoxGeometry(2.2, 24, 2.2), stoneMat);
      col.position.set(Math.cos(ang) * rad, 8, Math.sin(ang) * rad);
      col.rotation.y = -ang;
      world.add(col);

      // Luminous window strip between arches
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(2.8, 12),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00f0ff : 0xff2a9d, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
      );
      const midAng = ang + Math.PI / count;
      win.position.set(Math.cos(midAng) * (rad + 0.8), 9, Math.sin(midAng) * (rad + 0.8));
      win.lookAt(0, 9, 0);
      world.add(win);
    }

    // Colossal Neon Orbital Gyroscope Rings sweeping overhead
    const gyroGroup = new THREE.Group();
    gyroGroup.position.set(0, 14, -4);
    gyroGroup.userData.gyro = true;
    const rings = [
      { r: 22, col: 0xff2a9d, rx: 0.5, ry: 0.2 },
      { r: 24.5, col: 0x00f0ff, rx: -0.6, ry: 0.7 },
      { r: 20, col: 0x80ff33, rx: 1.1, ry: -0.4 },
      { r: 27, col: 0xff2a9d, rx: 0.25, ry: 1.2 },
      { r: 17.5, col: 0x00f0ff, rx: -1.0, ry: -0.8 }
    ];
    rings.forEach((cfg) => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.r, 0.16, 10, 96),
        new THREE.MeshBasicMaterial({ color: cfg.col, transparent: true, opacity: 0.82 })
      );
      m.rotation.set(cfg.rx, cfg.ry, 0);
      gyroGroup.add(m);
    });
    world.add(gyroGroup);

    // Rising bioluminescent aquarium bubbles & data particles
    const pCount = 500;
    const pos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 19 + Math.random() * 22;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = -4 + Math.random() * 32;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const bubbles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0x00f0ff, size: 0.28, transparent: true, opacity: 0.75 })
    );
    bubbles.userData.rise = true;
    world.add(bubbles);
  }

  populateQuantumTempleWorld(world) {
    // Megalithic Dark Stone Ruins + Overhead Neon Cyan Flower of Life & Violet Astrolabe + Wave/Particle Ribbons (Video 05:26 & 05:57)
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x141724, roughness: 0.9, metalness: 0.1 });
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const r = 27;
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 14 + (i % 3) * 4, 1.8), stoneMat);
      pillar.position.set(Math.cos(ang) * r, 5, Math.sin(ang) * r);
      pillar.lookAt(0, 5, 0);
      world.add(pillar);
    }

    // Overhead Giant Neon Cyan Flower of Life Mandala
    const flowerGroup = new THREE.Group();
    flowerGroup.position.set(0, 22, 0);
    flowerGroup.rotation.x = Math.PI / 2;
    flowerGroup.userData.spinZ = 0.08;
    const fMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.65 });
    const centerC = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.12, 8, 56), fMat);
    flowerGroup.add(centerC);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const c = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.11, 8, 56), fMat);
      c.position.set(Math.cos(a) * 6.5, Math.sin(a) * 6.5, 0);
      flowerGroup.add(c);
    }
    const outerAstro = new THREE.Mesh(
      new THREE.TorusGeometry(18, 0.18, 8, 80),
      new THREE.MeshBasicMaterial({ color: 0xb26bff, transparent: true, opacity: 0.72 })
    );
    flowerGroup.add(outerAstro);
    world.add(flowerGroup);

    // Split Wave (Cyan left) vs Particle (Gold right) Cyber-Glass Ribbons sweeping along Z
    for (let s = -1; s <= 1; s += 2) {
      const pts = [];
      for (let i = 0; i <= 60; i++) {
        const z = -34 + (i / 60) * 68;
        const y = 7.5 + Math.sin(i * 0.42) * (s < 0 ? 3.2 : 1.4);
        const x = s * (21 + Math.cos(i * 0.25) * 1.5);
        pts.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const ribbon = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 96, 0.16, 8, false),
        new THREE.MeshBasicMaterial({ color: s < 0 ? 0x00f0ff : 0xffc400, transparent: true, opacity: 0.85 })
      );
      world.add(ribbon);
    }
  }

  populateMetanoiaWorld(world) {
    // Golden 63-Day Sacred-Geometry Neural Sanctuary & Cosmic Covenant Rings (PDF P7, P10–P11)
    const goldMat = new THREE.MeshBasicMaterial({ color: 0xffc400, transparent: true, opacity: 0.55 });
    const mandala = new THREE.Group();
    mandala.position.set(0, 18, 0);
    mandala.userData.spinY = 0.06;
    [12, 19, 27].forEach((rad, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(rad, 0.13, 8, 72),
        i === 1 ? new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.55 }) : goldMat
      );
      ring.rotation.x = Math.PI / 2;
      mandala.add(ring);
    });

    // 5 Glowing Cognitive Renewal Nodes orbiting high around the dome
    const colors = [0xffc400, 0x00f0ff, 0x00ff88, 0xb26bff, 0xff8844];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(2.2, 1),
        new THREE.MeshBasicMaterial({ color: colors[i], wireframe: true })
      );
      orb.position.set(Math.cos(a) * 24, 0, Math.sin(a) * 24);
      mandala.add(orb);
    }
    world.add(mandala);

    // Warm golden neural starfield
    const nCount = 700;
    const pos = new Float32Array(nCount * 3);
    const col = new Float32Array(nCount * 3);
    for (let i = 0; i < nCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 22 + Math.random() * 38;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = -4 + Math.random() * 36;
      pos[i * 3 + 2] = Math.sin(a) * r;
      const isGold = i % 3 !== 0;
      col[i * 3] = isGold ? 1.0 : 0.2;
      col[i * 3 + 1] = isGold ? 0.82 : 0.92;
      col[i * 3 + 2] = isGold ? 0.25 : 1.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    world.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.34, vertexColors: true, transparent: true, opacity: 0.85 })));
  }

  populateGalacticWorld(world) {
    // Monumental 360° Edge-On Milky Way Galactic Plane & Blazing Sgr A* Core (PDF P12)
    const starCount = 2600;
    const pos = new Float32Array(starCount * 3);
    const col = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 34 + Math.random() * 32;
      const bandSpread = Math.pow(Math.random(), 2.2) * (Math.random() < 0.5 ? -1 : 1) * 16;
      // Tilt galactic plane dramatically across the sky
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = 10 + bandSpread + Math.sin(a - 0.5) * 9;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      const nearCore = Math.max(0, 1 - Math.abs(Math.atan2(x, -z)) / 1.1);
      col[i * 3] = 0.55 + nearCore * 0.45;
      col[i * 3 + 1] = 0.72 + nearCore * 0.22;
      col[i * 3 + 2] = 1.0 - nearCore * 0.45;
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    gGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const galStars = new THREE.Points(
      gGeo,
      new THREE.PointsMaterial({ size: 0.46, vertexColors: true, transparent: true, opacity: 0.92 })
    );
    galStars.userData.spinY = 0.012;
    world.add(galStars);

    // Blazing Golden Sagittarius A* Core in North Sky
    const coreGlow = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff0be, transparent: true, opacity: 0.92 })
    );
    coreGlow.position.set(0, 14, -52);
    world.add(coreGlow);

    const coreHalo = new THREE.Mesh(
      new THREE.RingGeometry(6.0, 18.0, 64),
      new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.26, side: THREE.DoubleSide })
    );
    coreHalo.position.set(0, 14, -51.8);
    world.add(coreHalo);

    // Astrometric Observatory Reticle Rings around the sky
    const reticle = new THREE.Mesh(
      new THREE.TorusGeometry(38, 0.09, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
    );
    reticle.rotation.x = Math.PI / 2.4;
    reticle.position.y = 8;
    world.add(reticle);
  }

  populateOmegaVortexWorld(world) {
    // Cosmic Neural Vortex Tunnel & Geosphere -> Biosphere -> Noosphere -> Omega Horizon (Video 06:59–07:31 + PDF P13)
    const vortex = new THREE.Group();
    vortex.userData.vortex = true;
    const stageCols = [0xff8833, 0x00ff88, 0x00f0ff, 0x38bdf8, 0xb26bff, 0xffd75e];
    for (let i = 0; i < 14; i++) {
      const z = 24 - i * 5.2;
      const rad = 28 - i * 1.35;
      const col = stageCols[Math.min(Math.floor(i / 2.3), stageCols.length - 1)];
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(Math.max(5.5, rad), 0.16, 10, 64),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.52 })
      );
      ring.position.set(0, 9.5 + i * 0.4, z);
      vortex.add(ring);
    }
    world.add(vortex);

    // Radiant Golden Omega Point Horizon Singularity ahead in North sky
    const omegaCore = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff5c0 })
    );
    omegaCore.position.set(0, 15, -52);
    world.add(omegaCore);

    // Wireframe Planetary Geosphere Horizon surrounding the deck below
    const geoFloor = new THREE.Mesh(
      new THREE.RingGeometry(21, 58, 48, 8),
      new THREE.MeshBasicMaterial({ color: 0x00ff88, wireframe: true, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
    );
    geoFloor.rotation.x = -Math.PI / 2;
    geoFloor.position.y = -3.2;
    world.add(geoFloor);

    // Ascending Biosphere/Noosphere light filaments
    const pCount = 800;
    const pos = new Float32Array(pCount * 3);
    const col = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const t = Math.random();
      const ang = t * Math.PI * 10 + (i % 4) * (Math.PI / 2);
      const rad = 26 * (1 - t * 0.65);
      pos[i * 3] = Math.cos(ang) * rad;
      pos[i * 3 + 1] = 10 + Math.sin(ang) * (rad * 0.55);
      pos[i * 3 + 2] = 22 - t * 72;
      col[i * 3] = t;
      col[i * 3 + 1] = 0.95;
      col[i * 3 + 2] = 1 - t * 0.4;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    world.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.35, vertexColors: true, transparent: true, opacity: 0.85 })));
  }

  // Floating 3D Exit Button visible inside VR / Desktop whenever Full Immersion is active
  buildVRReturnPortal() {
    const g = new THREE.Group();
    g.position.set(0, 3.65, -4.6);
    g.visible = false;

    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(6, 12, 26, 0.94)';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 120);
    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FULL 360° VR SCAPE ACTIVE', 256, 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('RETURN TO OBSERVATORY', 256, 92);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 0.6),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    this.addInteractive(plate, 'holo:exit', 'Exit Full 360° VR Immersion [Esc]');
    g.add(plate);

    this.scene.add(g);
    this.vrReturnPortal = g;
  }

  // ============================================================================
  // 3. COMMANDS & STATE TRANSITIONS
  // ============================================================================
  getScape(id) {
    return HOLO_SCAPES.find((s) => s.id === id) || null;
  }

  getPedestalStandView(id) {
    const entry = this.pedestals.get(id);
    if (!entry) return null;
    const stand = entry.group.localToWorld(new THREE.Vector3(0, 0, 3.1));
    const look = entry.group.localToWorld(new THREE.Vector3(0, 2.05, 0));
    return { stand, look, def: entry.def };
  }

  getNearbyPedestal(pos, maxDist = 3.8) {
    let best = null;
    let bestD = maxDist;
    this.pedestals.forEach((entry) => {
      const d = Math.hypot(pos.x - entry.worldPos.x, pos.z - entry.worldPos.z);
      if (d < bestD) {
        bestD = d;
        best = entry;
      }
    });
    return best;
  }

  setPopup(id, open, silent = false) {
    const entry = this.pedestals.get(id);
    if (!entry) return;
    entry.popped = Boolean(open);
    this.paintPedestalCanvases(entry);
    if (!silent) {
      this.onNotify(
        entry.popped
          ? `Holographic Pop-Up Expanded: ${entry.def.title}`
          : `Holographic Pop-Up Folded: ${entry.def.shortTitle}`
      );
    }
  }

  togglePopup(id) {
    const entry = this.pedestals.get(id);
    if (!entry) return;
    this.setPopup(id, !entry.popped, false);
  }

  setAllPopups(open) {
    HOLO_SCAPES.forEach((s) => this.setPopup(s.id, open, true));
    this.onNotify(open ? 'All 6 Holographic Pop-Up Scapes Activated' : 'All Holographic Scapes Folded to Standby');
  }

  enterImmersion(id) {
    const def = this.getScape(id);
    if (!def) return;

    // Hide any prior immersive world
    this.immersiveGroups.forEach((grp, key) => {
      grp.visible = key === id;
    });

    this.activeImmersionId = id;
    this.setPopup(id, true, true);

    if (this.obsScene && typeof this.obsScene.setCosmosVisible === 'function') {
      this.obsScene.setCosmosVisible(false);
    }
    this.scene.background = new THREE.Color(def.bgHex);
    this.scene.fog = new THREE.FogExp2(def.fogHex, def.fogDensity);

    if (this.vrReturnPortal) this.vrReturnPortal.visible = true;
    this.pedestals.forEach((e) => this.paintPedestalCanvases(e));

    this.onImmersionChange(def);
    this.onNotify(`Full 360° VR Immersion: ${def.title} (Press Esc to Return)`);
  }

  exitImmersion(silent = false) {
    if (!this.activeImmersionId) return;
    this.immersiveGroups.forEach((grp) => { grp.visible = false; });
    this.activeImmersionId = null;

    if (this.obsScene && typeof this.obsScene.setCosmosVisible === 'function') {
      this.obsScene.setCosmosVisible(true);
    }
    this.scene.background = this.defaultBg.clone();
    this.scene.fog = new THREE.FogExp2(this.defaultFogColor.getHex(), this.defaultFogDensity);

    if (this.vrReturnPortal) this.vrReturnPortal.visible = false;
    this.pedestals.forEach((e) => this.paintPedestalCanvases(e));

    this.onImmersionChange(null);
    if (!silent) this.onNotify('Returned to Default Theophany Observatory');
  }

  runCommand(action) {
    // Formats: holo:exit | holo:all_on | holo:all_off | holo:<id>:popup | holo:<id>:immerse
    const parts = action.split(':');
    if (parts[1] === 'exit') { this.exitImmersion(); return; }
    if (parts[1] === 'all_on') { this.setAllPopups(true); return; }
    if (parts[1] === 'all_off') { this.setAllPopups(false); return; }
    const id = parts[1];
    const cmd = parts[2] || 'popup';
    if (cmd === 'popup') this.togglePopup(id);
    else if (cmd === 'expand') this.setPopup(id, true);
    else if (cmd === 'immerse') {
      if (this.activeImmersionId === id) this.exitImmersion();
      else this.enterImmersion(id);
    }
  }

  // ============================================================================
  // 4. ANIMATION LOOP
  // ============================================================================
  update(delta, t) {
    // Animate holographic pop-up scale, beam opacity, and sculpture motion
    this.pedestals.forEach((entry, id) => {
      const target = entry.popped ? 1.0 : 0.34;
      entry.popAmount += (target - entry.popAmount) * Math.min(1, delta * 7.0);

      const s = entry.popAmount;
      entry.diorama.scale.setScalar(s);
      entry.diorama.position.y = 1.48 + s * 0.62 + Math.sin(t * 2.0 + entry.worldPos.x) * 0.05;
      entry.diorama.rotation.y = t * 0.42;

      entry.beam.scale.set(0.45 + s * 0.65, 0.4 + s * 0.65, 0.45 + s * 0.65);
      entry.beamMat.opacity = 0.05 + s * 0.13 + Math.sin(t * 3.5) * 0.02;

      entry.holoHalo.scale.setScalar(0.55 + s * 0.55);
      entry.holoHalo.rotation.z = t * 0.6;

      // Floating banner smoothly appears when expanded
      entry.cardMesh.visible = entry.popAmount > 0.52;
      if (entry.cardMesh.visible) {
        const cardAlpha = Math.min(1, (entry.popAmount - 0.52) / 0.48);
        entry.cardMesh.scale.setScalar(0.75 + cardAlpha * 0.25);
        entry.cardMesh.position.y = 3.16 + Math.sin(t * 1.8) * 0.03;
      }

      // Extra inner animation for gyroscope rings in aquarium_bayes
      if (id === 'aquarium_bayes') {
        entry.diorama.children.forEach((ch) => {
          if (typeof ch.userData.spinAxis === 'number') {
            ch.rotation.x += delta * (0.4 + ch.userData.spinAxis * 0.2);
            ch.rotation.z += delta * 0.35;
          }
        });
      }
    });

    // Animate active Full-Immersion 360° VR Environment
    if (this.activeImmersionId) {
      const world = this.immersiveGroups.get(this.activeImmersionId);
      if (world) {
        world.children.forEach((ch) => {
          if (ch.userData.spinY) ch.rotation.y += delta * ch.userData.spinY;
          if (ch.userData.spinZ) ch.rotation.z += delta * ch.userData.spinZ;
          if (ch.userData.gyro) {
            ch.children.forEach((ring, idx) => {
              ring.rotation.x += delta * (0.14 + idx * 0.05) * (idx % 2 === 0 ? 1 : -1);
              ring.rotation.y += delta * (0.11 + idx * 0.04);
            });
          }
          if (ch.userData.vortex) {
            ch.children.forEach((ring, idx) => {
              ring.rotation.z = t * (0.12 + idx * 0.025) * (idx % 2 === 0 ? 1 : -1);
            });
          }
          if (ch.userData.rise) {
            ch.position.y = ((t * 0.6) % 6) - 3;
          }
        });
      }
      if (this.vrReturnPortal) {
        this.vrReturnPortal.position.y = 3.65 + Math.sin(t * 2.2) * 0.06;
      }
    }
  }
}

/**
 * True Interactive 360° Software-3D Canvas Projection Renderer
 * Used automatically whenever a browser or embedded pane has WebGL disabled (GL_VENDOR = Disabled).
 * Supports full 360° mouse-drag look-around (yaw/pitch) across all 6 Full-Immersion Scapes
 * plus the Holographic Observatory overview so visitors NEVER get stuck on a flat static fallback!
 */
export function render2DHoloScape(ctx, w, h, scapeId, t, cam = { yaw: 0, pitch: 0.06 }, immersed = false) {
  const def = HOLO_SCAPES.find((s) => s.id === scapeId) || HOLO_SCAPES[0];
  const cx = w * 0.5;
  const cy = h * 0.5;
  const focal = Math.min(w, h) * 0.78;
  const cosY = Math.cos(cam.yaw || 0);
  const sinY = Math.sin(cam.yaw || 0);
  const cosP = Math.cos(cam.pitch || 0);
  const sinP = Math.sin(cam.pitch || 0);

  // Full 3D perspective camera projection (world -> view -> 2D screen)
  const project = (wx, wy, wz) => {
    const rx = wx * cosY - wz * sinY;
    const rz0 = wx * sinY + wz * cosY;
    const ry = wy * cosP - rz0 * sinP;
    const rz = wy * sinP + rz0 * cosP;
    if (rz < 0.35) return null;
    const scale = focal / rz;
    return { x: cx + rx * scale, y: cy - ry * scale, z: rz, s: scale };
  };

  const drawSeg = (a, b, color, lw = 1.6, alpha = 0.85) => {
    const p1 = project(a[0], a[1], a[2]);
    const p2 = project(b[0], b[1], b[2]);
    if (!p1 || !p2) return;
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  };

  const draw3DRing = (cx0, cy0, cz0, radius, segs, rotX, rotY, rotZ, color, lw = 2.0, alpha = 0.8) => {
    const cX = Math.cos(rotX), sX = Math.sin(rotX);
    const cY = Math.cos(rotY), sY = Math.sin(rotY);
    const cZ = Math.cos(rotZ), sZ = Math.sin(rotZ);
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      let x = Math.cos(a) * radius;
      let y = Math.sin(a) * radius;
      let z = 0;
      // Rotate X -> Y -> Z
      let y1 = y * cX - z * sX;
      let z1 = y * sX + z * cX;
      let x2 = x * cY + z1 * sY;
      let z2 = -x * sY + z1 * cY;
      let x3 = x2 * cZ - y1 * sZ;
      let y3 = x2 * sZ + y1 * cZ;
      pts.push(project(cx0 + x3, cy0 + y3, cz0 + z2));
    }
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.beginPath();
    let started = false;
    for (const p of pts) {
      if (!p) { started = false; continue; }
      if (!started) { ctx.moveTo(p.x, p.y); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  };

  // 1. Deep Atmospheric 360° Sky Backdrop tinted per scape
  const bgMap = {
    prism: ['#0c1c3d', '#04091b', '#02040b'],
    aquarium_bayes: ['#1a0b2e', '#080615', '#03020a'],
    temple_omni: ['#160c34', '#070517', '#020209'],
    metanoia: ['#241a0b', '#0b0912', '#040308'],
    galactic_temple: ['#0d1c36', '#03060f', '#010207'],
    omega_vortex: ['#062426', '#030b14', '#010408']
  };
  const pal = bgMap[def.id] || bgMap.prism;
  const bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, Math.max(w, h) * 0.78);
  bg.addColorStop(0, pal[0]);
  bg.addColorStop(0.55, pal[1]);
  bg.addColorStop(1, pal[2]);
  ctx.globalAlpha = 1;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 2. True 360° Spherical Starfield Dome (rotates smoothly as you drag!)
  for (let i = 0; i < 240; i++) {
    const theta = ((i * 2.39996) % (Math.PI * 2)) + t * 0.008;
    const phi = Math.acos(1 - 2 * (((i * 0.6180339) % 1)));
    const r = 42;
    const p = project(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi) + 4,
      r * Math.sin(phi) * Math.sin(theta)
    );
    if (!p) continue;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.1 + i));
    ctx.globalAlpha = tw;
    ctx.fillStyle = i % 5 === 0 ? def.accentCss : (i % 3 === 0 ? '#ffe7a8' : '#cfefff');
    const sz = Math.max(1.2, Math.min(3.4, p.s * 0.08));
    ctx.fillRect(p.x, p.y, sz, sz);
  }

  // 3. 3D Projected Observatory Deck Grid & Sea of Glass Horizon Rings
  const deckY = -2.2;
  for (let g = -14; g <= 14; g += 2.8) {
    drawSeg([g, deckY, -16], [g, deckY, 16], def.accentCss, 1.0, 0.14);
    drawSeg([-14, deckY, g], [14, deckY, g], def.accentCss, 1.0, 0.14);
  }
  draw3DRing(0, deckY + 0.05, 0, 5.2, 48, Math.PI / 2, 0, 0, '#00f0ff', 1.6, 0.35);
  draw3DRing(0, deckY + 0.05, 0, 12.0, 64, Math.PI / 2, 0, 0, '#ffc400', 1.2, 0.22);

  // 4. Full 360° Scape-Specific 3D Architecture & Volumetric Projections
  ctx.save();
  if (def.id === 'prism') {
    // Towering 360° Crystal Cavern Pillars + Colossal Wireframe Golden Pyramid + 7-Band Rainbow Arcs
    const cCols = ['#00f0ff', '#7c5cff', '#ff5cc8', '#38bdf8', '#ffd15c'];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const dist = 16 + (i % 3) * 3;
      const bx = Math.cos(a) * dist;
      const bz = Math.sin(a) * dist;
      const topY = 4.5 + (i % 4) * 2.2;
      const col = cCols[i % cCols.length];
      drawSeg([bx - 0.7, deckY, bz], [bx, topY, bz], col, 2.0, 0.55);
      drawSeg([bx + 0.7, deckY, bz], [bx, topY, bz], col, 2.0, 0.55);
      drawSeg([bx, deckY, bz - 0.7], [bx, topY, bz], col, 1.5, 0.45);
    }
    // Central Rotating Golden Wireframe Pyramid Prism
    const r = 3.2;
    const baseY = -0.6;
    const apex = [0, 3.8, 10.5];
    const verts = [];
    for (let i = 0; i < 4; i++) {
      const a = t * 0.35 + (i / 4) * Math.PI * 2;
      verts.push([Math.cos(a) * r, baseY, 10.5 + Math.sin(a) * r]);
    }
    verts.forEach((v, i) => {
      drawSeg(v, apex, '#ffd15c', 2.8, 0.92);
      drawSeg(v, verts[(i + 1) % 4], '#ffd15c', 2.2, 0.8);
    });
    // White incoming ray & 7 rainbow dispersed rays in 3D space
    drawSeg([-9.5, 1.2, 10.5], [-1.4, 1.5, 10.5], '#ffffff', 3.5, 0.95);
    ['#ff3355', '#ff8800', '#ffdd00', '#00ff88', '#00e5ff', '#4f7cff', '#c06bff'].forEach((c, i) => {
      const spread = (i - 3) * 0.65;
      drawSeg([1.4, 1.5, 10.5], [10.5, 1.6 + spread + Math.sin(t * 2 + i) * 0.2, 10.5 + spread * 0.4], c, 2.8, 0.9);
      draw3DRing(0, -1.0, 0, 14 + i * 0.9, 56, 0.15, (i - 3) * 0.1, 0, c, 1.6, 0.42);
    });
  } else if (def.id === 'aquarium_bayes') {
    // Dark Stone Cathedral Colonnade + Colossal Rotating Neon Pink/Cyan/Lime Gyroscope Rings (Video 09:05!)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const px = Math.cos(a) * 16;
      const pz = Math.sin(a) * 16;
      const col = i % 2 === 0 ? '#00f0ff' : '#ff2a9d';
      drawSeg([px, deckY, pz], [px, 11, pz], '#293454', 4.5, 0.65);
      drawSeg([px, 11, pz], [Math.cos(a + Math.PI / 6) * 16, 11, Math.sin(a + Math.PI / 6) * 16], col, 1.8, 0.45);
    }
    // 5 Towering Rotating Neon Gyroscope Toruses
    const gyroCfg = [
      { r: 7.5, c: '#ff2a9d', rx: t * 0.45, ry: t * 0.3, rz: 0.4 },
      { r: 8.6, c: '#00f0ff', rx: -t * 0.35 + 0.8, ry: t * 0.5, rz: -0.3 },
      { r: 6.4, c: '#80ff33', rx: t * 0.6, ry: -t * 0.4 + 1.1, rz: 0.9 },
      { r: 9.8, c: '#ff2a9d', rx: 0.3, ry: t * 0.25, rz: t * 0.35 },
      { r: 5.2, c: '#00f0ff', rx: -0.7, ry: -t * 0.55, rz: 0.2 }
    ];
    gyroCfg.forEach((g) => draw3DRing(0, 2.2, 12.0, g.r, 56, g.rx, g.ry, g.rz, g.c, 2.8, 0.85));
    // Glowing Neon Aquarium Wireframe Tank floating at center
    const bx = 2.6, by = 1.6, bz = 1.5, cz = 10.5;
    const corners = [
      [-bx, -by, cz - bz], [bx, -by, cz - bz], [bx, by, cz - bz], [-bx, by, cz - bz],
      [-bx, -by, cz + bz], [bx, -by, cz + bz], [bx, by, cz + bz], [-bx, by, cz + bz]
    ];
    [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([u,v]) => {
      drawSeg(corners[u], corners[v], '#00f0ff', 2.2, 0.92);
    });
  } else if (def.id === 'temple_omni') {
    // Megalithic Temple Ruins + Giant Overhead Neon Cyan Flower of Life + Split Wave (Cyan) vs Particle (Gold) Corridor
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const rx = Math.cos(a) * 15, rz = Math.sin(a) * 15;
      drawSeg([rx, deckY, rz], [rx, 7.5 + (i % 3) * 2, rz], '#3a3466', 4.0, 0.65);
    }
    // Overhead Rotating Flower of Life
    draw3DRing(0, 6.2, 11, 3.2, 42, 0.35, t * 0.25, 0, '#00f0ff', 2.2, 0.85);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.25;
      draw3DRing(Math.cos(a) * 2.2, 6.2 + Math.sin(a) * 1.4, 11, 2.4, 36, 0.35, 0, 0, '#00f0ff', 1.8, 0.72);
    }
    draw3DRing(0, 6.2, 11, 6.4, 64, 0.35, -t * 0.18, 0.2, '#b26bff', 2.6, 0.82);
    // Split Wave (Cyan left) & Particle (Gold right) 3D sine ribbons
    for (let i = 0; i < 36; i++) {
      const z1 = 2 + i * 0.55;
      const z2 = z1 + 0.55;
      drawSeg(
        [-5.2, 1.0 + Math.sin(i * 0.45 + t * 2.4) * 1.6, z1],
        [-5.2, 1.0 + Math.sin((i + 1) * 0.45 + t * 2.4) * 1.6, z2],
        '#00f0ff', 3.0, 0.9
      );
      drawSeg(
        [5.2, 1.0 + Math.cos(i * 0.65 - t * 2.8) * 1.3, z1],
        [5.2, 1.0 + Math.cos((i + 1) * 0.65 - t * 2.8) * 1.3, z2],
        '#ffc400', 3.0, 0.9
      );
    }
  } else if (def.id === 'metanoia') {
    // Golden 5-Step Cognitive Renewal Mandala & Orbital Neural Sanctuary
    draw3DRing(0, 2.6, 11.5, 5.4, 64, 0.18, t * 0.22, 0, '#ffc400', 2.8, 0.88);
    draw3DRing(0, 2.6, 11.5, 7.2, 64, -0.25, -t * 0.15, 0.3, '#00f0ff', 1.8, 0.55);
    draw3DRing(0, 7.5, 0, 14.0, 72, Math.PI / 2, 0, t * 0.08, '#ffc400', 2.0, 0.45);
    const nCols = ['#ffc400', '#00f0ff', '#00ff88', '#b26bff', '#ff8844'];
    const labels = ['1. GATHER', '2. REFLECT', '3. WRITE', '4. RECHECK', '5. REACH'];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + t * 0.32;
      const nx = Math.cos(a) * 5.4;
      const ny = 2.6 + Math.sin(a) * 5.4;
      const p = project(nx, ny, 11.5);
      if (p) {
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = nCols[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(8, p.s * 0.32), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(labels[i], p.x, p.y - Math.max(14, p.s * 0.45));
      }
    }
  } else if (def.id === 'galactic_temple') {
    // Full 360° Edge-On Milky Way Galactic Plane + Blazing Sagittarius A* Core
    const core = project(0, 2.8, 18.0);
    if (core) {
      const g = ctx.createRadialGradient(core.x, core.y, 4, core.x, core.y, Math.max(80, core.s * 6.5));
      g.addColorStop(0, 'rgba(255, 246, 200, 0.98)');
      g.addColorStop(0.28, 'rgba(255, 178, 68, 0.55)');
      g.addColorStop(0.65, 'rgba(56, 189, 248, 0.16)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(core.x, core.y, core.s * 12, core.s * 2.5, -0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 420; i++) {
      const a = (i / 420) * Math.PI * 2 + t * 0.02;
      const r = 14 + (i % 13) * 1.4;
      const spread = (((i * 73) % 100) / 100 - 0.5) * 2.8;
      const p = project(Math.cos(a) * r, 2.6 + spread + Math.sin(a) * 2.4, Math.sin(a) * r);
      if (!p) continue;
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = i % 3 === 0 ? '#ffd782' : '#7dd3fc';
      ctx.fillRect(p.x, p.y, 2.4, 2.4);
    }
    draw3DRing(0, 2.6, 14, 7.2, 64, 0.25, 0, 0, '#38bdf8', 1.8, 0.6);
  } else {
    // Omega Point Evolutionary Convergence Vortex Tunnel (Geosphere -> Biosphere -> Noosphere -> Omega)
    const stageCols = ['#ff8833', '#00ff88', '#00f0ff', '#38bdf8', '#b26bff', '#ffd75e'];
    for (let i = 0; i < 14; i++) {
      const phase = ((i * 2.4 - t * 2.2) % 33.6 + 33.6) % 33.6;
      const z = 3.0 + phase;
      const rad = Math.max(1.8, 9.2 - phase * 0.22);
      const col = stageCols[Math.min(Math.floor(phase / 5.6), stageCols.length - 1)];
      draw3DRing(0, 2.0 + phase * 0.06, z, rad, 56, 0, 0, t * 0.25 * (i % 2 === 0 ? 1 : -1), col, 2.6, Math.max(0.2, 1 - phase / 36));
    }
    const omega = project(0, 3.8, 34);
    if (omega) {
      const og = ctx.createRadialGradient(omega.x, omega.y, 4, omega.x, omega.y, 90);
      og.addColorStop(0, 'rgba(255, 248, 198, 0.98)');
      og.addColorStop(0.4, 'rgba(0, 255, 136, 0.35)');
      og.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(omega.x, omega.y, 90, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Subtle interactive 360° drag hint at bottom center above presets when immersed
  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = '#9cc6f0';
  ctx.font = '12px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    immersed
      ? `SOFTWARE 3D 360° IMMERSION: ${def.title.toUpperCase()}  •  DRAG TO LOOK 360°  •  [G] SWITCH SCAPE  •  [R] SLIDES`
      : `SOFTWARE 3D PREVIEW: ${def.title.toUpperCase()}  •  DRAG TO LOOK 360°  •  CLICK [VR SCAPES (G)] OR ANY BOOTH BELOW`,
    cx,
    h - 154
  );
  ctx.restore();
}

