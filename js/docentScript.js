// Spoken guided tour script for Docent Lux in the Theophany XR Observatory.

export const GREETING = [
  'Welcome to the Physics of Theophany Rigorous Edition Observatory. I am Docent Lux.',
  'Press T for a full guided tour across all four booths and 3D exhibits, or walk up to any station and press H for an explanation.'
];

export const NOTHING_NEARBY = [
  'Walk near any presentation booth or 3D exhibit and press H, or press T to begin the complete guided tour.'
];

export const STOPS = {
  welcome: {
    at: 'welcome',
    steps: [
      {
        say: [
          'Welcome to the Rigorous Edition of The Physics of Theophany.',
          'Our mission is simple: keep every core intuition from your papers, visual deck, and Cognitive Renewal study while elevating logical, scientific, and scholarly rigor from a D plus to an A minus.',
          'Follow me as I demonstrate the four booths, the six Holographic Pop-Up and Full-Immersion VR Scapes, and the Sea of Glass 3D exhibits.'
        ]
      }
    ]
  },

  'booth:foundations': {
    at: 'booth:foundations',
    steps: [
      {
        say: [
          'Booth One covers Epistemology and Phenomenology—the Logic upgrade from D plus to A minus.',
          'We begin by testing classical curved-acrylic optics on the 2005 aquarium photos, keeping them honestly as a phenomenological prompt rather than a quantum anomaly.',
          'Watch as I switch the console to Rigor Audit view to compare the original framing against the upgraded steelman.'
        ]
      },
      { act: 'booth:foundations:view' },
      { wait: 3.5 },
      { act: 'booth:foundations:view' },
      { act: 'booth:foundations:view' },
      {
        say: [
          'At any booth, press B to cycle Slide, Rigor Audit, and Audited Sources—or press R for the 2D high-legibility reader.'
        ]
      }
    ]
  },

  'booth:comparative': {
    at: 'booth:comparative',
    steps: [
      {
        say: [
          'Booth Two audits Comparative Religion and Sacred Time—lifting source rigor from C minus to A minus.',
          'Here we engage cognitive scientists Boyer and Guthrie honestly, distinguish Classic Maya Baktun renewal from Aztec Five Suns following David Stuart, and keep the charitable Good-Faith posture across traditions.'
        ]
      },
      { act: 'booth:comparative:view' },
      { wait: 3.0 },
      { act: 'booth:comparative:view' },
      { act: 'booth:comparative:view' }
    ]
  },

  'booth:science': {
    at: 'booth:science',
    steps: [
      {
        say: [
          'Booth Three upgrades Post-Classical Physics and Biology from a D to an A minus.',
          'We honor Bell’s No-Communication Theorem, quantum decoherence, active WNT4 and SRY dual developmental genetics, and Prigogine’s open-system thermodynamics—so shining without burning out never violates the Second Law.'
        ]
      },
      { act: 'booth:science:view' },
      { wait: 3.2 },
      { act: 'booth:science:view' },
      { act: 'booth:science:view' }
    ]
  },

  'booth:praxis': {
    at: 'booth:praxis',
    steps: [
      {
        say: [
          'Booth Four presents Ethical Praxis and Metanoia—elevating Thematic Cohesion from a B to an A plus.',
          'The eight Newfound Revelations and two Directives anchor wisdom, bodily dignity, ecological stewardship, and unity, closing the circle with Julio Cortazar’s Aquarium Mirror.'
        ]
      },
      { act: 'booth:praxis:next' },
      { wait: 2.2 },
      { act: 'booth:praxis:prev' }
    ]
  },

  'holo:gallery': {
    at: 'holo:omega_vortex',
    steps: [
      {
        say: [
          'Along this central avenue stand six Holographic Pop-Up Pedestals recreating the iconic background scapes from your Good Faith Paradigm video and slide deck.',
          'Watch as I activate all six volumetric holograms—from the Prismatic Crystal Cavern and Bayesian Cathedral to the Edge-On Galactic Temple and Teilhard’s Omega Point Vortex.',
          'Click Full VR on any pedestal, or press G at any time, to step directly inside a full 360-degree VR immersion!'
        ]
      },
      { act: 'holo:all_on' },
      { wait: 3.0 }
    ]
  },

  'exhibit:optics': {
    at: 'exhibit:optics',
    steps: [
      {
        say: [
          'Here in the Sea of Glass Pavilion is Exhibit One: the Aquarium Tunnel Optics Arch, mounting the actual 2005 Dallas World Aquarium photographs.',
          'Watch as I toggle between Classical Snell Refraction rays and the Phenomenological Prompt perspective.'
        ]
      },
      { act: 'exhibit:optics:toggle' },
      { wait: 2.5 },
      { act: 'exhibit:optics:toggle' }
    ]
  },

  'exhibit:harp': {
    at: 'exhibit:harp',
    steps: [
      {
        say: [
          'Exhibit Two is the Nine-String Cosmic Harp, mapping nine stages of cosmic history from Time Zero and Dark Matter to the still-hypothetical graviton.',
          'Listen as I pluck the next cosmic string.'
        ]
      },
      { act: 'exhibit:harp:next' },
      { wait: 2.0 },
      { act: 'exhibit:harp:next' },
      { wait: 1.5 }
    ]
  },

  'exhibit:quantum': {
    at: 'exhibit:quantum',
    steps: [
      {
        say: [
          'Exhibit Three models Bell entanglement with a No-Signaling barrier above, and an open-system Burning Bush steady-state core below.',
          'Watch as I toggle between the corrected Pop-Physics warning and the Rigorous Physics state.'
        ]
      },
      { act: 'exhibit:quantum:toggle' },
      { wait: 2.5 },
      { act: 'exhibit:quantum:toggle' }
    ]
  },

  'exhibit:aquarium': {
    at: 'exhibit:aquarium',
    steps: [
      {
        say: [
          'Finally, Exhibit Four is Cortazar’s Aquarium Mirror with a glowing axolotl inside.',
          'Watch as I trigger the Metanoia perspective shift—completing the arc from the 2005 photographs to participatory unity.'
        ]
      },
      { act: 'exhibit:aquarium:metanoia' },
      { wait: 2.8 },
      {
        say: [
          'That completes our guided tour. Explore any booth or exhibit at your own pace, or press R to read any slide and Rigor Audit in full detail.'
        ]
      }
    ]
  }
};

export const TOUR_ORDER = [
  'welcome',
  'booth:foundations',
  'booth:comparative',
  'booth:science',
  'booth:praxis',
  'holo:gallery',
  'exhibit:optics',
  'exhibit:harp',
  'exhibit:quantum',
  'exhibit:aquarium'
];

export const EXHIBIT_ORDER = [
  'exhibit:optics',
  'exhibit:harp',
  'exhibit:quantum',
  'exhibit:aquarium'
];
