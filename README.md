# The Physics of Theophany — Rigorous Edition XR Observatory (`physics-of-theophany-xr`)

[![Live Production Demo](https://img.shields.io/badge/LIVE_WEBXR_DEMO-jasonsprouse.github.io%2Fphysics--of--theophany--xr-00f0ff?style=for-the-badge&logo=github)](https://jasonsprouse.github.io/physics-of-theophany-xr/)

An interactive **WebXR Spatial Presentation Observatory** built in the architectural style of [`jasonsprouse/gfp-investor-xr`](https://github.com/jasonsprouse/gfp-investor-xr). It preserves the complete four-pillar thesis of *The Physics of Theophany*, *Theophany & Specified Complexity*, and *Cognitive Renewal* while systematically elevating its logical, scientific, mathematical, and scholarly rigor (**D+ → A-**).

## Live Production Links

- **Primary Production Entry:** https://jasonsprouse.github.io/physics-of-theophany-xr/
- **Direct Deep Links:**
  - **Holographic Pop-Up Avenue (All 6 Scapes):** https://jasonsprouse.github.io/physics-of-theophany-xr/?enter=1&view=holoscapes
  - **Omega Point 360° Full VR Scape:** https://jasonsprouse.github.io/physics-of-theophany-xr/?enter=1&scape=omega_vortex&immerse=1
  - **Cathedral & Gyroscope 360° Full VR Scape:** https://jasonsprouse.github.io/physics-of-theophany-xr/?enter=1&scape=aquarium_bayes&immerse=1
  - **Booth 03 Rigor Audit (Physics, Bio & Bayes):** https://jasonsprouse.github.io/physics-of-theophany-xr/?enter=1&view=booth:science&do=booth:science:view
  - **Sea of Glass 3D Exhibit Pavilion:** https://jasonsprouse.github.io/physics-of-theophany-xr/?enter=1&view=exhibits
  - **Docent Lux Guided Tour:** https://jasonsprouse.github.io/physics-of-theophany-xr/?enter=1&view=docent

---

## Rigor Transformation Summary

| Dimension | Original | Upgraded | Key Structural Fixes |
| :--- | :---: | :---: | :--- |
| **Logical & Argumentative Rigor** | D+ | **A-** | Explicit Epistemic Charter separating empirical mechanism, conceptual analogy, phenomenological prompt, and ethics; tests classical curved-acrylic optics on the 2005 Dallas World Aquarium photographs; removes internal thermodynamic law-suspension contradiction. |
| **Scientific & Mathematical Accuracy** | D | **A-** | Honors Bell’s No-Communication Theorem & environmental decoherence; replaces malformed algebra with clean symbolic cosmology; credits QCD binding energy alongside the Higgs field; incorporates active ovarian genetics (*WNT4*/*RSPO1*/*FOXL2*) with *SRY*; models "shine without burning out" via Prigogine’s open dissipative steady states ($\Delta S_{\text{sys}} = 0, \Delta S_{\text{env}} > 0$). |
| **Comparative Religion & Source Use** | C- | **A-** | Accurately distinguishes Classic Maya Long Count renewal (David Stuart) from Aztec Five Suns (Karl Taube); engages Guthrie & Boyer’s naturalistic cognitive science honestly; respects Hutton’s historical timeline of Wicca and Asad’s Arabic philology; drops English-only "Sun/Son" puns. |
| **Thematic Cohesion & Ethical Vision** | B | **A+** | Elevates the Aquarium-Photos → Cortázar’s *"Axolotl"* narrative arc, reframes judgment as ontological transparency, and grounds the *8 Newfound Revelations & 2 Directives* in wisdom ethics, embodied dignity, and ecological interdependence. |

---

## Observatory Architecture

### 4 Interactive 3D Presentation Booths — 29 Audited Slides (`js/boothManager.js` & `js/boothData.js`)
Every booth renders 1280×720 procedural Canvas slides with bespoke diagrams, Web Speech API narration, and **3 live switchable views** (`[B]` or console `VIEW` button): **`SLIDE`** (rigorous reconstruction), **`AUDIT`** (3-column *Original → Issue → Upgraded Steelman*), and **`SOURCES`** (audited citations & transcript), plus a **2D High-Legibility Reader (`[R]`)**:

1. **Booth 01 (`booth:foundations`) — Epistemology & Phenomenology (6 slides):** Epistemic Charter, real 2005 Dallas World Aquarium photos vs. classical Snell optics, Augustinian law-consistent miracles, *"The Light > The Word"* phenomenology, self-contained methodology, and **Retinal Phototransduction & The "Rope" of Specified Complexity Audit**.
2. **Booth 02 (`booth:comparative`) — Comparative Religion & Sacred Time (8 slides):** Guthrie/Boyer cognitive filters, *Gilgamesh* & Noah typology, Osiris/Isis & Baudrillard simulacra, Triple Goddess/Kali/*Surah 78:33* charity, Classic Maya vs. Aztec Five Suns correction, 9-stage *Harps of God*, **Deluge Economics (*Atrahasis*, Noah & Theology of Fiat / 31 U.S.C. § 5112(k))**, and **Triadic Symmetry & NASA Galactic Sonification Liturgy**.
3. **Booth 03 (`booth:science`) — Post-Classical Physics & Biology (8 slides):** Critical-realist consonance, symbolic cosmological notation & Penrose/Caldwell hypotheses, QED active vacuum, Bell’s Theorem & No-Communication limit, decoherence & judgment-as-transparency, Higgs/QCD + *WNT4/SRY* dual genetics + Prigogine open-system vitality, **Specified Complexity & Bayesian Audit (3.96×10²³ vs. Whewellian Consilience)**, and **Omega Point Audited (Teilhard de Chardin vs. Frank Tipler & 1998 Dark Energy)**.
4. **Booth 04 (`booth:praxis`) — Ethical Praxis & Metanoia (7 slides):** Seven Abrahamic anchors, *8 Newfound Revelations* (I–IV & V–VIII), *2 Directives* (Unity & Symmetry), Cortázar’s *"Axolotl"* capstone, **Cognitive Renewal (*Mind of Christ*, Lally 2010 Habit Science & Gethsemane Neurobiology)**, and **The 3D Economic Ark (Verifiable Civic Stewardship & Community Wellness)**.

### 6 Holographic Pop-Up & Full-Immersion 360° VR Scapes (`js/holoScapes.js`)
Recreating the iconic background scapes from *The Good Faith Paradigm* visual deck and NotebookLM video as **BOTH** floating 3D holographic pop-up dioramas along the Observatory Promenade **AND** one-click full-immersion 360° VR environments (`[G]` or pedestal **`POP-UP`** / **`FULL VR`** buttons; `[Esc]` returns):
1. **Prismatic Blueprint & Crystal Cavern** (`prism`)
2. **Neon Aquarium & Cathedral Gyroscope** (`aquarium_bayes`)
3. **Sacred Temple Ruins & Quantum Corridor** (`temple_omni`)
4. **Cognitive Renewal Mandala & Ark Blueprint** (`metanoia`)
5. **Edge-On Galactic Temple (*Sea of Glass*)** (`galactic_temple`)
6. **Omega Point Evolutionary Convergence** (`omega_vortex`)

### Resilient Multi-Tier WebGL + 2D Interactive Fallback
Includes automatic multi-tier WebGL context fallback and a crash-free **2D Interactive Observatory Mode** (complete with animated 2D Holographic Scapes, all 29 slides, Rigor Audits, narration, and soundscapes) if a user’s browser has hardware graphics acceleration disabled (`GL_VENDOR = Disabled`).

### Sea of Glass Interactive 3D Exhibit Pavilion (`js/exhibitPavilion.js`)
1. **Aquarium Optics Arch (`exhibit:optics`):** Curved acrylic tunnel displaying both 2005 source photographs with toggleable Snell refraction rays vs. phenomenological framing.
2. **9-String Cosmic Harp (`exhibit:harp`):** Clickable golden 3D harp playing Web Audio harmonic notes across all 9 cosmological stages.
3. **Quantum & Open-System Vitality Lab (`exhibit:quantum`):** Bell-pair spheres with No-Signaling barrier + open-system Burning Bush ember core toggling between Pop Misconception warnings and Rigorous Physics.
4. **Cortázar’s Aquarium Mirror (`exhibit:aquarium`):** Crystal glass tank with a swimming 3D bioluminescent axolotl and interactive *Metanoia* perspective shift.

### Autonomous Guide — Docent Lux (`js/docentNPC.js`) & Full WebXR (`js/xrController.js`)
- Press **`T`** for a full guided tour across all 4 booths and 4 exhibits, or **`H`** to explain the nearest station.
- Full **Meta Quest / Vision Pro / PC VR** support with a **12-Button Left-Wrist Command Deck** and **16-Button Floating 3D Command Menu (`M`)**.
- Zero-dependency **Generative Sacred Sound Synthesizer** (`js/audioManager.js`) with real-time Web Audio FFT spectrum visualization and automatic voice ducking.

---

## Running Locally

```bash
# Option 1: Node.js
node server.mjs

# Option 2: Python 3
python serve.py
```

Then open **http://localhost:8090** (or deploy directly as static files to GitHub Pages, Netlify, or Vercel).

### Deep-Link Presets
- `?view=observatory` — Grand Observatory Overview & Epistemic Charter
- `?view=booth:foundations` — Booth 01 (Epistemology & 2005 Optics)
- `?view=booth:comparative` — Booth 02 (Comparative Religion & Maya Audit)
- `?view=booth:science` — Booth 03 (Post-Classical Physics & Biology)
- `?view=booth:praxis` — Booth 04 (Ethical Praxis & Cortázar Mirror)
- `?view=exhibits` — Central Sea of Glass 3D Exhibit Pavilion
- `?view=docent` — Docent Lux Kiosk
- `?view=holoscapes` — Holographic Scape Avenue (expands all 6 pop-up dioramas)
- `?enter=1&scape=omega_vortex&immerse=1` — Step directly into 360° Full-Immersion Omega Point VR Scape
- `?enter=1&scape=aquarium_bayes&immerse=1` — Step directly into Classical Cathedral & Neon Gyroscope VR Scape
- `?enter=1&view=booth:science&do=booth:science:view` — Jump directly into Booth 03’s Rigor Audit view
- `?enter=1&fallback2d=1` — Preview Graceful 2D Interactive Observatory Mode
