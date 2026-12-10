import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const HARP_STAGES = [
  { name: '1. Hot Dense Origin (Time Zero)', status: 'OBSERVED COSMOLOGY', note: 'Expansion from hot dense early state (~13.8 Gyr ago).' },
  { name: '2. Cosmic Dark Ages', status: 'OBSERVED COSMOLOGY', note: 'Neutral H/He epoch before first stellar ignition.' },
  { name: '3. First Stars (Pop III)', status: 'ASTROPHYSICS + ANALOGY', note: 'Gravitational collapse ignites fusion; poetic echo of Gen 1:3.' },
  { name: '4. Supermassive Black Hole', status: 'OBSERVED ASTROPHYSICS', note: 'Unseen gravitational core inferred from surrounding orbits.' },
  { name: '5. Spiral Galactic Arm', status: 'OBSERVED ASTROPHYSICS', note: 'Embedded perspective: observers see from inside the whole.' },
  { name: '6. Quasar Cosmic Beacon', status: 'OBSERVED ASTROPHYSICS', note: 'Relativistic accretion disk luminous across billions of ly.' },
  { name: '7. Aurora Borealis', status: 'OBSERVED GEOPHYSICS', note: 'Solar wind guided by magnetosphere; local cosmic light.' },
  { name: '8. Dark Matter Scaffolding', status: 'INFERRED (~85% MATTER)', note: 'Invisible gravitational framework sustaining galaxy structure.' },
  { name: '9. Hypothetical Graviton', status: 'THEORETICAL / UNDETECTED', note: 'Proposed quantum gravity carrier; explicitly unproven.' }
];

const METANOIA_INSIGHTS = [
  { title: 'CORTAZAR: "AXOLOTL" (1967)', line1: 'Gazing into the aquarium shifts observer and observed.', line2: 'Transcendent "God out there" mirrors "Spirit in here."' },
  { title: 'REVELATION IV: WISDOM ETHICS', line1: 'Beyond brittle moralism: discern wise vs. unwise.', line2: 'Every thought shifts relational alignment.' },
  { title: 'REVELATIONS VII & VIII: EMBODIMENT', line1: 'The body is our temple; Earth is a shared biosphere.', line2: 'Anti-Gnostic care for flesh and ecological longevity.' },
  { title: 'DIRECTIVES I & II: UNITY & SYMMETRY', line1: 'Practice steelmanning & interfaith hospitality.', line2: 'Generosity reflects open-system spiritual reciprocity.' }
];

function wrapLines(ctx, text, maxW) {
  const words = String(text).split(/\s+/);
  const out = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > maxW && cur) {
      out.push(cur);
      cur = w;
    } else {
      cur = t;
    }
  }
  if (cur) out.push(cur);
  return out;
}

/**
 * Sea of Glass 3D Exhibit Pavilion (modeled on RelicPavilion in gfp-investor-xr).
 * Houses 4 interactive 3D scientific-theological models:
 *   optics   - Curved Acrylic Aquarium Arch with 2005 photos + Snell's law reflection toggle
 *   harp     - 9-String Cosmic Harp with live Web Audio plucking & astrophysical placard
 *   quantum  - Entangled Bell Spheres + Open-System Burning Bush steady-state core
 *   aquarium - Cortazar's Aquarium Mirror with animated 3D bioluminescent Axolotl
 */
