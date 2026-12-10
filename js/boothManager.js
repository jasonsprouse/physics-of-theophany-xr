import * as THREE from 'three';
import { BOOTH_DEFS } from './boothData.js?v=2.3';

const pad2 = (n) => String(n).padStart(2, '0');
const hexCss = (hex) => '#' + hex.toString(16).padStart(6, '0');

const VIEW_MODES = ['slide', 'audit', 'sources'];
const VIEW_LABELS = { slide: 'SLIDE', audit: 'AUDIT', sources: 'SOURCES' };
const VIEW_TITLES = {
  slide: 'RIGOROUS ARGUMENT',
  audit: 'RIGOR AUDIT (BEFORE -> AFTER)',
  sources: 'AUDITED SOURCES & TRANSCRIPT'
};

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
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
 * Interactive 3D Presentation Booths (modeled on gfp-investor-xr BoothManager).
 * Renders crisp 1280x720 procedural presentation slides with custom diagrams,
 * live RIGOR AUDIT side-by-side comparisons, AUDITED SOURCES view,
 * tilted caption boards, 6 tactile console buttons, and Web Speech API narration.
 */
export class BoothManager {
  constructor(scene, { onNarrationChange, onOpenReader, onNotify } = {}) {
    this.scene = scene;
    this.onNarrationChange = onNarrationChange || (() => {});
    this.onOpenReader = onOpenReader || (() => {});
    this.onNotify = onNotify || (() => {});

    this.booths = [];
    this.interactableObjects = [];
    this.anyNarrating = false;
    this.imageCache = new Map();
    this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    this.voice = null;
    if (this.synth) {
      this.pickVoice();
      this.synth.addEventListener?.('voiceschanged', () => this.pickVoice());
    }

    // Preload real 2005 Dallas World Aquarium photos so Booth 01 Slide 02 displays them crisply
    this.preloadPhoto('media/aquarium_01.jpg');
    this.preloadPhoto('media/aquarium_02.jpg');

    BOOTH_DEFS.forEach((def) => this.booths.push(this.buildBooth(def)));
  }

  pickVoice() {
    if (!this.synth) return;
    const voices = this.synth.getVoices ? this.synth.getVoices() : [];
    const en = voices.filter((v) => /^en/i.test(v.lang));
    en.sort((a, b) => {
      const score = (v) => (v.localService ? 4 : 0) + (/aria|jenny|zira|samantha|google|natural/i.test(v.name) ? 3 : 0);
      return score(b) - score(a);
    });
    this.voice = en[0] || voices[0] || null;
  }

  preloadPhoto(url) {
    if (this.imageCache.has(url)) return;
    const img = new Image();
    img.onload = () => {
      this.imageCache.set(url, img);
      this.booths.forEach((b) => this.paintSlide(b));
    };
    img.src = url;
  }

