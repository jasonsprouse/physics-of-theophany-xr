// Generative Sacred Sound Synthesizer & Web Audio Analyzer (zero external audio dependencies)
export const SOUNDSCAPES = [
  {
    id: 'sea-of-glass',
    title: 'Sea of Glass (Harmonic Drone)',
    type: 'D Lydian Ambient Pad',
    freqs: [146.83, 220.0, 293.66, 369.99, 440.0],
    wave: 'sine',
    lfoRate: 0.14
  },
  {
    id: 'cosmic-harp',
    title: 'The Nine-String Cosmic Harp',
    type: 'C Pentatonic Celestial',
    freqs: [130.81, 196.0, 261.63, 329.63, 392.0],
    wave: 'triangle',
    lfoRate: 0.22
  },
  {
    id: 'prismatic-light',
    title: 'Prismatic Harmonics (Lux)',
    type: 'A Major Shimmer',
    freqs: [110.0, 164.81, 220.0, 277.18, 329.63],
    wave: 'sine',
    lfoRate: 0.18
  },
  {
    id: 'aquarium-mirror',
    title: 'Aquarium Mirror (Metanoia)',
    type: 'F# Minor Contemplative',
    freqs: [185.0, 220.0, 277.18, 369.99, 440.0],
    wave: 'sine',
    lfoRate: 0.11
  }
];

const HARP_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

export class AudioManager {
  constructor(onTrackChange) {
    this.onTrackChange = onTrackChange || (() => {});
    this.playlist = SOUNDSCAPES;
    this.currentIndex = 0;
    this.isPlaying = false;
    this.volume = 55;
    this.ducked = false;

    this.audioCtx = null;
    this.analyser = null;
    this.masterGain = null;
    this.musicGain = null;
    this.activeNodes = [];
    this.frequencyData = new Uint8Array(64);
    this.syntheticTime = 0;
  }

  ensureContext() {
    if (this.audioCtx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.audioCtx = new AC();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = 0.85;

      this.musicGain = this.audioCtx.createGain();
      this.musicGain.gain.value = (this.volume / 100) * 0.22;

      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;
      this.frequencyData = new Uint8Array(this.analyser.frequencyBinCount);

      this.musicGain.connect(this.analyser);
      this.analyser.connect(this.masterGain);
      this.masterGain.connect(this.audioCtx.destination);
      return true;
    } catch (e) {
      return false;
    }
  }

  resumeAudioContext() {
    if (!this.ensureContext()) return;
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
  }

  getCurrentTrack() {
    return this.playlist[this.currentIndex] || this.playlist[0];
  }

  stopOscillators() {
    this.activeNodes.forEach((n) => {
      try {
        if (n.stop) n.stop();
        if (n.disconnect) n.disconnect();
      } catch (e) {}
    });
    this.activeNodes = [];
  }

  startSoundscape() {
    if (!this.ensureContext()) return;
    this.resumeAudioContext();
    this.stopOscillators();

    const track = this.getCurrentTrack();
    const now = this.audioCtx.currentTime;

    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);
    filter.Q.setValueAtTime(1.2, now);
    filter.connect(this.musicGain);
    this.activeNodes.push(filter);

    const lfo = this.audioCtx.createOscillator();
    const lfoGain = this.audioCtx.createGain();
    lfo.frequency.setValueAtTime(track.lfoRate, now);
    lfoGain.gain.setValueAtTime(280, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);
    this.activeNodes.push(lfo, lfoGain);

    track.freqs.forEach((freq, i) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = i === 0 ? 'sine' : track.wave;
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((i - 2) * 3.5, now);

      const level = 0.24 / (1 + i * 0.55);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(level, now + 1.4);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      this.activeNodes.push(osc, gain);
    });

    this.isPlaying = true;
    this.applyVolume();
    this.onTrackChange(track, true);
  }

  togglePlay() {
    if (this.isPlaying) {
      this.stopOscillators();
      this.isPlaying = false;
      this.onTrackChange(this.getCurrentTrack(), false);
    } else {
      this.startSoundscape();
    }
  }

  selectTrack(index) {
    const len = this.playlist.length;
    this.currentIndex = ((index % len) + len) % len;
    if (this.isPlaying) {
      this.startSoundscape();
    } else {
      this.startSoundscape();
    }
  }

  nextTrack() {
    this.selectTrack(this.currentIndex + 1);
  }

  prevTrack() {
    this.selectTrack(this.currentIndex - 1);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(100, Number(val) || 0));
    this.applyVolume();
  }

  setDucked(duck) {
    this.ducked = Boolean(duck);
    this.applyVolume();
  }

  applyVolume() {
    if (!this.audioCtx || !this.musicGain) return;
    const base = (this.volume / 100) * 0.22;
    const target = this.ducked ? base * 0.2 : base;
    this.musicGain.gain.setTargetAtTime(Math.max(0.0001, target), this.audioCtx.currentTime, 0.18);
  }

  pluckHarpString(stringIndex) {
    if (!this.ensureContext()) return;
    this.resumeAudioContext();
    const now = this.audioCtx.currentTime;
    const freq = HARP_NOTES[stringIndex % HARP_NOTES.length];
    const osc = this.audioCtx.createOscillator();
    const overtone = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.8);

    osc.connect(gain);
    overtone.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 1.9);
    overtone.stop(now + 1.9);
  }

  playChime(freq = 528) {
    if (!this.ensureContext()) return;
    this.resumeAudioContext();
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.35);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  updateAudioData(delta = 0.016) {
    this.syntheticTime += delta;
    if (this.analyser && this.isPlaying) {
      this.analyser.getByteFrequencyData(this.frequencyData);
    } else {
      // Gentle ambient harmonic breathing curve when muted so visuals stay alive
      for (let i = 0; i < this.frequencyData.length; i++) {
        const wave = 0.5 + 0.5 * Math.sin(this.syntheticTime * 1.4 + i * 0.25);
        this.frequencyData[i] = Math.round(35 + wave * 68 * Math.exp(-i / 28));
      }
    }
  }

  getBassEnergy() {
    let sum = 0;
    for (let i = 0; i < 8; i++) sum += this.frequencyData[i] || 0;
    return sum / (8 * 255);
  }

  getTrebleEnergy() {
    let sum = 0;
    for (let i = 20; i < 40; i++) sum += this.frequencyData[i] || 0;
    return sum / (20 * 255);
  }
}