export class ExhibitPavilion {
  constructor(scene, { renderer, audioManager, position = [0, 0, 8.2], onNotify } = {}) {
    this.scene = scene;
    this.audioManager = audioManager || null;
    this.onNotify = onNotify || (() => {});
    this.interactableObjects = [];
    this.panels = {};

    this.state = {
      opticsMode: 'optics', // 'optics' (Snell reflection rays) | 'prompt' (phenomenological)
      opticsPhoto: 0,       // 0 or 1
      harpIndex: 0,
      harpVibrations: new Array(9).fill(0),
      quantumRigorous: true, // true = Rigorous Physics + Analogy, false = Pop Misconception Warning
      metanoiaIndex: 0,
      metanoiaPulse: 0
    };

    this.clusters = {
      optics: { x: -6.8, title: 'AQUARIUM OPTICS ARCH', hint: 'Toggle Classical Optics vs. Phenomenological Prompt' },
      harp: { x: -2.25, title: '9-STRING COSMIC HARP', hint: 'Click strings or PLUCK to hear & inspect cosmic stages' },
      quantum: { x: 2.25, title: 'QUANTUM & VITALITY LAB', hint: 'Toggle Pop Misconception vs. Rigorous Physics' },
      aquarium: { x: 6.8, title: 'CORTAZAR AQUARIUM MIRROR', hint: 'Trigger Metanoia perspective shift & Axolotl reflection' }
    };

    this.group = new THREE.Group();
    this.group.position.set(position[0], position[1], position[2]);
    this.group.rotation.y = Math.PI; // face north toward central spawn & main screen
    this.scene.add(this.group);

    this.worldPos = new THREE.Vector3();
    this.group.getWorldPosition(this.worldPos);

    this.initMaterials(renderer);
    this.buildPlatform();
    this.buildOpticsExhibit();
    this.buildHarpExhibit();
    this.buildQuantumExhibit();
    this.buildAquariumExhibit();
  }