  // ---------- 3D Construction ----------
  buildBooth(def) {
    const accentCss = hexCss(def.accent);
    const group = new THREE.Group();
    group.position.set(def.position[0], def.position[1], def.position[2]);
    group.rotation.y = def.rotY;
    this.scene.add(group);

    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x0c1220, metalness: 0.85, roughness: 0.3 });
    const accentMat = new THREE.MeshBasicMaterial({ color: def.accent });

    // Floor pad + glowing edge strips
    const pad = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.08, 5.2), darkMetal);
    pad.position.set(0, 0.04, 0.2);
    group.add(pad);
    [[0, 2.8, 6.2, 0.05], [0, -2.4, 6.2, 0.05], [-3.1, 0.2, 0.05, 5.2], [3.1, 0.2, 0.05, 5.2]].forEach(([x, z, w, d]) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), accentMat);
      strip.position.set(x, 0.09, z);
      group.add(strip);
    });

    // Twin pylons
    const screenW = 4.35;
    const screenH = 2.447; // 16:9
    const screenY = 3.05;
    const screenZ = -1.9;
    [-2.42, 2.42].forEach((x) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.4, 0.3), darkMetal);
      pylon.position.set(x, 2.7, screenZ - 0.1);
      group.add(pylon);
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.04, 5.3, 0.04), accentMat);
      glow.position.set(x, 2.7, screenZ + 0.08);
      group.add(glow);
    });

    // Halo behind screen
    const haloMat = new THREE.MeshBasicMaterial({
      color: def.accent, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(screenW + 0.48, screenH + 0.48), haloMat);
    halo.position.set(0, screenY, screenZ - 0.04);
    group.add(halo);

    // Header banner (auto-fit font sizes so title & tagline never clip)
    const hCanvas = document.createElement('canvas');
    hCanvas.width = 1280;
    hCanvas.height = 180;
    const hctx = hCanvas.getContext('2d');
    hctx.fillStyle = 'rgba(5, 9, 20, 0.97)';
    hctx.fillRect(0, 0, 1280, 180);
    hctx.strokeStyle = accentCss;
    hctx.lineWidth = 6;
    hctx.strokeRect(5, 5, 1270, 170);
    hctx.textAlign = 'center';
    hctx.fillStyle = '#ffffff';
    const fullTitle = `BOOTH ${def.num}  •  ${def.title}`;
    let tSz = 50;
    hctx.font = `bold ${tSz}px sans-serif`;
    while (hctx.measureText(fullTitle).width > 1200 && tSz > 24) {
      tSz -= 2;
      hctx.font = `bold ${tSz}px sans-serif`;
    }
    hctx.fillText(fullTitle, 640, 82);
    hctx.fillStyle = accentCss;
    let subSz = 28;
    hctx.font = `${subSz}px monospace`;
    while (hctx.measureText(def.tagline).width > 1200 && subSz > 16) {
      subSz -= 1;
      hctx.font = `${subSz}px monospace`;
    }
    hctx.fillText(def.tagline, 640, 138);
    const hTex = new THREE.CanvasTexture(hCanvas);
    hTex.colorSpace = THREE.SRGBColorSpace;
    const header = new THREE.Mesh(
      new THREE.PlaneGeometry(4.9, 0.68),
      new THREE.MeshBasicMaterial({ map: hTex, side: THREE.DoubleSide })
    );
    header.position.set(0, 4.82, screenZ + 0.02);
    group.add(header);

    // 1280x720 Slide Screen
    const compCanvas = document.createElement('canvas');
    compCanvas.width = 1280;
    compCanvas.height = 720;
    const screenTex = new THREE.CanvasTexture(compCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = 4;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW, screenH),
      new THREE.MeshBasicMaterial({ map: screenTex, side: THREE.DoubleSide })
    );
    screen.position.set(0, screenY, screenZ);
    screen.name = `booth_${def.id}_screen`;
    screen.userData = { action: `booth:${def.id}:read`, tooltip: `Open 2D Reader for ${def.title}` };
    group.add(screen);
    this.interactableObjects.push(screen);

    // Console Desk
    const desk = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.95, 0.78), darkMetal);
    desk.position.set(0, 0.55, 0.15);
    group.add(desk);
    const deskEdge = new THREE.Mesh(new THREE.BoxGeometry(3.94, 0.04, 0.8), accentMat);
    deskEdge.position.set(0, 1.04, 0.15);
    group.add(deskEdge);

    // Tilted Caption Board
    const captionCanvas = document.createElement('canvas');
    captionCanvas.width = 1200;
    captionCanvas.height = 310;
    const captionTex = new THREE.CanvasTexture(captionCanvas);
    captionTex.colorSpace = THREE.SRGBColorSpace;
    const caption = new THREE.Mesh(
      new THREE.PlaneGeometry(3.3, 0.85),
      new THREE.MeshBasicMaterial({ map: captionTex, side: THREE.DoubleSide })
    );
    caption.position.set(0, 1.38, -0.02);
    caption.rotation.x = -0.8;
    group.add(caption);

    const booth = {
      def,
      group,
      screenTex,
      compCanvas,
      compCtx: compCanvas.getContext('2d'),
      haloMat,
      captionCanvas,
      captionCtx: captionCanvas.getContext('2d'),
      captionTex,
      index: 0,
      viewIndex: 0,
      view: 'slide',
      narrating: false,
      autoplay: false,
      autoTimer: 0,
      data: def.slides,
      buttons: {},
      labels: {},
      worldPos: new THREE.Vector3()
    };
    group.getWorldPosition(booth.worldPos);

    // 6 Console Buttons: PREV | PLAY | NEXT | AUTO | VIEW | READ
    const buttonDefs = [
      { cmd: 'prev', label: 'PREV', color: 0x00f0ff, tip: 'Previous Slide [Z]' },
      { cmd: 'toggle', label: 'PLAY', color: 0xff007f, tip: 'Narrate / Pause Slide [X]' },
      { cmd: 'next', label: 'NEXT', color: 0x00f0ff, tip: 'Next Slide [C]' },
      { cmd: 'auto', label: 'AUTO', color: 0xffaa00, tip: 'Toggle Auto-Advance [V]' },
      { cmd: 'view', label: 'SLIDE', color: 0xb26bff, tip: 'Cycle View: SLIDE / AUDIT / SOURCES [B]' },
      { cmd: 'read', label: 'READ', color: 0x00ff88, tip: 'Open High-Legibility 2D Reader [R]' }
    ];

    const spacing = 0.60;
    const startX = -((buttonDefs.length - 1) * spacing) / 2;
    buttonDefs.forEach((b, i) => {
      const x = startX + i * spacing;
      const mat = new THREE.MeshStandardMaterial({
        color: b.color, emissive: b.color, emissiveIntensity: 0.72, roughness: 0.28
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.30), mat);
      mesh.position.set(x, 1.11, 0.30);
      mesh.name = `booth_${def.id}_${b.cmd}`;
      mesh.userData = { action: `booth:${def.id}:${b.cmd}`, tooltip: `${def.title}: ${b.tip}` };
      group.add(mesh);
      this.interactableObjects.push(mesh);
      booth.buttons[b.cmd] = mesh;

      const lc = document.createElement('canvas');
      lc.width = 256;
      lc.height = 144;
      const lTex = new THREE.CanvasTexture(lc);
      lTex.colorSpace = THREE.SRGBColorSpace;
      const lMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.48, 0.26),
        new THREE.MeshBasicMaterial({ map: lTex, transparent: true })
      );
      lMesh.rotation.x = -Math.PI / 2;
      lMesh.position.set(x, 1.163, 0.30);
      lMesh.userData = mesh.userData;
      group.add(lMesh);
      this.interactableObjects.push(lMesh);

      booth.labels[b.cmd] = { canvas: lc, tex: lTex, text: b.label };
      this.drawLabel(booth, b.cmd, b.label);
    });

    this.drawCaption(booth);
    this.paintSlide(booth);
    return booth;
  }

  drawLabel(booth, cmd, text) {
    const l = booth.labels[cmd];
    if (!l) return;
    l.text = text;
    const ctx = l.canvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 144);
    ctx.fillStyle = '#05070f';
    ctx.font = `bold ${text.length > 5 ? 44 : 56}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 74);
    l.tex.needsUpdate = true;
  }

  // ---------- Bespoke Diagram Renderer (Right visual panel in SLIDE view) ----------
  drawDiagram(ctx, slide, x, y, w, h, accent) {
    ctx.save();
    ctx.fillStyle = 'rgba(6, 12, 28, 0.96)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);

    const cx = x + w / 2;
    const cy = y + h / 2;
    const kind = slide.diagram;

    // Special: Real 2005 Dallas World Aquarium Photos on Booth 01 Slide 02!
    if (kind === 'aquarium_photos') {
      const p1 = this.imageCache.get('media/aquarium_01.jpg');
      const p2 = this.imageCache.get('media/aquarium_02.jpg');
      ctx.fillStyle = '#ffc400';
      const headText = 'DALLAS WORLD AQUARIUM (2005) — CLASSICAL OPTICS';
      let hSz = 16;
      ctx.font = `bold ${hSz}px monospace`;
      while (ctx.measureText(headText).width > w - 24 && hSz > 11) {
        hSz -= 1;
        ctx.font = `bold ${hSz}px monospace`;
      }
      ctx.textAlign = 'center';
      ctx.fillText(headText, cx, y + 28);

      const drawFramed = (img, ix, iy, iw, ih, cap) => {
        ctx.fillStyle = '#0a1326';
        ctx.fillRect(ix, iy, iw, ih);
        if (img) {
          const s = Math.min(iw / img.width, ih / img.height);
          const dw = img.width * s;
          const dh = img.height * s;
          ctx.drawImage(img, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh);
        } else {
          ctx.fillStyle = '#8aa0c8';
          ctx.font = '18px monospace';
          ctx.fillText('LOADING PHOTO...', ix + iw / 2, iy + ih / 2);
        }
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(ix, iy, iw, ih);
        ctx.fillStyle = '#c9dcfa';
        let cSz = 14;
        ctx.font = `${cSz}px monospace`;
        while (ctx.measureText(cap).width > iw - 6 && cSz > 10) {
          cSz -= 1;
          ctx.font = `${cSz}px monospace`;
        }
        ctx.fillText(cap, ix + iw / 2, iy + ih + 20);
      };

      const boxW = w - 32;
      const boxH = (h - 116) / 2;
      drawFramed(p1, x + 16, y + 42, boxW, boxH, 'Photo 1: Curved acrylic reflection & caustic');
      drawFramed(p2, x + 16, y + 72 + boxH, boxW, boxH, 'Photo 2: Total internal reflection on right arch');
      ctx.restore();
      return;
    }

    // Structured visual schematic diagrams tailored per slide
    ctx.textAlign = 'center';
    if (kind === 'epistemic_ladder') {
      const tiers = [
        { label: '4. ETHICAL PRAXIS', sub: '8 Revelations & 2 Directives (Normative)', col: '#00ff88' },
        { label: '3. PHENOMENOLOGICAL PROMPT', sub: '2005 Photos & Cortazar Mirror (Experiential)', col: '#00f0ff' },
        { label: '2. CONCEPTUAL ANALOGY', sub: 'Fields, Harps & Mythic Typology (Interpretive)', col: '#b26bff' },
        { label: '1. EMPIRICAL SCIENCE & HISTORY', sub: 'Optics, Bell Tests, WNT4/SRY, Maya (Verified)', col: '#ffc400' }
      ];
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('EPISTEMIC SEPARATION LADDER', cx, y + 36);
      tiers.forEach((t, i) => {
        const ty = y + 64 + i * 102;
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(x + 24, ty, w - 48, 84);
        ctx.strokeStyle = t.col;
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 24, ty, w - 48, 84);
        ctx.fillStyle = t.col;
        ctx.font = 'bold 20px monospace';
        ctx.fillText(t.label, cx, ty + 34);
        ctx.fillStyle = '#dce8fb';
        ctx.font = '18px sans-serif';
        ctx.fillText(t.sub, cx, ty + 64);
      });
    } else if (kind === 'bell_nosignal') {
      ctx.fillStyle = '#b26bff';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('BELL CORRELATION vs. NO-SIGNALING', cx, y + 38);
      // Two entangled spheres
      ctx.beginPath(); ctx.arc(x + 95, cy - 45, 36, 0, Math.PI * 2); ctx.fillStyle = '#00f0ff'; ctx.fill();
      ctx.beginPath(); ctx.arc(x + w - 95, cy - 45, 36, 0, Math.PI * 2); ctx.fillStyle = '#b26bff'; ctx.fill();
      ctx.strokeStyle = '#00ff88'; ctx.lineWidth = 4; ctx.setLineDash([10, 6]);
      ctx.beginPath(); ctx.moveTo(x + 135, cy - 45); ctx.lineTo(x + w - 135, cy - 45); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#050914'; ctx.font = 'bold 20px sans-serif';
      ctx.fillText('A', x + 95, cy - 38); ctx.fillText('B', x + w - 95, cy - 38);
      ctx.fillStyle = '#00ff88'; ctx.font = 'bold 17px monospace';
      ctx.fillText('Non-local Correlation: YES', cx, cy - 95);
      ctx.fillStyle = '#ff6b93'; ctx.font = 'bold 17px monospace';
      ctx.fillText('FTL Signaling / 11:11 Trigger: NO', cx, cy + 12);
      ctx.fillStyle = '#dce8fb'; ctx.font = '18px sans-serif';
      wrapText(ctx, 'No-Communication Theorem preserves causality. 11:11 is honestly reframed as a voluntary mindfulness cue.', w - 56)
        .forEach((ln, i) => ctx.fillText(ln, cx, cy + 68 + i * 28));
    } else if (kind === 'higgs_sry_prigogine') {
      ctx.fillStyle = '#00ff88';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('PRIGOGINE OPEN-SYSTEM STEADY STATE', cx, y + 38);
      // System circle
      ctx.beginPath(); ctx.arc(cx, cy - 30, 74, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 160, 0, 0.16)'; ctx.fill();
      ctx.strokeStyle = '#ffc400'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px monospace';
      ctx.fillText('dS_sys = 0', cx, cy - 36);
      ctx.fillStyle = '#ffc400'; ctx.font = '16px sans-serif';
      ctx.fillText('Sustained Order', cx, cy - 8);
      // Inflow / Outflow labels
      ctx.fillStyle = '#00f0ff'; ctx.font = 'bold 16px monospace';
      ctx.fillText('Energy In ->', x + 82, cy - 30);
      ctx.fillStyle = '#00ff88';
      ctx.fillText('-> dS_env > 0', x + w - 82, cy - 30);
      ctx.fillStyle = '#dce8fb'; ctx.font = '18px sans-serif';
      wrapText(ctx, 'Shining without burning out honors the 2nd Law via open energy flow. Plus: Active WNT4/FOXL2 + SRY dual genetics.', w - 48)
        .forEach((ln, i) => ctx.fillText(ln, cx, cy + 88 + i * 26));
    } else if (kind === 'maya_vs_aztec') {
      ctx.fillStyle = '#ffc400';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('CHRONOMETRY SOURCE CORRECTION', cx, y + 38);
      const boxes = [
        { t: 'CLASSIC MAYA (Stuart 2011)', b: '13 Baktun Long Count = calendar rollover & renewal. NOT doom; NOT galactic alignment.', col: '#00f0ff' },
        { t: 'AZTEC / NAHUA (Taube 1993)', b: 'Five Suns creation cycle belongs to Central Mexican Nahua tradition.', col: '#ffc400' },
        { t: 'BIBLICAL GREEK (Matt 28:20)', b: 'Greek aion = "age/epoch." Drops English-only "Sun/Son" homophone pun.', col: '#00ff88' }
      ];
      boxes.forEach((bx, i) => {
        const by = y + 66 + i * 130;
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(x + 20, by, w - 40, 112);
        ctx.strokeStyle = bx.col; ctx.lineWidth = 2.5;
        ctx.strokeRect(x + 20, by, w - 40, 112);
        ctx.fillStyle = bx.col; ctx.font = 'bold 18px monospace';
        ctx.fillText(bx.t, cx, by + 30);
        ctx.fillStyle = '#e0ebfc'; ctx.font = '17px sans-serif';
        wrapText(ctx, bx.b, w - 68).forEach((ln, li) => ctx.fillText(ln, cx, by + 60 + li * 24));
      });
    } else if (kind === 'cosmic_harp') {
      ctx.fillStyle = '#ffc400';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('9-STRING COSMIC HARP MNEMONIC', cx, y + 36);
      const strings = [
        '1. Hot Dense Origin', '2. Cosmic Dark Ages', '3. Pop III First Stars',
        '4. Supermassive Black Hole', '5. Spiral Galactic Arm', '6. Quasar Beacon',
        '7. Aurora Borealis', '8. Dark Matter (~85%)', '9. Graviton (Hypothetical)'
      ];
      strings.forEach((st, i) => {
        const sy = y + 62 + i * 44;
        const col = i === 8 ? '#b26bff' : (i % 2 === 0 ? '#00f0ff' : '#ffc400');
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 28, sy + 18); ctx.lineTo(x + w - 28, sy + 18); ctx.stroke();
        ctx.fillStyle = '#060c1c'; ctx.fillRect(cx - 175, sy + 2, 350, 30);
        ctx.fillStyle = col; ctx.font = 'bold 17px monospace';
        ctx.fillText(st, cx, sy + 23);
      });
    } else if (kind === 'biophysics_rope') {
      ctx.fillStyle = '#00f0ff';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('BIOPHYSICAL TRANSDUCTION CHAIN', cx, y + 36);
      const steps = [
        { t: '1. PHOTON -> SILICON (QED)', s: 'γ + Si → e⁻ + h⁺ (Digital Capture)', col: '#00f0ff' },
        { t: '2. RETINAL PHOTOTRANSDUCTION', s: 'Rhodopsin → Transducin → PDE/cGMP → Na⁺ Close', col: '#ffc400' },
        { t: '3. CORTICAL INTEGRATION (V1)', s: 'Optic Nerve Action Potentials → Pattern Perception', col: '#b26bff' },
        { t: '4. EPISTEMIC AUDIT BOUNDARY', s: 'Valid vision science ≠ proof of supernatural signal', col: '#00ff88' }
      ];
      steps.forEach((st, i) => {
        const sy = y + 60 + i * 102;
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(x + 20, sy, w - 40, 84);
        ctx.strokeStyle = st.col; ctx.lineWidth = 2.5;
        ctx.strokeRect(x + 20, sy, w - 40, 84);
        ctx.fillStyle = st.col; ctx.font = 'bold 17px monospace';
        ctx.fillText(st.t, cx, sy + 32);
        ctx.fillStyle = '#e0ebfc'; ctx.font = '16px sans-serif';
        ctx.fillText(st.s, cx, sy + 62);
      });
    } else if (kind === 'fiat_covenant') {
      ctx.fillStyle = '#ffc400';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('DELUGE ARCHETYPES & TRIPARTITE PLEDGE', cx, y + 36);
      const rows = [
        { t: 'ATRAHASIS (Tablet III)', s: '"Spurn fixed property, save life"', col: '#00f0ff' },
        { t: 'GILGAMESH (Tablet XI)', s: 'Preserve silver, gold & skilled craftsmen', col: '#ffc400' },
        { t: 'GENESIS (Noah)', s: 'Covenantal preservation of living kinds', col: '#00ff88' },
        { t: 'FIAT AUDIT (31 U.S.C. §5112k)', s: 'Backed by civic trust & real capacity — not magic', col: '#b26bff' }
      ];
      rows.forEach((rw, i) => {
        const sy = y + 60 + i * 96;
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(x + 20, sy, w - 40, 80);
        ctx.strokeStyle = rw.col; ctx.lineWidth = 2;
        ctx.strokeRect(x + 20, sy, w - 40, 80);
        ctx.fillStyle = rw.col; ctx.font = 'bold 17px monospace';
        ctx.fillText(rw.t, cx, sy + 30);
        ctx.fillStyle = '#e0ebfc'; ctx.font = '16px sans-serif';
        ctx.fillText(rw.s, cx, sy + 58);
      });
      ctx.fillStyle = '#ffc400'; ctx.font = 'bold 16px monospace';
      ctx.fillText('LIVES  •  FORTUNES  •  SACRED HONOR', cx, y + h - 22);
    } else if (kind === 'galactic_liturgy') {
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('GALACTIC PLANE & NASA SONIFICATION', cx, y + 36);
      // Stylized edge-on Milky Way ellipse
      const gr = ctx.createRadialGradient(cx, cy - 55, 8, cx, cy - 55, 175);
      gr.addColorStop(0, '#fff3c4');
      gr.addColorStop(0.32, 'rgba(255, 176, 64, 0.72)');
      gr.addColorStop(1, 'rgba(56, 189, 248, 0.05)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 55, 185, 36, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy - 55, 108, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px monospace';
      ctx.fillText('Sgr A* Core ("Fire") + Silicate Plane ("Glass")', cx, cy + 72);
      ctx.fillStyle = '#dce8fb'; ctx.font = '17px sans-serif';
      wrapText(ctx, 'NASA Chandra/JWST sonifications translate real EM data into audible wonder — artistic liturgy, not vacuum acoustics or EEG-gravity coupling.', w - 52)
        .forEach((ln, i) => ctx.fillText(ln, cx, cy + 108 + i * 26));
    } else if (kind === 'bayes_audit') {
      ctx.fillStyle = '#ff2a9d';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('STATISTICAL & BAYESIAN AUDIT', cx, y + 36);
      // Compare Claimed Math vs Rigorous Consilience
      ctx.fillStyle = 'rgba(255, 82, 119, 0.12)';
      ctx.fillRect(x + 20, y + 58, w - 40, 176);
      ctx.strokeStyle = '#ff5277'; ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 20, y + 58, w - 40, 176);
      ctx.fillStyle = '#ff6b93'; ctx.font = 'bold 17px monospace';
      ctx.fillText('CLAIMED: P = 2.5×10⁻²⁴ | BF = 3.96×10²³', cx, y + 88);
      ctx.fillStyle = '#f2d9e4'; ctx.font = '16px sans-serif';
      wrapText(ctx, 'Fails statistical independence, uses ad-hoc guesses, suffers Look-Elsewhere post-hoc selection, & assumes P(Data|Design)=0.99 circularly.', w - 64)
        .forEach((ln, i) => ctx.fillText(ln, cx, y + 118 + i * 25));

      ctx.fillStyle = 'rgba(0, 255, 136, 0.12)';
      ctx.fillRect(x + 20, y + 252, w - 40, 186);
      ctx.strokeStyle = '#00ff88'; ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 20, y + 252, w - 40, 186);
      ctx.fillStyle = '#00ff88'; ctx.font = 'bold 17px monospace';
      ctx.fillText('UPGRADED: WHEWELLIAN CONSILIENCE', cx, y + 284);
      ctx.fillStyle = '#dcfce7'; ctx.font = '16px sans-serif';
      wrapText(ctx, 'Cumulative-case abduction (Whewell, Peirce, Swinburne): multi-domain synthesis earns qualitative explanatory coherence without fragile pseudo-statistics.', w - 64)
        .forEach((ln, i) => ctx.fillText(ln, cx, y + 314 + i * 25));
    } else if (kind === 'omega_audit') {
      ctx.fillStyle = '#00ff88';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('TEILHARD vs. TIPLER OMEGA AUDIT', cx, y + 36);
      const stages = [
        { n: 'GEOSPHERE', c: '#ff8833', r: 108 },
        { n: 'BIOSPHERE', c: '#00ff88', r: 80 },
        { n: 'NOOSPHERE', c: '#00f0ff', r: 54 },
        { n: 'OMEGA', c: '#ffd75e', r: 28 }
      ];
      stages.forEach((st) => {
        ctx.strokeStyle = st.c; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy - 52, st.r, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.fillStyle = '#ffd75e'; ctx.font = 'bold 16px monospace';
      ctx.fillText('GEOSPHERE → BIOSPHERE → NOOSPHERE → Ω', cx, cy + 82);
      ctx.fillStyle = '#dce8fb'; ctx.font = '17px sans-serif';
      wrapText(ctx, 'Teilhard (1955) survives as ethical teleology. Tipler’s (1994) Big Crunch model is disfavored by 1998 accelerating dark-energy cosmology.', w - 52)
        .forEach((ln, i) => ctx.fillText(ln, cx, cy + 114 + i * 25));
    } else if (kind === 'metanoia_neuro') {
      ctx.fillStyle = '#ffc400';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('EVIDENCE-BASED METANOIA CYCLE', cx, y + 36);
      const nodes = ['1. Gather', '2. Reflect', '3. Write', '4. Recheck', '5. Reach'];
      const cols = ['#ffc400', '#00f0ff', '#00ff88', '#b26bff', '#ff8844'];
      ctx.strokeStyle = 'rgba(255, 196, 0, 0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy - 54, 86, 0, Math.PI * 2); ctx.stroke();
      nodes.forEach((n, i) => {
        const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
        const nx = cx + Math.cos(a) * 86;
        const ny = cy - 54 + Math.sin(a) * 86;
        ctx.fillStyle = '#060c1c';
        ctx.beginPath(); ctx.arc(nx, ny, 28, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = cols[i]; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px monospace';
        ctx.fillText(n, nx, ny + 4);
      });
      ctx.fillStyle = '#00ff88'; ctx.font = 'bold 16px monospace';
      ctx.fillText('Lally (2010): ~66d median (18–254d)', cx, cy + 72);
      ctx.fillStyle = '#dce8fb'; ctx.font = '16px sans-serif';
      wrapText(ctx, 'Interpersonal neurobiology & Gethsemane honesty complement clinical care — dropping unverified drug-free cure claims.', w - 48)
        .forEach((ln, i) => ctx.fillText(ln, cx, cy + 104 + i * 25));
    } else if (kind === 'economic_ark') {
      ctx.fillStyle = '#00ff88';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('THE 3D ECONOMIC ARK (AUDITED)', cx, y + 36);
      const pillars = [
        { t: '1. VERIFIABLE STEWARDSHIP', s: 'User-owned cryptographic records without token hype', col: '#00f0ff' },
        { t: '2. CLEAN REGIONAL PILOT', s: 'E-bike micro-mobility & clean-energy PPP corridors', col: '#ffc400' },
        { t: '3. CARE SANCTUARIES', s: 'Evidence-based relational community health hubs', col: '#00ff88' }
      ];
      pillars.forEach((p, i) => {
        const py = y + 68 + i * 126;
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(x + 22, py, w - 44, 108);
        ctx.strokeStyle = p.col; ctx.lineWidth = 2.5;
        ctx.strokeRect(x + 22, py, w - 44, 108);
        ctx.fillStyle = p.col; ctx.font = 'bold 18px monospace';
        ctx.fillText(p.t, cx, py + 36);
        ctx.fillStyle = '#e0ebfc'; ctx.font = '17px sans-serif';
        wrapText(ctx, p.s, w - 72).forEach((ln, li) => ctx.fillText(ln, cx, py + 68 + li * 24));
      });
    } else {
      // Rich geometric emblem + epistemic summary card tailored to slide accent
      ctx.save();
      ctx.translate(cx, cy - 58);
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.arc(0, 0, r * 28, 0, Math.PI * 2);
        ctx.strokeStyle = r % 2 === 0 ? accent : 'rgba(255,255,255,0.28)';
        ctx.lineWidth = r === 2 ? 3 : 1.5;
        ctx.stroke();
      }
      // Subtle geometric prism / diamond inside
      ctx.beginPath();
      ctx.moveTo(0, -68); ctx.lineTo(68, 0); ctx.lineTo(0, 68); ctx.lineTo(-68, 0); ctx.closePath();
      ctx.strokeStyle = '#ffc400';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.fillStyle = accent;
      ctx.font = 'bold 18px monospace';
      ctx.fillText(`EPISTEMIC STATUS: ${slide.epistemic}`, cx, cy + 88);

      ctx.fillStyle = 'rgba(0, 255, 136, 0.12)';
      ctx.fillRect(x + 24, cy + 108, w - 48, 128);
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 24, cy + 108, w - 48, 128);

      ctx.fillStyle = '#00ff88';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('RIGOR UPGRADE HIGHLIGHT', cx, cy + 134);

      ctx.fillStyle = '#e6f0ff';
      ctx.font = '17px sans-serif';
      wrapText(ctx, slide.audit.fixed, w - 72).slice(0, 3).forEach((ln, i) => {
        ctx.fillText(ln, cx, cy + 162 + i * 24);
      });
    }

    ctx.restore();
  }

  // ---------- Main 1280x720 Slide Composer ----------
  paintSlide(booth) {
    const ctx = booth.compCtx;
    const W = 1280;
    const H = 720;
    const accent = hexCss(booth.def.accent);
    const s = booth.data[booth.index];
    if (!s) return;

    // Dark obsidian gradient background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#050915');
    bg.addColorStop(1, '#0a1226');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Outer neon border
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.strokeRect(8, 8, W - 16, H - 16);

    // Top metadata header bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(14, 14, W - 28, 86);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = accent;
    ctx.font = 'bold 21px monospace';
    ctx.fillText(`BOOTH ${booth.def.num}  •  SLIDE ${pad2(booth.index + 1)} / ${pad2(booth.data.length)}  •  ${VIEW_TITLES[booth.view]}`, 34, 44);

    // Epistemic Badge top-right
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffc400';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`[ ${s.epistemic} ]`, W - 34, 44);

    // Slide Title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    let tSize = 36;
    ctx.font = `bold ${tSize}px sans-serif`;
    while (ctx.measureText(s.title).width > W - 68 && tSize > 24) {
      tSize -= 2;
      ctx.font = `bold ${tSize}px sans-serif`;
    }
    ctx.fillText(s.title, 34, 86);

    // Body area: y = 116 to H - 24
    if (booth.view === 'slide') {
      // Left Column: Rigorous Thesis & Points (740px)
      const lx = 28;
      const lw = 735;

      // Thesis Box
      ctx.fillStyle = 'rgba(0, 240, 255, 0.09)';
      ctx.fillRect(lx, 116, lw, 112);
      ctx.fillStyle = accent;
      ctx.fillRect(lx, 116, 6, 112);

      ctx.fillStyle = '#ffffff';
      let thSz = 22;
      ctx.font = `bold ${thSz}px sans-serif`;
      let tLines = wrapText(ctx, s.thesis, lw - 34);
      while (tLines.length > 3 && thSz > 16) {
        thSz -= 1;
        ctx.font = `bold ${thSz}px sans-serif`;
        tLines = wrapText(ctx, s.thesis, lw - 34);
      }
      const lineStep = thSz + 8;
      const startTy = 116 + Math.max(26, (112 - tLines.length * lineStep) / 2 + thSz * 0.8);
      tLines.slice(0, 4).forEach((ln, i) => ctx.fillText(ln, lx + 20, startTy + i * lineStep));

      // Key Points
      let py = 258;
      s.points.forEach((pt) => {
        ctx.fillStyle = accent;
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('\u25B8', lx + 6, py);
        ctx.fillStyle = '#dce8fb';
        ctx.font = '21px sans-serif';
        const pLines = wrapText(ctx, pt, lw - 38);
        pLines.forEach((ln) => {
          if (py < H - 30) {
            ctx.fillText(ln, lx + 34, py);
            py += 29;
          }
        });
        py += 16;
      });

      // Right Column: Custom Visual Diagram or Real 2005 Photos
      this.drawDiagram(ctx, s, 782, 116, W - 806, H - 140, accent);
    } else if (booth.view === 'audit') {
      // 3-Column RIGOR AUDIT: Original Framing | Issue Identified | Upgraded Steelman
      const cols = [
        { head: '1. ORIGINAL PAPER FRAMING', body: s.audit.orig, color: '#ffaa00', bg: 'rgba(255,170,0,0.08)' },
        { head: '2. RIGOR ISSUE IDENTIFIED', body: s.audit.issue, color: '#ff5277', bg: 'rgba(255,82,119,0.08)' },
        { head: '3. UPGRADED STEELMAN', body: s.audit.fixed, color: '#00ff88', bg: 'rgba(0,255,136,0.09)' }
      ];
      const cw = 392;
      const gap = 24;
      const startX = 28;
      cols.forEach((c, idx) => {
        const cx = startX + idx * (cw + gap);
        ctx.fillStyle = c.bg;
        ctx.fillRect(cx, 122, cw, H - 154);
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(cx, 122, cw, H - 154);

        ctx.fillStyle = c.color;
        ctx.font = 'bold 21px monospace';
        ctx.fillText(c.head, cx + 18, 162);

        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + 18, 180);
        ctx.lineTo(cx + cw - 18, 180);
        ctx.stroke();

        ctx.fillStyle = '#eaf2ff';
        ctx.font = '24px sans-serif';
        const lines = wrapText(ctx, c.body, cw - 36);
        lines.forEach((ln, li) => {
          ctx.fillText(ln, cx + 18, 222 + li * 34);
        });
      });
    } else {
      // SOURCES & TRANSCRIPT VIEW
      // Left: Audited Sources
      ctx.fillStyle = 'rgba(178, 107, 255, 0.08)';
      ctx.fillRect(28, 120, 600, H - 150);
      ctx.strokeStyle = '#b26bff';
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 120, 600, H - 150);

      ctx.fillStyle = '#b26bff';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('AUDITED SCHOLARLY SOURCES', 48, 158);

      let sy = 204;
      s.sources.forEach((src, i) => {
        ctx.fillStyle = '#ffffff';
        ctx.font = '21px sans-serif';
        const lines = wrapText(ctx, `[${i + 1}] ${src}`, 558);
        lines.forEach((ln) => {
          ctx.fillText(ln, 48, sy);
          sy += 30;
        });
        sy += 18;
      });

      // Right: Narration Transcript
      ctx.fillStyle = 'rgba(0, 240, 255, 0.07)';
      ctx.fillRect(652, 120, 600, H - 150);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(652, 120, 600, H - 150);

      ctx.fillStyle = accent;
      ctx.font = 'bold 22px monospace';
      ctx.fillText('SPOKEN NARRATION TRANSCRIPT', 672, 158);

      ctx.fillStyle = '#dce8fb';
      ctx.font = 'italic 23px sans-serif';
      const nLines = wrapText(ctx, s.narration, 558);
      nLines.forEach((ln, li) => {
        ctx.fillText(ln, 672, 206 + li * 33);
      });
    }

    booth.screenTex.needsUpdate = true;
  }

  // ---------- Caption Board ----------
  drawCaption(booth) {
    const ctx = booth.captionCtx;
    const w = booth.captionCanvas.width;
    const h = booth.captionCanvas.height;
    const accent = hexCss(booth.def.accent);
    const slide = booth.data[booth.index];

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#050914';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = accent;
    ctx.font = 'bold 32px monospace';
    ctx.fillText(`SLIDE ${pad2(booth.index + 1)} / ${pad2(booth.data.length)}  [${VIEW_LABELS[booth.view]}]`, 34, 54);

    ctx.textAlign = 'right';
    const status = booth.narrating
      ? '\u25B6 NARRATING'
      : (booth.autoplay ? '\u25B6 AUTO-SHOW ON' : '\u275A\u275A READY — PRESS PLAY OR VIEW');
    ctx.fillStyle = (booth.narrating || booth.autoplay) ? '#00ff88' : '#ffc400';
    ctx.fillText(status, w - 34, 54);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px sans-serif';
    const lines = wrapText(ctx, slide.title, w - 68).slice(0, 2);
    lines.forEach((ln, i) => ctx.fillText(ln, 34, 120 + i * 54));

    const nextViewPrompt = booth.view === 'slide'
      ? '[B] RIGOR AUDIT'
      : (booth.view === 'audit' ? '[B] AUDITED SOURCES' : '[B] RIGOROUS SLIDE');
    const metaLine = `EPISTEMIC: ${slide.epistemic}  •  ${nextViewPrompt}  •  [R] 2D READER`;
    ctx.fillStyle = '#90a7cc';
    let mSz = 23;
    ctx.font = `${mSz}px monospace`;
    while (ctx.measureText(metaLine).width > w - 68 && mSz > 15) {
      mSz -= 1;
      ctx.font = `${mSz}px monospace`;
    }
    ctx.fillText(metaLine, 34, 248);

    const pct = (booth.index + 1) / booth.data.length;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(34, 276, w - 68, 12);
    ctx.fillStyle = accent;
    ctx.fillRect(34, 276, (w - 68) * pct, 12);

    booth.captionTex.needsUpdate = true;
  }

  // ---------- Narration (Web Speech API) ----------
  startNarration(booth) {
    this.booths.forEach((b) => { if (b !== booth && b.narrating) this.stopNarration(b); });
    const slide = booth.data[booth.index];
    if (!slide) return;

    booth.narrating = true;
    this.drawLabel(booth, 'toggle', 'PAUSE');
    this.drawCaption(booth);
    this.refreshNarrationState();

    if (this.synth) {
      try {
        this.synth.cancel();
        const u = new SpeechSynthesisUtterance(slide.narration);
        if (this.voice) u.voice = this.voice;
        u.rate = 0.98;
        u.onend = () => {
          if (!booth.narrating) return;
          if (booth.autoplay && booth.index < booth.data.length - 1) {
            this.showSlide(booth, booth.index + 1);
            this.startNarration(booth);
          } else {
            this.stopNarration(booth);
          }
        };
        u.onerror = () => this.stopNarration(booth);
        this.synth.speak(u);
      } catch (e) {
        this.stopNarration(booth);
      }
    } else {
      this.onNotify('Voice synthesis unavailable — displaying narration in SOURCES / Reader [R]');
      booth.narrating = false;
      this.drawLabel(booth, 'toggle', 'PLAY');
      this.drawCaption(booth);
      this.refreshNarrationState();
    }
  }

  stopNarration(booth) {
    if (this.synth && booth.narrating) {
      try { this.synth.cancel(); } catch (e) {}
    }
    booth.narrating = false;
    this.drawLabel(booth, 'toggle', 'PLAY');
    this.drawCaption(booth);
    this.refreshNarrationState();
  }

  stopAllNarration() {
    this.booths.forEach((b) => { if (b.narrating) this.stopNarration(b); });
  }

  refreshNarrationState() {
    const any = this.booths.some((b) => b.narrating);
    if (any !== this.anyNarrating) {
      this.anyNarrating = any;
      this.onNarrationChange(any);
    }
  }

  // ---------- Slide & View Commands ----------
  showSlide(booth, idx) {
    const count = booth.data.length;
    booth.index = ((idx % count) + count) % count;
    booth.autoTimer = 0;
    this.drawCaption(booth);
    this.paintSlide(booth);
  }

  setView(booth, mode) {
    const idx = VIEW_MODES.indexOf(mode);
    if (idx === -1) return;
    booth.viewIndex = idx;
    booth.view = mode;
    this.drawLabel(booth, 'view', VIEW_LABELS[mode]);
    this.drawCaption(booth);
    this.paintSlide(booth);
  }

  getBooth(id) {
    return this.booths.find((b) => b.def.id === id) || null;
  }

  getNearbyBooth(playerPos, maxDist = 8.5) {
    let best = null;
    let bestD = maxDist;
    this.booths.forEach((b) => {
      const d = Math.hypot(playerPos.x - b.worldPos.x, playerPos.z - b.worldPos.z);
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    });
    return best;
  }

  runCommand(action) {
    if (!action || !action.startsWith('booth:')) return false;
    const [, id, cmd] = action.split(':');
    const booth = this.getBooth(id);
    if (!booth) return false;

    if (cmd === 'prev') {
      const was = booth.narrating;
      this.stopNarration(booth);
      this.showSlide(booth, booth.index - 1);
      if (was) this.startNarration(booth);
      this.onNotify(`${booth.def.title} — Slide ${booth.index + 1} / ${booth.data.length}`);
    } else if (cmd === 'next') {
      const was = booth.narrating;
      this.stopNarration(booth);
      this.showSlide(booth, booth.index + 1);
      if (was) this.startNarration(booth);
      this.onNotify(`${booth.def.title} — Slide ${booth.index + 1} / ${booth.data.length}`);
    } else if (cmd === 'toggle') {
      if (booth.narrating) {
        this.stopNarration(booth);
        this.onNotify(`Paused narration at ${booth.def.title}`);
      } else {
        this.startNarration(booth);
        this.onNotify(`Narrating ${booth.def.title} — Slide ${booth.index + 1}`);
      }
    } else if (cmd === 'auto') {
      booth.autoplay = !booth.autoplay;
      booth.autoTimer = 0;
      this.drawCaption(booth);
      this.onNotify(`${booth.def.title}: Auto-advance ${booth.autoplay ? 'ON' : 'OFF'}`);
    } else if (cmd === 'view') {
      const nextMode = VIEW_MODES[(booth.viewIndex + 1) % VIEW_MODES.length];
      this.setView(booth, nextMode);
      this.onNotify(`${booth.def.title} View -> ${VIEW_TITLES[nextMode]}`);
    } else if (cmd === 'read') {
      this.onOpenReader(booth);
    }
    return true;
  }

  commandNearest(cmd, playerPos) {
    const b = this.getNearbyBooth(playerPos, 14) || this.booths[0];
    if (b) this.runCommand(`booth:${b.def.id}:${cmd}`);
  }

  refreshAllScreens() {
    this.booths.forEach((b) => {
      this.paintSlide(b);
      this.drawCaption(b);
    });
  }

  update(delta, time, audioManager) {
    const bass = audioManager ? audioManager.getBassEnergy() : 0.2;
    this.booths.forEach((b) => {
      b.haloMat.opacity = 0.25 + bass * 0.4;
      if (b.autoplay && !b.narrating) {
        b.autoTimer += delta;
        if (b.autoTimer >= 9.0) {
          this.showSlide(b, b.index + 1);
        }
      }
    });
  }
}
