// Motor Musical de La Casa de Perritos de Doozie
// - Arreglos musicales ricos con Web Audio (batería, bajo, acordes y melodía alegre)
// - Soporte automático para archivos MP3 locales en assets/sonidos/canciones/<archivo>.mp3
// - Reloj de ritmo (beats) exacto para sincronizar flechas de baile y guía del piano

import { asset } from './audio.js?v=20261221-sfx3';

// Notas cromáticas de una octava completa (Do4 a Do5, índices 0..12)
export const CHROMATIC_NOTES = [
  { idx: 0,  name: 'Do',  sharp: false, freq: 261.63 },
  { idx: 1,  name: 'Do#', sharp: true,  freq: 277.18 },
  { idx: 2,  name: 'Re',  sharp: false, freq: 293.66 },
  { idx: 3,  name: 'Re#', sharp: true,  freq: 311.13 },
  { idx: 4,  name: 'Mi',  sharp: false, freq: 329.63 },
  { idx: 5,  name: 'Fa',  sharp: false, freq: 349.23 },
  { idx: 6,  name: 'Fa#', sharp: true,  freq: 369.99 },
  { idx: 7,  name: 'Sol', sharp: false, freq: 392.00 },
  { idx: 8,  name: 'Sol#',sharp: true,  freq: 415.30 },
  { idx: 9,  name: 'La',  sharp: false, freq: 440.00 },
  { idx: 10, name: 'La#', sharp: true,  freq: 466.16 },
  { idx: 11, name: 'Si',  sharp: false, freq: 493.88 },
  { idx: 12, name: 'Do',  sharp: false, freq: 523.25 },
];

// Canciones estilo La Casa de Perritos de Doozie.
// Si agregas un archivo MP3 real en assets/sonidos/canciones/<mp3File>,
// el motor lo reproducirá automáticamente y sincronizará el baile con su ritmo!
export const SONGS = [
  {
    id: 'mi-sueno-perruno',
    mp3File: 'mi-sueno-perruno.mp3',
    icon: 'personajes/doozie.png',
    label: '¡Mi sueño perruno al fin!',
    color: '#ff6f9c',
    bpm: 113.5,
    offsetSec: 0.264,
    style: 'pop',
    bars: 8,
    chords: [
      [261.63, 329.63, 392.00],
      [392.00, 493.88, 587.33],
      [220.00, 261.63, 329.63],
      [349.23, 440.00, 523.25],
    ],
    bassline: [
      130.81, 0, 130.81, 164.81, 196.00, 0, 164.81, 130.81,
      196.00, 0, 196.00, 246.94, 293.66, 0, 246.94, 196.00,
      220.00, 0, 220.00, 261.63, 196.00, 0, 164.81, 146.83,
      174.61, 0, 174.61, 220.00, 196.00, 0, 196.00, 146.83,
    ],
    lead: [
      523.25, 0, 659.25, 0, 783.99, 783.99, 880.00, 783.99,
      659.25, 0, 587.33, 659.25, 783.99, 0, 587.33, 0,
      659.25, 0, 880.00, 0, 783.99, 659.25, 523.25, 587.33,
      698.46, 0, 659.25, 587.33, 523.25, 0, 783.99, 0,
    ],
    pianoNotes: [0, 4, 7, 7, 9, 7, 4, 2, 4, 7, 12, 9, 7, 4, 5, 4, 2, 0],
    dancePattern: [
      { beat: 0, lane: 0 }, { beat: 2, lane: 3 }, { beat: 4, lane: 1 }, { beat: 6, lane: 2 },
      { beat: 8, lane: 0 }, { beat: 10, lane: 1 }, { beat: 12, lane: 2 }, { beat: 14, lane: 3 },
    ],
  },
  {
    id: 'disfrutando-con-mis-perros',
    mp3File: 'disfrutando-con-mis-perros.mp3',
    icon: 'personajes/musican.png',
    label: 'Disfrutando con mis perros',
    color: '#b580ff',
    bpm: 120.0,
    offsetSec: 0.263,
    style: 'disco',
    bars: 8,
    chords: [
      [293.66, 369.99, 440.00],
      [246.94, 293.66, 369.99],
      [392.00, 493.88, 587.33],
      [440.00, 554.37, 659.25],
    ],
    bassline: [
      146.83, 146.83, 0, 293.66, 146.83, 0, 185.00, 220.00,
      123.47, 123.47, 0, 246.94, 123.47, 0, 146.83, 185.00,
      196.00, 196.00, 0, 392.00, 196.00, 0, 246.94, 220.00,
      220.00, 0, 220.00, 277.18, 329.63, 0, 277.18, 220.00,
    ],
    lead: [
      587.33, 0, 739.99, 880.00, 0, 739.99, 587.33, 0,
      739.99, 0, 880.00, 987.77, 880.00, 0, 739.99, 0,
      783.99, 0, 987.77, 0, 880.00, 783.99, 739.99, 0,
      880.00, 880.00, 0, 739.99, 659.25, 0, 587.33, 0,
    ],
    pianoNotes: [2, 6, 9, 6, 2, 7, 11, 9, 6, 4, 2],
    dancePattern: [
      { beat: 0, lane: 1 }, { beat: 2, lane: 2 }, { beat: 4, lane: 0 }, { beat: 6, lane: 3 },
      { beat: 8, lane: 1 }, { beat: 10, lane: 3 }, { beat: 12, lane: 2 }, { beat: 14, lane: 0 },
    ],
  },
  {
    id: 'pidele-un-deseo',
    mp3File: 'pidele-un-deseo.mp3',
    icon: 'personajes/hada-canina.png',
    label: 'Pídele un deseo a una Pixie',
    color: '#56d2f5',
    bpm: 90.0,
    offsetSec: 0.433,
    style: 'lullaby',
    bars: 8,
    chords: [
      [261.63, 329.63, 392.00],
      [349.23, 440.00, 523.25],
      [261.63, 329.63, 392.00],
      [392.00, 493.88, 587.33],
    ],
    bassline: [
      130.81, 0, 196.00, 0, 130.81, 0, 196.00, 0,
      174.61, 0, 261.63, 0, 174.61, 0, 220.00, 0,
      130.81, 0, 196.00, 0, 174.61, 0, 130.81, 0,
      196.00, 0, 146.83, 0, 196.00, 0, 130.81, 0,
    ],
    lead: [
      523.25, 0, 523.25, 0, 783.99, 0, 783.99, 0,
      880.00, 0, 880.00, 0, 783.99, 0, 0, 0,
      698.46, 0, 698.46, 0, 659.25, 0, 659.25, 0,
      587.33, 0, 587.33, 0, 523.25, 0, 0, 0,
    ],
    pianoNotes: [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0],
    dancePattern: [
      { beat: 0, lane: 0 }, { beat: 2, lane: 1 }, { beat: 4, lane: 3 }, { beat: 6, lane: 2 },
      { beat: 8, lane: 1 }, { beat: 10, lane: 3 }, { beat: 12, lane: 2 }, { beat: 14, lane: 0 },
    ],
  },
];