  initMaterials(renderer) {
    let envMap = null;
    try {
      if (renderer) {
        const pmrem = new THREE.PMREMGenerator(renderer);
        envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        pmrem.dispose();
      }
    } catch (e) {
      envMap = null;
    }

    const lift = envMap ? 0.25 : 0.48;
    this.mat = {
      darkMetal: new THREE.MeshStandardMaterial({ color: 0x0c1324, metalness: 0.85, roughness: 0.28, envMap }),
      gold: new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.96, roughness: 0.24, envMap, emissive: 0x6b4a08, emissiveIntensity: lift }),
      cyanGlow: new THREE.MeshBasicMaterial({ color: 0x00f0ff }),
      goldGlow: new THREE.MeshBasicMaterial({ color: 0xffc400 }),
      violetGlow: new THREE.MeshBasicMaterial({ color: 0xb26bff }),
      emeraldGlow: new THREE.MeshBasicMaterial({ color: 0x00ff88 }),
      glassAcrylic: new THREE.MeshPhysicalMaterial({
        color: 0x1b7fa8,
        transparent: true,
        opacity: 0.28,
        roughness: 0.08,
        metalness: 0.1,
        side: THREE.DoubleSide
      })
    };

    [-6.0, 0, 6.0].forEach((x) => {
      const pt = new THREE.PointLight(0xfff4e0, 2.0, 12, 1.3);
      pt.position.set(x, 3.6, 1.6);
      this.group.add(pt);
    });
  }

  addInteractive(mesh, action, tooltip) {
    mesh.userData = { action, tooltip };
    this.interactableObjects.push(mesh);
    return mesh;
  }

  makePanel(id, x, accentCss) {
    const canvas = document.createElement('canvas');
    canvas.width = 820;
    canvas.height = 330;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 0.95),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    mesh.position.set(x, 0.54, 1.72);
    mesh.rotation.x = -0.82;
    this.group.add(mesh);

    const stand = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.1, 0.14), this.mat.darkMetal);
    stand.position.set(x, 0.12, 1.78);
    this.group.add(stand);

    this.panels[id] = { canvas, ctx, tex, accent: accentCss };
  }

  updatePanel(id, { kicker, title, lines = [], status = '', statusColor = '#00ff88' }) {
    const p = this.panels[id];
    if (!p) return;
    const { ctx, canvas } = p;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#050a16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = p.accent;
    ctx.font = 'bold 24px monospace';
    ctx.fillText(kicker, 26, 44);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(title, 26, 94);

    ctx.fillStyle = '#d1def5';
    ctx.font = '25px sans-serif';
    let y = 140;
    lines.forEach((l) => {
      wrapLines(ctx, l, canvas.width - 52).forEach((ln) => {
        ctx.fillText(ln, 26, y);
        y += 34;
      });
    });

    if (status) {
      ctx.fillStyle = statusColor;
      ctx.font = 'bold 26px monospace';
      ctx.fillText(status, 26, 302);
    }
    p.tex.needsUpdate = true;
  }

  makeButton(text, color, x, y, z, action, tooltip, w = 1.05, d = 0.28) {
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.65, roughness: 0.28 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), mat);
    mesh.position.set(x, y, z);
    this.group.add(mesh);
    this.addInteractive(mesh, action, tooltip);

    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 100;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#05070f';
    ctx.font = `bold ${text.length > 10 ? 34 : 42}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 160, 52);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const lbl = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.94, d * 0.86),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    lbl.rotation.x = -Math.PI / 2;
    lbl.position.set(x, y + 0.044, z);
    this.addInteractive(lbl, action, tooltip);
    this.group.add(lbl);
    return mesh;
  }

  buildPlatform() {
    const base = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.14, 4.4), this.mat.darkMetal);
    base.position.set(0, 0.07, 0.2);
    this.group.add(base);

    const edge = new THREE.Mesh(new THREE.BoxGeometry(17.3, 0.03, 4.5), this.mat.cyanGlow);
    edge.position.set(0, 0.15, 0.2);
    this.group.add(edge);

    // Overhead Pavilion Title Sign
    const c = document.createElement('canvas');
    c.width = 1400;
    c.height = 140;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(5, 10, 22, 0.95)';
    ctx.fillRect(0, 0, 1400, 140);
    ctx.strokeStyle = '#ffc400';
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, 1392, 132);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffc400';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText('SEA OF GLASS  •  INTERACTIVE 3D RIGOR EXHIBITS', 700, 68);
    ctx.fillStyle = '#00f0ff';
    ctx.font = '26px monospace';
    ctx.fillText('CLICK ANY MODEL OR BUTTON TO DEMONSTRATE OPTICS, ASTROPHYSICS, THERMODYNAMICS & METANOIA', 700, 112);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 0.72),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    banner.position.set(0, 3.85, -1.65);
    this.group.add(banner);
  }

  // ---------- EXHIBIT 1: Aquarium Tunnel Optics & Phenomenology Arch ----------
  buildOpticsExhibit() {
    const cx = this.clusters.optics.x;
    const g = new THREE.Group();
    g.position.set(cx, 0.16, -0.2);
    this.group.add(g);

    // Pedestal
    const ped = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 1.9), this.mat.darkMetal);
    ped.position.y = 0.325;
    g.add(ped);

    // Curved translucent acrylic aquarium arch
    const archGeo = new THREE.CylinderGeometry(1.18, 1.18, 1.45, 28, 1, true, 0, Math.PI);
    archGeo.rotateZ(Math.PI / 2);
    archGeo.rotateY(Math.PI / 2);
    const arch = new THREE.Mesh(archGeo, this.mat.glassAcrylic);
    arch.position.set(0, 0.75, 0);
    this.addInteractive(arch, 'exhibit:optics:toggle', 'Toggle Classical Optics vs. Phenomenological Prompt');
    g.add(arch);

    // Arch structural ribs
    [-0.7, 0.7].forEach((z) => {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(1.19, 0.03, 10, 32, Math.PI), this.mat.cyanGlow);
      rib.position.set(0, 0.75, z);
      g.add(rib);
    });

    // Real 2005 Dallas World Aquarium photograph framed inside arch
    const loader = new THREE.TextureLoader();
    this.opticsPhotos = [
      loader.load('media/aquarium_01.jpg'),
      loader.load('media/aquarium_02.jpg')
    ];
    this.opticsPhotos.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; });

    this.opticsPhotoMat = new THREE.MeshBasicMaterial({ map: this.opticsPhotos[0], side: THREE.DoubleSide });
    const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.15), this.opticsPhotoMat);
    photoPlane.position.set(0, 1.38, -0.58);
    this.addInteractive(photoPlane, 'exhibit:optics:photo', 'Switch 2005 Dallas World Aquarium Photo (1 / 2)');
    g.add(photoPlane);

    // Snell's Law Reflection / Refraction Ray Group (visible in 'optics' mode)
    this.opticsRays = new THREE.Group();
    const rayMatIn = new THREE.MeshBasicMaterial({ color: 0xffc400 });
    const rayMatRefl = new THREE.MeshBasicMaterial({ color: 0x00ff88 });
    const addRay = (a, b, mat) => {
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 8), mat);
      cyl.position.copy(a).add(b).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      this.opticsRays.add(cyl);
    };
    // Incident rays hitting curved acrylic wall -> reflected & refracted paths
    addRay(new THREE.Vector3(0, 0.95, 0.45), new THREE.Vector3(0.95, 1.48, 0.1), rayMatIn);
    addRay(new THREE.Vector3(0.95, 1.48, 0.1), new THREE.Vector3(-0.35, 1.75, -0.35), rayMatRefl);
    addRay(new THREE.Vector3(0, 0.95, 0.45), new THREE.Vector3(-0.92, 1.45, 0.15), rayMatIn);
    addRay(new THREE.Vector3(-0.92, 1.45, 0.15), new THREE.Vector3(0.35, 1.78, -0.35), rayMatRefl);
    g.add(this.opticsRays);

    this.makePanel('optics', cx, '#00f0ff');
    this.makeButton('OPTICS / PROMPT', 0x00f0ff, cx - 0.62, 0.85, 0.85, 'exhibit:optics:toggle', 'Toggle Classical Optics vs. Phenomenological Mode', 1.15);
    this.makeButton('PHOTO 1 / 2', 0xffc400, cx + 0.62, 0.85, 0.85, 'exhibit:optics:photo', 'Switch 2005 Aquarium Source Photo', 1.0);
    this.refreshOpticsPanel();
  }

  refreshOpticsPanel() {
    const isOptics = this.state.opticsMode === 'optics';
    this.opticsRays.visible = isOptics;
    this.opticsPhotoMat.map = this.opticsPhotos[this.state.opticsPhoto];
    this.opticsPhotoMat.needsUpdate = true;

    this.updatePanel('optics', {
      kicker: `EXHIBIT 01 // DALLAS WORLD AQUARIUM (2005) PHOTO ${this.state.opticsPhoto + 1}`,
      title: isOptics ? 'CLASSICAL OPTICS (NULL HYPOTHESIS)' : 'PHENOMENOLOGICAL PROMPT',
      lines: isOptics
        ? [
            'Curved acrylic + water obeys Snell refraction & total internal reflection.',
            'Inverted silhouettes & caustics arise from classical optics, not quantum anomalies.'
          ]
        : [
            'Honoring physical optics preserves the photo as an honest contemplative catalyst.',
            'Like stained glass or a rainbow, ordinary light can still evoke reflection on the Divine.'
          ],
      status: isOptics ? 'MODE: SNELL REFRACTION RAYS ACTIVE' : 'MODE: CONTEMPLATIVE PHENOMENOLOGY',
      statusColor: isOptics ? '#ffc400' : '#00f0ff'
    });
  }

  // ---------- EXHIBIT 2: 9-String Cosmic Harp ----------
  buildHarpExhibit() {
    const cx = this.clusters.harp.x;
    const g = new THREE.Group();
    g.position.set(cx, 0.16, -0.2);
    this.group.add(g);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.65, 24), this.mat.darkMetal);
    ped.position.y = 0.325;
    g.add(ped);

    this.harpGroup = new THREE.Group();
    this.harpGroup.position.set(0, 0.72, 0);
    g.add(this.harpGroup);

    // Golden harp pillar, curved neck, and soundbox
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 2.05, 16), this.mat.gold);
    pillar.position.set(-0.78, 1.02, 0);
    this.harpGroup.add(pillar);

    const soundbox = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.95, 16), this.mat.gold);
    soundbox.position.set(0.32, 0.88, 0);
    soundbox.rotation.z = 0.42;
    this.harpGroup.add(soundbox);

    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 2.04, 0),
      new THREE.Vector3(-0.2, 1.88, 0),
      new THREE.Vector3(0.35, 1.92, 0),
      new THREE.Vector3(0.75, 1.72, 0)
    ]);
    const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 24, 0.055, 12, false), this.mat.gold);
    this.harpGroup.add(neck);

    // 9 Interactive Glowing Strings
    this.harpStrings = [];
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const sx = -0.64 + t * 1.24;
      const topY = 1.94 - Math.sin(t * Math.PI) * 0.08 - t * 0.22;
      const botY = 0.14 + t * 1.05;
      const h = Math.max(0.45, topY - botY);
      const color = i === 8 ? 0xb26bff : (i % 2 === 0 ? 0x00f0ff : 0xffc400);
      const mat = new THREE.MeshBasicMaterial({ color });
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, h, 8), mat);
      str.position.set(sx, botY + h / 2, 0);
      this.addInteractive(str, `exhibit:harp:pluck:${i}`, `Pluck String ${i + 1}: ${HARP_STAGES[i].name}`);
      this.harpGroup.add(str);
      this.harpStrings.push({ mesh: str, baseX: sx, mat, baseColor: color });
    }

    this.makePanel('harp', cx, '#ffc400');
    this.makeButton('PLUCK NEXT STRING', 0xffc400, cx, 0.85, 0.85, 'exhibit:harp:next', 'Pluck next Cosmic Harp string (1–9)', 1.55);
    this.refreshHarpPanel();
  }

  refreshHarpPanel() {
    const idx = this.state.harpIndex;
    const st = HARP_STAGES[idx];
    this.harpStrings.forEach((s, i) => {
      s.mat.color.setHex(i === idx ? 0xffffff : s.baseColor);
    });
    this.updatePanel('harp', {
      kicker: `EXHIBIT 02 // HARPS OF GOD MNEMONIC (${idx + 1} / 9)`,
      title: st.name.toUpperCase(),
      lines: [
        st.note,
        'Cosmology framed as a relational composition of visible & invisible order.'
      ],
      status: `EPISTEMIC TAG: ${st.status}`,
      statusColor: idx === 8 ? '#b26bff' : '#00ff88'
    });
  }

  // ---------- EXHIBIT 3: Quantum Non-Locality & Open-System Vitality Lab ----------
  buildQuantumExhibit() {
    const cx = this.clusters.quantum.x;
    const g = new THREE.Group();
    g.position.set(cx, 0.16, -0.2);
    this.group.add(g);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.65, 24), this.mat.darkMetal);
    ped.position.y = 0.325;
    g.add(ped);

    // Upper Bell Entangled Pair
    this.bellGroup = new THREE.Group();
    this.bellGroup.position.set(0, 2.25, 0);
    g.add(this.bellGroup);

    this.bellA = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 20), new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 0.7 }));
    this.bellB = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 20), new THREE.MeshStandardMaterial({ color: 0xb26bff, emissive: 0xb26bff, emissiveIntensity: 0.7 }));
    this.bellA.position.x = -0.68;
    this.bellB.position.x = 0.68;
    this.bellLinkMat = new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.7 });
    this.bellLink = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.36, 8), this.bellLinkMat);
    this.bellLink.rotation.z = Math.PI / 2;
    this.bellBarrier = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.02, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0x00ff88 })
    );
    this.bellBarrier.rotation.y = Math.PI / 2;
    this.bellGroup.add(this.bellA, this.bellB, this.bellLink, this.bellBarrier);
    this.addInteractive(this.bellA, 'exhibit:quantum:toggle', 'Toggle Pop Misconception vs. Rigorous Physics');
    this.addInteractive(this.bellB, 'exhibit:quantum:toggle', 'Toggle Pop Misconception vs. Rigorous Physics');

    // Lower Open-System Burning Bush Ember Core (Prigogine steady state)
    this.emberGroup = new THREE.Group();
    this.emberGroup.position.set(0, 1.28, 0);
    g.add(this.emberGroup);

    this.emberCoreMat = new THREE.MeshStandardMaterial({
      color: 0xffaa00, emissive: 0xff6600, emissiveIntensity: 0.9, roughness: 0.2
    });
    const emberCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 2), this.emberCoreMat);
    this.addInteractive(emberCore, 'exhibit:quantum:toggle', 'Toggle Open-System Thermodynamics vs. 2nd Law Suspension');
    this.emberGroup.add(emberCore);

    this.emberRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.02, 10, 36), this.mat.emeraldGlow);
    this.emberRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.015, 10, 36), this.mat.goldGlow);
    this.emberRing2.rotation.x = Math.PI / 3;
    this.emberGroup.add(this.emberRing1, this.emberRing2);

    this.makePanel('quantum', cx, '#b26bff');
    this.makeButton('POP vs RIGOR', 0xb26bff, cx, 0.85, 0.85, 'exhibit:quantum:toggle', 'Compare Pop Physics Misconception vs. Rigorous Science', 1.45);
    this.refreshQuantumPanel();
  }

  refreshQuantumPanel() {
    const rig = this.state.quantumRigorous;
    this.bellBarrier.visible = rig;
    this.bellLinkMat.color.setHex(rig ? 0x00ff88 : 0xff3b6b);
    this.emberCoreMat.emissive.setHex(rig ? 0xff8800 : 0xff1e56);

    this.updatePanel('quantum', {
      kicker: 'EXHIBIT 03 // BELL NON-LOCALITY & OPEN-SYSTEM VITALITY',
      title: rig ? 'RIGOROUS PHYSICS + HONEST ANALOGY' : 'POP MISCONCEPTION (CORRECTED)',
      lines: rig
        ? [
            'Bell forbids local realism, yet No-Signaling forbids FTL "11:11" prompts.',
            'Burning Bush vitality = Prigogine open steady state (dS_sys=0, dS_env>0).'
          ]
        : [
            'Original error: claiming entanglement sends 11:11 signals & consciousness collapses past.',
            'Original contradiction: claiming 2nd Law is suspended while miracles obey natural law.'
          ],
      status: rig ? 'STATUS: SCIENTIFICALLY SOUND ANALOGY (A-)' : 'WARNING: CATEGORY ERROR / MISSTATED LAW (D)',
      statusColor: rig ? '#00ff88' : '#ff5277'
    });
  }

  // ---------- EXHIBIT 4: Cortazar's Aquarium Mirror (Axolotl) ----------
  buildAquariumExhibit() {
    const cx = this.clusters.aquarium.x;
    const g = new THREE.Group();
    g.position.set(cx, 0.16, -0.2);
    this.group.add(g);

    const ped = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 1.7), this.mat.darkMetal);
    ped.position.y = 0.325;
    g.add(ped);

    // Crystal glass tank ("Sea of Glass")
    this.tankMat = new THREE.MeshPhysicalMaterial({
      color: 0x00c8ff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.05,
      metalness: 0.1
    });
    const tank = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.45, 1.25), this.tankMat);
    tank.position.set(0, 1.42, 0);
    this.addInteractive(tank, 'exhibit:aquarium:metanoia', 'Trigger Metanoia Perspective Shift (Cortazar Axolotl)');
    g.add(tank);

    // Glowing tank edge wireframe
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.22, 1.47, 1.27)),
      new THREE.LineBasicMaterial({ color: 0x00ff88 })
    );
    edges.position.copy(tank.position);
    g.add(edges);

    // Bioluminescent 3D Axolotl inside the tank!
    this.axolotl = new THREE.Group();
    this.axolotl.position.set(0, 1.42, 0);
    g.add(this.axolotl);

    const axoBodyMat = new THREE.MeshStandardMaterial({
      color: 0xffcde0, emissive: 0xff66aa, emissiveIntensity: 0.45, roughness: 0.25
    });
    const axoGillMat = new THREE.MeshBasicMaterial({ color: 0xffc400 });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 8, 16), axoBodyMat);
    body.rotation.z = Math.PI / 2;
    this.axolotl.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 16), axoBodyMat);
    head.scale.set(1.15, 0.82, 1.0);
    head.position.set(0.28, 0.01, 0);
    this.axolotl.add(head);

    // Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x050914 });
    [-0.075, 0.075].forEach((ez) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), eyeMat);
      eye.position.set(0.38, 0.04, ez);
      this.axolotl.add(eye);
    });

    // External feathery gills (3 pairs)
    [-1, 1].forEach((side) => {
      [-0.35, 0, 0.35].forEach((ang, idx) => {
        const gill = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.16, 6), axoGillMat);
        gill.position.set(0.18, 0.03 + idx * 0.03, side * 0.14);
        gill.rotation.x = side * (Math.PI / 2.4 + ang * 0.35);
        gill.rotation.z = -0.35;
        this.axolotl.add(gill);
      });
    });

    // Tail fin
    this.axolotlTail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.44, 8), axoBodyMat);
    this.axolotlTail.scale.set(0.35, 1.0, 1.0);
    this.axolotlTail.rotation.z = Math.PI / 2;
    this.axolotlTail.position.set(-0.36, 0, 0);
    this.axolotl.add(this.axolotlTail);

    this.makePanel('aquarium', cx, '#00ff88');
    this.makeButton('METANOIA SHIFT', 0x00ff88, cx, 0.85, 0.85, 'exhibit:aquarium:metanoia', 'Cycle Cortazar Axolotl & 8 Revelations / 2 Directives', 1.45);
    this.refreshAquariumPanel();
  }

  refreshAquariumPanel() {
    const m = METANOIA_INSIGHTS[this.state.metanoiaIndex];
    this.updatePanel('aquarium', {
      kicker: `EXHIBIT 04 // THE AQUARIUM MIRROR (${this.state.metanoiaIndex + 1} / ${METANOIA_INSIGHTS.length})`,
      title: m.title,
      lines: [m.line1, m.line2],
      status: 'ARC COMPLETE: 2005 AQUARIUM PHOTOS -> METANOIA',
      statusColor: '#00ff88'
    });
  }

  // ---------- Action Router ----------
  runCommand(action) {
    if (!action || !action.startsWith('exhibit:')) return false;
    const parts = action.split(':');
    const id = parts[1];
    const cmd = parts[2];

    if (id === 'optics') {
      if (cmd === 'photo') {
        this.state.opticsPhoto = (this.state.opticsPhoto + 1) % 2;
        this.onNotify(`Switched Aquarium Photograph (${this.state.opticsPhoto + 1} / 2)`);
      } else {
        this.state.opticsMode = this.state.opticsMode === 'optics' ? 'prompt' : 'optics';
        this.onNotify(this.state.opticsMode === 'optics'
          ? 'Optics Arch: Showing Classical Snell Refraction Rays'
          : 'Optics Arch: Showing Phenomenological Prompt Framing');
      }
      if (this.audioManager) this.audioManager.playChime(587);
      this.refreshOpticsPanel();
      return true;
    }

    if (id === 'harp') {
      if (cmd === 'pluck' && parts[3] !== undefined) {
        this.state.harpIndex = parseInt(parts[3], 10) % 9;
      } else {
        this.state.harpIndex = (this.state.harpIndex + 1) % 9;
      }
      this.state.harpVibrations[this.state.harpIndex] = 1.0;
      if (this.audioManager) this.audioManager.pluckHarpString(this.state.harpIndex);
      this.refreshHarpPanel();
      this.onNotify(`Cosmic Harp String ${this.state.harpIndex + 1}: ${HARP_STAGES[this.state.harpIndex].name}`);
      return true;
    }

    if (id === 'quantum') {
      this.state.quantumRigorous = !this.state.quantumRigorous;
      if (this.audioManager) this.audioManager.playChime(this.state.quantumRigorous ? 659 : 311);
      this.refreshQuantumPanel();
      this.onNotify(this.state.quantumRigorous
        ? 'Quantum Lab: Rigorous Physics + Honest Analogy Active'
        : 'Quantum Lab: Showing Corrected Pop-Physics Warning');
      return true;
    }

    if (id === 'aquarium') {
      this.state.metanoiaIndex = (this.state.metanoiaIndex + 1) % METANOIA_INSIGHTS.length;
      this.state.metanoiaPulse = 1.0;
      if (this.audioManager) this.audioManager.playChime(528);
      this.refreshAquariumPanel();
      this.onNotify(`Metanoia Reflection: ${METANOIA_INSIGHTS[this.state.metanoiaIndex].title}`);
      return true;
    }

    return false;
  }

  getClusterWorldPos(id) {
    const c = this.clusters[id];
    if (!c) return this.worldPos.clone();
    return this.group.localToWorld(new THREE.Vector3(c.x, 0, 2.2));
  }

  getNearbyCluster(playerPos, radius = 3.8) {
    let best = null;
    let bestD = radius;
    for (const [id, c] of Object.entries(this.clusters)) {
      const wp = this.group.localToWorld(new THREE.Vector3(c.x, 0, 0));
      const d = Math.hypot(playerPos.x - wp.x, playerPos.z - wp.z);
      if (d < bestD) {
        bestD = d;
        best = { id, ...c };
      }
    }
    return best;
  }

  update(delta, time) {
    // 1. Harp string pluck vibration decay
    this.harpStrings.forEach((s, i) => {
      if (this.state.harpVibrations[i] > 0.001) {
        this.state.harpVibrations[i] = Math.max(0, this.state.harpVibrations[i] - delta * 1.4);
        s.mesh.position.x = s.baseX + Math.sin(time * 48) * 0.03 * this.state.harpVibrations[i];
      } else {
        s.mesh.position.x = s.baseX;
      }
    });

    // 2. Entangled Bell spheres & Open-System Ember Core animation
    if (this.bellGroup) {
      this.bellGroup.rotation.y = time * 0.6;
      this.bellA.position.y = Math.sin(time * 2.4) * 0.08;
      this.bellB.position.y = -Math.sin(time * 2.4) * 0.08;
    }
    if (this.emberGroup) {
      this.emberRing1.rotation.z = time * 0.9;
      this.emberRing1.rotation.x = Math.sin(time * 0.6) * 0.5;
      this.emberRing2.rotation.y = -time * 1.1;
      const pulse = 1 + Math.sin(time * 3.5) * 0.06;
      this.emberGroup.scale.setScalar(pulse);
    }

    // 3. Swimming 3D Axolotl figure-eight inside Aquarium Mirror
    if (this.axolotl) {
      const a = time * 0.75;
      const nx = Math.sin(a) * 0.58;
      const nz = Math.sin(a * 2) * 0.22;
      const dx = Math.cos(a) * 0.58;
      const dz = Math.cos(a * 2) * 0.44;
      this.axolotl.position.set(nx, 1.42 + Math.sin(time * 1.8) * 0.08, nz);
      this.axolotl.rotation.y = Math.atan2(-dz, dx);
      if (this.axolotlTail) {
        this.axolotlTail.rotation.y = Math.sin(time * 7.5) * 0.32;
      }
    }

    // 4. Metanoia tank harmonic glow pulse
    if (this.state.metanoiaPulse > 0) {
      this.state.metanoiaPulse = Math.max(0, this.state.metanoiaPulse - delta * 0.8);
      this.tankMat.color.setHex(this.state.metanoiaPulse > 0.35 ? 0xffc400 : 0x00c8ff);
      this.tankMat.opacity = 0.22 + this.state.metanoiaPulse * 0.2;
    }
  }
}
