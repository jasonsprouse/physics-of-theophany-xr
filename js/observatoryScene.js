import * as THREE from 'three';

function wrapText(ctx, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Theophany Observatory Scene:
 * An elevated obsidian & glass platform floating above the luminous "Sea of Glass" horizon
 * under a rotating celestial starfield and spiral galactic arm.
 */
export class ObservatoryScene {
  constructor(scene) {
    this.scene = scene;
    this.interactableObjects = [];
    this.walkableFloors = [];
    this.screenMode = 0; // 0: Epistemic Charter, 1: Harmonic Spectrum, 2: Sacred Waves
    this.stars = null;
    this.galaxyArm = null;
    this.seaMesh = null;
    this.seaRing = null;
    this.haloMat = null;
    this.floatingDust = null;

    this.buildLighting();
    this.buildCosmosBackdrop();
    this.buildObservatoryDeck();
    this.buildGrandScreen();
    this.buildCharterPlinths();
  }

  buildLighting() {
    const hemi = new THREE.HemisphereLight(0x8ec5ff, 0x0b1022, 0.9);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xfff4e0, 0.85);
    dir.position.set(12, 24, 10);
    this.scene.add(dir);

    // Warm overhead gallery lights so booths, exhibits, and Docent Lux read clearly
    [[-10, -4], [10, -4], [-10, 7], [10, 7], [0, 0], [0, 8], [0, -10]].forEach(([x, z]) => {
      const pt = new THREE.PointLight(0xfff0d8, 1.5, 22, 1.35);
      pt.position.set(x, 6.0, z);
      this.scene.add(pt);
    });

    // Subtle cyan rim light from the Sea of Glass below
    const seaGlow = new THREE.PointLight(0x00d8ff, 1.4, 48, 1.2);
    seaGlow.position.set(0, -6.0, 2);
    this.scene.add(seaGlow);
  }

  buildCosmosBackdrop() {
    // 1. Deep Starfield Dome
    const starCount = 1400;
    const pos = new Float32Array(starCount * 3);
    const col = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0x9be7ff),
      new THREE.Color(0xffe7a8),
      new THREE.Color(0xc9a3ff)
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 46 + Math.random() * 44;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) - 8;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ size: 0.34, vertexColors: true, transparent: true, opacity: 0.9 })
    );
    this.scene.add(this.stars);

    // 2. Overhead Spiral Galactic Arm (visual echo of Harps of God #5)
    const armCount = 700;
    const armPos = new Float32Array(armCount * 3);
    const armCol = new Float32Array(armCount * 3);
    for (let i = 0; i < armCount; i++) {
      const arm = i % 2;
      const t = (i / armCount) * 4.2 * Math.PI;
      const radius = 5 + (i / armCount) * 32;
      const angle = t + arm * Math.PI + (Math.random() - 0.5) * 0.45;
      armPos[i * 3] = Math.cos(angle) * radius;
      armPos[i * 3 + 1] = 24 + (Math.random() - 0.5) * 2.2;
      armPos[i * 3 + 2] = Math.sin(angle) * radius - 6;

      const mix = i / armCount;
      armCol[i * 3] = 0.25 + 0.75 * (1 - mix);
      armCol[i * 3 + 1] = 0.68 + 0.25 * mix;
      armCol[i * 3 + 2] = 1.0;
    }
    const armGeo = new THREE.BufferGeometry();
    armGeo.setAttribute('position', new THREE.BufferAttribute(armPos, 3));
    armGeo.setAttribute('color', new THREE.BufferAttribute(armCol, 3));
    this.galaxyArm = new THREE.Points(
      armGeo,
      new THREE.PointsMaterial({ size: 0.42, vertexColors: true, transparent: true, opacity: 0.65 })
    );
    this.scene.add(this.galaxyArm);

    // 3. Luminous "Sea of Glass" Horizon Plane below the deck (Revelation 15:2)
    const seaGeo = new THREE.CircleGeometry(78, 64);
    seaGeo.rotateX(-Math.PI / 2);
    const seaMat = new THREE.MeshStandardMaterial({
      color: 0x061b30,
      emissive: 0x042a44,
      emissiveIntensity: 0.6,
      metalness: 0.92,
      roughness: 0.08,
      transparent: true,
      opacity: 0.85
    });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.position.set(0, -11.5, 0);
    this.scene.add(sea);
    this.seaMesh = sea;

    // Concentric Horizon Rings on the Sea of Glass
    this.seaRing = new THREE.Group();
    this.seaRing.position.set(0, -11.2, 0);
    [22, 34, 48].forEach((rad, idx) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(rad, rad + 0.16, 80),
        new THREE.MeshBasicMaterial({
          color: idx === 1 ? 0xffc400 : 0x00f0ff,
          transparent: true,
          opacity: idx === 1 ? 0.35 : 0.42,
          side: THREE.DoubleSide
        })
      );
      ring.rotation.x = -Math.PI / 2;
      this.seaRing.add(ring);
    });
    this.scene.add(this.seaRing);

    // Subtle floating luminous dust particles across the observatory
    const dustCount = 160;
    const dPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dPos[i * 3] = (Math.random() - 0.5) * 32;
      dPos[i * 3 + 1] = 0.6 + Math.random() * 8;
      dPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    this.floatingDust = new THREE.Points(
      dGeo,
      new THREE.PointsMaterial({ color: 0x6ceeff, size: 0.08, transparent: true, opacity: 0.45 })
    );
    this.scene.add(this.floatingDust);
  }

  buildObservatoryDeck() {
    const deckW = 36;
    const deckL = 38;
    const deckZ = 0.5;

    // Obsidian reflective deck floor
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 512;
    floorCanvas.height = 512;
    const fctx = floorCanvas.getContext('2d');
    fctx.fillStyle = '#080c16';
    fctx.fillRect(0, 0, 512, 512);
    fctx.strokeStyle = 'rgba(0, 240, 255, 0.13)';
    fctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      fctx.beginPath();
      fctx.moveTo(i, 0);
      fctx.lineTo(i, 512);
      fctx.stroke();
      fctx.beginPath();
      fctx.moveTo(0, i);
      fctx.lineTo(512, i);
      fctx.stroke();
    }
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.wrapS = THREE.RepeatWrapping;
    floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(9, 9);
    floorTex.colorSpace = THREE.SRGBColorSpace;

    const deckMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      color: 0xcfe8ff,
      roughness: 0.24,
      metalness: 0.78
    });
    const deckMesh = new THREE.Mesh(new THREE.PlaneGeometry(deckW, deckL), deckMat);
    deckMesh.rotation.x = -Math.PI / 2;
    deckMesh.position.set(0, 0, deckZ);
    deckMesh.name = 'observatoryFloor';
    this.scene.add(deckMesh);
    this.walkableFloors.push(deckMesh);

    // Deck Structural Under-chassis
    const underMat = new THREE.MeshStandardMaterial({ color: 0x0e1422, metalness: 0.85, roughness: 0.35 });
    const underMesh = new THREE.Mesh(new THREE.BoxGeometry(deckW + 1.4, 1.4, deckL + 1.4), underMat);
    underMesh.position.set(0, -0.72, deckZ);
    this.scene.add(underMesh);

    // Central Observatory Compass Rose Ring on Floor
    const compassOuter = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.35, 64),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    compassOuter.rotation.x = -Math.PI / 2;
    compassOuter.position.set(0, 0.015, 0.5);
    this.scene.add(compassOuter);

    const compassInner = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.2, 48),
      new THREE.MeshBasicMaterial({ color: 0xffc400, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
    );
    compassInner.rotation.x = -Math.PI / 2;
    compassInner.position.set(0, 0.016, 0.5);
    this.scene.add(compassInner);

    // Glowing Perimeter Edge Strips & Glass Balustrade
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    [
      [0, deckZ - deckL / 2, deckW + 0.2, 0.16],
      [0, deckZ + deckL / 2, deckW + 0.2, 0.16],
      [-deckW / 2, deckZ, 0.16, deckL],
      [deckW / 2, deckZ, 0.16, deckL]
    ].forEach(([ox, oz, w, d]) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), edgeMat);
      strip.position.set(ox, 0.04, oz);
      this.scene.add(strip);
    });

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.18,
      roughness: 0.12,
      metalness: 0.2
    });
    [
      { x: -deckW / 2, z: deckZ, w: 0.08, l: deckL },
      { x: deckW / 2, z: deckZ, w: 0.08, l: deckL },
      { x: 0, z: deckZ - deckL / 2, w: deckW, l: 0.08 },
      { x: 0, z: deckZ + deckL / 2, w: deckW, l: 0.08 }
    ].forEach((r) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(r.w, 1.15, r.l), glassMat);
      panel.position.set(r.x, 0.58, r.z);
      this.scene.add(panel);

      const topBar = new THREE.Mesh(new THREE.BoxGeometry(r.w > 0.2 ? r.w : 0.12, 0.06, r.l > 0.2 ? r.l : 0.12), edgeMat);
      topBar.position.set(r.x, 1.18, r.z);
      this.scene.add(topBar);
    });

    // Subtle Walkway Guide Strips leading to the 4 Booths and Pavilion
    const stripPaths = [
      { x: -6.5, z: -4.0, w: 7.0, d: 0.08, color: 0x00f0ff },
      { x: -6.5, z: 7.0, w: 7.0, d: 0.08, color: 0xffc400 },
      { x: 6.5, z: -4.0, w: 7.0, d: 0.08, color: 0xb26bff },
      { x: 6.5, z: 7.0, w: 7.0, d: 0.08, color: 0x00ff88 }
    ];
    stripPaths.forEach((p) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(p.w, 0.015, p.d),
        new THREE.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.55 })
      );
      m.position.set(p.x, 0.012, p.z);
      this.scene.add(m);
    });
  }

  buildGrandScreen() {
    const screenW = 11.6;
    const screenH = 6.525; // 16:9
    const screenY = 4.55;
    const screenZ = -15.6;

    this.screenCanvas = document.createElement('canvas');
    this.screenCanvas.width = 1280;
    this.screenCanvas.height = 720;
    this.screenCtx = this.screenCanvas.getContext('2d');
    this.screenTexture = new THREE.CanvasTexture(this.screenCanvas);
    this.screenTexture.colorSpace = THREE.SRGBColorSpace;
    this.screenTexture.anisotropy = 4;

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW, screenH),
      new THREE.MeshBasicMaterial({ map: this.screenTexture, side: THREE.DoubleSide })
    );
    screenMesh.position.set(0, screenY, screenZ);
    screenMesh.name = 'observatoryMainScreen';
    screenMesh.userData = { action: 'cycleScreen', tooltip: 'Click to cycle Observatory Main Screen' };
    this.scene.add(screenMesh);
    this.interactableObjects.push(screenMesh);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0a0e1b, metalness: 0.9, roughness: 0.25 });
    const frameGroup = new THREE.Group();
    frameGroup.position.set(0, screenY, screenZ);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(screenW + 0.4, 0.24, 0.2), frameMat);
    const hTop = hBar.clone(); hTop.position.y = screenH / 2 + 0.12;
    const hBot = hBar.clone(); hBot.position.y = -screenH / 2 - 0.12;
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, screenH + 0.4, 0.2), frameMat);
    const vL = vBar.clone(); vL.position.x = -screenW / 2 - 0.12;
    const vR = vBar.clone(); vR.position.x = screenW / 2 + 0.12;
    frameGroup.add(hTop, hBot, vL, vR);

    this.haloMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(screenW + 0.75, screenH + 0.75), this.haloMat);
    halo.position.z = -0.08;
    frameGroup.add(halo);
    this.scene.add(frameGroup);

    // Support pylons
    [-screenW / 2 + 0.45, screenW / 2 - 0.45].forEach((px) => {
      const pylon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 2.2, 16),
        new THREE.MeshStandardMaterial({ color: 0x1a2234, metalness: 0.88 })
      );
      pylon.position.set(px, 1.1, screenZ);
      this.scene.add(pylon);
    });
  }

  buildCharterPlinths() {
    const plinths = [
      {
        kicker: 'EPISTEMIC CHARTER // METHODOLOGICAL DISCIPLINE',
        title: 'ANALOGY VS. MECHANISM',
        accent: '#00f0ff',
        bullets: [
          'Empirical Science: Tested claims (optics, Bell tests, genetics)',
          'Conceptual Analogy: Structural parallels illuminating theology',
          'Phenomenological Prompt: Artifacts catalyzing reflection',
          'Ethical Praxis: Lived wisdom, unity, and sustainable grace'
        ],
        footerLabel: 'CORE UPGRADE',
        footerVal: 'NO EQUIVOCATION BETWEEN METAPHOR AND PROOF',
        pos: [-7.2, 0, -11.4],
        rotY: Math.PI / 10
      },
      {
        kicker: 'RIGOR AUDIT // TRANSFORMATION SCORECARD',
        title: 'FROM D+ TO A- ARGUMENT',
        accent: '#00ff88',
        bullets: [
          'Logic (D+ -> A-): Honors classical optics & null hypotheses',
          'Physics & Bio (D -> A-): Corrects QM, 2nd Law & WNT4/SRY',
          'Sources (C- -> A-): Aligns Maya, Boyer, Guthrie & Hutton',
          'Vision (B -> A+): Aquarium -> Cortazar Axolotl synthesis'
        ],
        footerLabel: 'INTERACTIVE AUDIT',
        footerVal: 'PRESS [B] AT ANY BOOTH FOR BEFORE -> AFTER VIEW',
        pos: [7.2, 0, -11.4],
        rotY: -Math.PI / 10
      }
    ];

    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x0b1020, metalness: 0.86, roughness: 0.28 });

    plinths.forEach((p) => {
      const g = new THREE.Group();
      g.position.set(p.pos[0], p.pos[1], p.pos[2]);
      g.rotation.y = p.rotY;

      const ped = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 0.55), darkMetal);
      ped.position.y = 0.525;
      g.add(ped);

      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 640;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#060c1a';
      ctx.fillRect(0, 0, 1024, 640);
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 1008, 624);

      ctx.fillStyle = p.accent;
      ctx.font = 'bold 24px monospace';
      ctx.fillText(p.kicker, 38, 56);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(p.title, 38, 114);

      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(38, 138);
      ctx.lineTo(986, 138);
      ctx.stroke();

      let y = 196;
      p.bullets.forEach((b) => {
        ctx.fillStyle = p.accent;
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText('\u25B8', 38, y);
        ctx.fillStyle = '#dde8fb';
        ctx.font = '26px sans-serif';
        const lines = wrapText(ctx, b, 900);
        lines.forEach((ln) => {
          ctx.fillText(ln, 74, y);
          y += 36;
        });
        y += 22;
      });

      ctx.fillStyle = 'rgba(0, 240, 255, 0.1)';
      ctx.fillRect(38, 494, 948, 106);
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(38, 494, 948, 106);

      ctx.fillStyle = '#9bb2d4';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(p.footerLabel, 58, 532);
      ctx.fillStyle = p.accent;
      ctx.font = 'bold 29px monospace';
      ctx.fillText(p.footerVal, 58, 576);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;

      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.0),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
      );
      board.position.set(0, 2.15, 0);
      g.add(board);

      this.scene.add(g);
    });
  }

  cycleScreenMode() {
    this.screenMode = (this.screenMode + 1) % 3;
    const names = ['Charter', 'Spectrum', 'Waves'];
    return names[this.screenMode];
  }

  renderMainScreen(time, audioManager) {
    const ctx = this.screenCtx;
    const W = 1280;
    const H = 720;
    const freq = audioManager ? audioManager.frequencyData : [];

    // Background
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#050914');
    grad.addColorStop(0.5, '#091229');
    grad.addColorStop(1, '#050812');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle animated grid
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    if (this.screenMode === 0) {
      // Epistemic Charter & Rigor Transformation Dashboard
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 5;
      ctx.strokeRect(14, 14, W - 28, H - 28);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffc400';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('GOOD FAITH PARADIGM  //  RIGOROUS RECONSTRUCTION  //  WEBXR OBSERVATORY', W / 2, 68);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText('THE PHYSICS OF THEOPHANY', W / 2, 134);

      ctx.fillStyle = '#9ec4eb';
      ctx.font = '25px sans-serif';
      ctx.fillText('Preserving the Core Vision While Elevating Logical, Scientific & Scholarly Rigor', W / 2, 178);

      // Four Upgrade Pillars
      const cards = [
        { num: '01', name: 'EPISTEMOLOGY', grade: 'D+  ->  A-', color: '#00f0ff', desc: 'Honors classical optics & separates metaphor from mechanism' },
        { num: '02', name: 'COMPARATIVE', grade: 'C-  ->  A-', color: '#ffc400', desc: 'Aligns Maya, Boyer, Guthrie & Hutton with scholarly rigor' },
        { num: '03', name: 'PHYSICS & BIO', grade: 'D   ->  A-', color: '#b26bff', desc: 'No-Signaling Bell, Prigogine open systems & WNT4/SRY' },
        { num: '04', name: 'ETHICAL PRAXIS', grade: 'B   ->  A+', color: '#00ff88', desc: '8 Revelations, 2 Directives & Cortazar Aquarium Mirror' }
      ];

      const cardW = 280;
      const gap = 24;
      const startX = (W - (cardW * 4 + gap * 3)) / 2;

      cards.forEach((c, idx) => {
        const cx = startX + idx * (cardW + gap);
        const cy = 225;
        const ch = 278;

        ctx.fillStyle = 'rgba(8, 16, 34, 0.92)';
        ctx.fillRect(cx, cy, cardW, ch);
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(cx, cy, cardW, ch);

        ctx.textAlign = 'left';
        ctx.fillStyle = c.color;
        ctx.font = 'bold 20px monospace';
        ctx.fillText(`BOOTH ${c.num}`, cx + 18, cy + 36);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(c.name, cx + 18, cy + 74);

        ctx.fillStyle = 'rgba(0, 255, 136, 0.14)';
        ctx.fillRect(cx + 18, cy + 92, cardW - 36, 44);
        ctx.fillStyle = '#00ff88';
        ctx.font = 'bold 26px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(c.grade, cx + cardW / 2, cy + 123);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#d3e1f8';
        ctx.font = '20px sans-serif';
        const lines = wrapText(ctx, c.desc, cardW - 36);
        lines.forEach((ln, li) => ctx.fillText(ln, cx + 18, cy + 174 + li * 28));
      });

      // Live subtle spectrum ribbon at bottom
      const bars = 48;
      const bw = (W - 120) / bars;
      for (let i = 0; i < bars; i++) {
        const v = (freq[i % freq.length] || 40) / 255;
        const bh = 18 + v * 95;
        const x = 60 + i * bw;
        const y = H - 62 - bh;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(0,240,255,0.65)' : (i % 3 === 1 ? 'rgba(255,196,0,0.55)' : 'rgba(178,107,255,0.6)');
        ctx.fillRect(x + 2, y, bw - 4, bh);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = '#8fa9cf';
      ctx.font = '20px monospace';
      ctx.fillText('WALK TO ANY BOOTH  •  [B] RIGOR AUDIT  •  [G] HOLO-SCAPES & FULL VR  •  [T] DOCENT TOUR', W / 2, H - 24);
    } else if (this.screenMode === 1) {
      // Live Harmonic Spectrum Mode
      const barCount = 40;
      const barW = (W - 120) / barCount;
      for (let i = 0; i < barCount; i++) {
        const val = freq[i] ? freq[i] / 255 : Math.abs(Math.sin(time * 2.5 + i * 0.25));
        const barH = 30 + val * (H * 0.62);
        const x = 60 + i * barW;
        const y = H - 70 - barH;
        const g = ctx.createLinearGradient(0, y, 0, H - 70);
        g.addColorStop(0, '#00f0ff');
        g.addColorStop(0.5, '#b26bff');
        g.addColorStop(1, '#ffc400');
        ctx.fillStyle = g;
        ctx.fillRect(x + 3, y, barW - 6, barH);
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('HARMONIC SPECTRUM  •  THE HARPS OF GOD', W / 2, 76);
      ctx.fillStyle = '#00f0ff';
      ctx.font = '22px monospace';
      ctx.fillText('Web Audio Real-Time FFT Visualizer — Click Screen to Return to Epistemic Charter', W / 2, 118);
    } else {
      // Concentric Sacred Waves
      ctx.save();
      ctx.translate(W / 2, H / 2 + 24);
      for (let r = 1; r <= 10; r++) {
        const pulse = (freq[r * 2] || 60) / 255;
        const rad = ((r * 36 + time * 35) % 340) * (0.9 + pulse * 0.25);
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(0,240,255,0.7)' : 'rgba(255,196,0,0.65)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.restore();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('SEA OF GLASS  •  PARTICIPATORY RESONANCE', W / 2, 76);
    }

    this.screenTexture.needsUpdate = true;
  }

  setCosmosVisible(visible) {
    if (this.stars) this.stars.visible = visible;
    if (this.galaxyArm) this.galaxyArm.visible = visible;
    if (this.seaMesh) this.seaMesh.visible = visible;
    if (this.seaRing) this.seaRing.visible = visible;
  }

  update(delta, time, audioManager) {
    if (this.stars) this.stars.rotation.y += delta * 0.008;
    if (this.galaxyArm) this.galaxyArm.rotation.y += delta * 0.015;
    if (this.seaRing) this.seaRing.rotation.y -= delta * 0.03;

    if (this.floatingDust) {
      const arr = this.floatingDust.geometry.attributes.position.array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] += delta * 0.12;
        if (arr[i] > 9.0) arr[i] = 0.6;
      }
      this.floatingDust.geometry.attributes.position.needsUpdate = true;
    }

    const bass = audioManager ? audioManager.getBassEnergy() : 0.2;
    if (this.haloMat) {
      this.haloMat.opacity = 0.32 + bass * 0.45;
    }

    this.renderMainScreen(time, audioManager);
  }
}