let sharedCtx = null;
function getAudioCtx() {
  if (!sharedCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    sharedCtx = new Ctx();
  }
  if (sharedCtx && sharedCtx.state === 'suspended') sharedCtx.resume().catch(() => {});
  return sharedCtx;
}

// Lee canciones.json (MP3 locales + patrones de baile sincronizados al audio real!)
let manifestPromise = null;
export async function getSongsManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch(asset('sonidos/canciones/canciones.json'))
      .then((res) => (res.ok ? res.json() : { files: [], charts: {} }))
      .catch(() => ({ files: [], charts: {} }));
  }
  return manifestPromise;
}

async function checkMp3Exists(song) {
  if (!song?.mp3File) return false;
  const manifest = await getSongsManifest();
  return Array.isArray(manifest?.files) && manifest.files.includes(song.mp3File);
}

export class MusicTrackPlayer {
  constructor() {
    this.playing = false;
    this.song = null;
    this.speedMultiplier = 1.0;
    this.useLead = true;
    this.mp3Audio = null;
    this.usingMp3 = false;

    this.startWallSec = 0;
    this.songTimeSec = 0;
    this.lastEighthStep = -1;
    this.onBeatCallback = null;
  }

  async start(song, { speedMultiplier = 1.0, useLead = true, volume = 0.72, onBeat = null } = {}) {
    this.stop();
    this.song = song;
    this.speedMultiplier = speedMultiplier;
    this.useLead = useLead;
    this.onBeatCallback = onBeat;
    this.playing = true;
    this.songTimeSec = 0;
    this.lastEighthStep = -1;
    this.startWallSec = performance.now() / 1000;

    const hasMp3 = await checkMp3Exists(song);
    if (!this.playing || this.song !== song) return;

    if (hasMp3) {
      try {
        const audio = new Audio(asset(`sonidos/canciones/${song.mp3File}`));
        audio.loop = true;
        audio.volume = volume;
        audio.playbackRate = speedMultiplier;
        await audio.play();
        if (!this.playing || this.song !== song) {
          audio.pause();
          return;
        }
        this.mp3Audio = audio;
        this.usingMp3 = true;
        return;
      } catch {
        this.usingMp3 = false;
      }
    }
    this.usingMp3 = false;
  }

  setSpeed(mult) {
    if (!this.song) return;
    const prevBeat = this.getCurrentBeat();
    this.speedMultiplier = mult;
    if (this.mp3Audio && this.usingMp3) {
      this.mp3Audio.playbackRate = mult;
    } else {
      const bpm = this.song.bpm * this.speedMultiplier;
      this.songTimeSec = (prevBeat * 60) / bpm;
      this.startWallSec = performance.now() / 1000 - this.songTimeSec;
    }
  }

  stop() {
    this.playing = false;
    this.usingMp3 = false;
    if (this.mp3Audio) {
      this.mp3Audio.pause();
      this.mp3Audio.src = '';
      this.mp3Audio = null;
    }
    this.lastEighthStep = -1;
  }

  getSongTimeSec() {
    if (!this.playing || !this.song) return 0;
    if (this.usingMp3 && this.mp3Audio) {
      return Math.max(0, this.mp3Audio.currentTime - (this.song.offsetSec || 0));
    }
    return this.songTimeSec;
  }

  getEffectiveBpm() {
    if (!this.song) return 116;
    return this.song.bpm * (this.usingMp3 ? 1.0 : this.speedMultiplier);
  }

  getCurrentBeat() {
    if (!this.playing || !this.song) return 0;
    const sec = this.getSongTimeSec();
    return (sec * this.getEffectiveBpm()) / 60;
  }

  update(deltaSec) {
    if (!this.playing || !this.song) return;

    if (!this.usingMp3) {
      this.songTimeSec += deltaSec;
    }

    const beat = this.getCurrentBeat();
    const eighthStep = Math.floor(beat * 2);
    // Detectar reinicio de loop del MP3 para volver a emitir beats!
    if (eighthStep < this.lastEighthStep - 4) {
      this.lastEighthStep = -1;
    }
    if (eighthStep > this.lastEighthStep) {
      this.lastEighthStep = eighthStep;
      if (!this.usingMp3) {
        this.playSynthEighthStep(this.song, eighthStep);
      }
      if (this.onBeatCallback && eighthStep % 2 === 0) {
        this.onBeatCallback(Math.floor(eighthStep / 2));
      }
    }
  }

  playSynthEighthStep(song, step) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const idx = step % 32;
    const barIdx = Math.floor(idx / 8) % song.chords.length;
    const posInBar = idx % 8;
    const style = song.style;

    // 1. Batería alegre (Kick + Snare/Clap + Hi-hat)
    const kickHits = style === 'disco' ? [0, 2, 4, 6]
      : style === 'tropical' ? [0, 3, 4, 7]
      : style === 'lullaby' ? [0, 4]
      : [0, 4, 5];

    if (kickHits.includes(posInBar)) {
      const kick = ctx.createOscillator();
      const kg = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(style === 'lullaby' ? 115 : 150, now);
      kick.frequency.exponentialRampToValueAtTime(46, now + 0.13);
      kg.gain.setValueAtTime(style === 'lullaby' ? 0.1 : 0.2, now);
      kg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      kick.connect(kg);
      kg.connect(ctx.destination);
      kick.start(now);
      kick.stop(now + 0.17);
    }

    // Clap / Snare en tiempos 2 y 4 (posInBar 2 y 6)
    if (style !== 'lullaby' && (posInBar === 2 || posInBar === 6)) {
      const bufSize = Math.floor(ctx.sampleRate * 0.08);
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.11, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now);
    }

    // Hi-hat ligero en contratiempos
    if (posInBar % 2 === 1) {
      const hat = ctx.createOscillator();
      const hg = ctx.createGain();
      hat.type = 'triangle';
      hat.frequency.setValueAtTime(style === 'lullaby' ? 2400 : 3200, now);
      hat.frequency.exponentialRampToValueAtTime(1100, now + 0.035);
      hg.gain.setValueAtTime(style === 'lullaby' ? 0.025 : 0.04, now);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      hat.connect(hg);
      hg.connect(ctx.destination);
      hat.start(now);
      hat.stop(now + 0.05);
    }

    // 2. Bajo saltarín
    const bassFreq = song.bassline[idx];
    if (bassFreq > 0) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = style === 'disco' ? 'sawtooth' : 'triangle';
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(style === 'disco' ? 680 : 520, now);
      osc.frequency.setValueAtTime(bassFreq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(style === 'lullaby' ? 0.08 : 0.13, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(filt);
      filt.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    // 3. Acordes brillantes (piano eléctrico / marimba)
    const chordHits = style === 'disco' ? [0, 3, 6]
      : style === 'tropical' ? [0, 2, 5, 7]
      : style === 'lullaby' ? [0, 2, 4, 6]
      : [0, 2, 4, 6];

    if (chordHits.includes(posInBar)) {
      const chord = song.chords[barIdx];
      chord.forEach((freq, ci) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = style === 'lullaby' ? 'sine' : 'triangle';
        const st = now + (style === 'lullaby' ? ci * 0.03 : 0);
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.exponentialRampToValueAtTime(style === 'lullaby' ? 0.035 : 0.042, st + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, st + (style === 'lullaby' ? 0.42 : 0.22));
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 0.45);
      });
    }

    // 4. Melodía principal alegre (suave si es acompañamiento de piano, brillante en pista de baile!)
    const leadFreq = song.lead[idx];
    if (leadFreq > 0 && this.useLead) {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = style === 'disco' ? 'square' : style === 'lullaby' ? 'sine' : 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(leadFreq, now);
      osc2.frequency.setValueAtTime(leadFreq * 2, now);
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(style === 'disco' ? 1900 : 2600, now);
      const vol = style === 'disco' ? 0.055 : 0.085;
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      const g2 = ctx.createGain();
      g2.gain.value = 0.22;
      osc.connect(filt);
      osc2.connect(g2);
      g2.connect(filt);
      filt.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.3);
      osc2.stop(now + 0.3);
    }
  }
}
