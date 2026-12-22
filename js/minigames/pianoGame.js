// Piano Mágico de Musican — Piano tradicional completo (8 teclas blancas + 5 sostenidos negros)
// con 5 Perritos Hámster saltarines, 4 instrumentos musicales y 4 canciones con pistas musicales ricas!

import { asset, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';
import { drawHamsterPupSprite, HAMSTER_PUPS_META } from '../critters.js';
import { CHROMATIC_NOTES, MusicTrackPlayer, SONGS } from '../musicEngine.js?v=20261221-songs2';
import { ParticleSystem } from '../particles.js';

// 8 teclas blancas (Do4..Do5) mapeadas a sus índices cromáticos (0..12)
const WHITE_KEYS = [
  { whiteIdx: 0, noteIdx: 0,  name: 'Do',  accent: '#ff6f94', hi: '#ffeef3', lip: '#d1436a', key: 'a' },
  { whiteIdx: 1, noteIdx: 2,  name: 'Re',  accent: '#ff9c5c', hi: '#fff2e8', lip: '#d46c2e', key: 's' },
  { whiteIdx: 2, noteIdx: 4,  name: 'Mi',  accent: '#ffd64d', hi: '#fffbe6', lip: '#cfa01b', key: 'd' },
  { whiteIdx: 3, noteIdx: 5,  name: 'Fa',  accent: '#6ce07c', hi: '#ecfaee', lip: '#38ad4b', key: 'f' },
  { whiteIdx: 4, noteIdx: 7,  name: 'Sol', accent: '#55d2f5', hi: '#ebf9ff', lip: '#259ac2', key: 'g' },
  { whiteIdx: 5, noteIdx: 9,  name: 'La',  accent: '#7c9eff', hi: '#eef2ff', lip: '#4868cf', key: 'h' },
  { whiteIdx: 6, noteIdx: 11, name: 'Si',  accent: '#b882ff', hi: '#f5edff', lip: '#834ccf', key: 'j' },
  { whiteIdx: 7, noteIdx: 12, name: 'Do',  accent: '#ff7ed4', hi: '#ffeffa', lip: '#cf48a6', key: 'k' },
];

// 5 teclas negras (sostenidos) ubicadas entre las blancas correspondientes (afterWhite: 0,1, 3,4,5)
const BLACK_KEYS = [
  { afterWhite: 0, noteIdx: 1,  name: 'Do#', accent: '#ff82a9', key: 'w' },
  { afterWhite: 1, noteIdx: 3,  name: 'Re#', accent: '#ffb470', key: 'e' },
  { afterWhite: 3, noteIdx: 6,  name: 'Fa#', accent: '#72e39a', key: 't' },
  { afterWhite: 4, noteIdx: 8,  name: 'Sol#',accent: '#78d8ff', key: 'y' },
  { afterWhite: 5, noteIdx: 10, name: 'La#', accent: '#c394ff', key: 'u' },
];

const INSTRUMENTS = [
  { id: 'piano', icon: 'notas',              label: 'Piano mágico' },
  { id: 'bell',  icon: 'estrella-brillante', label: 'Campanitas' },
  { id: 'puppy', icon: 'perrito',            label: 'Guau musical' },
  { id: 'synth', icon: 'arcoiris',           label: 'Arcoíris' },
];

let pianoAudioCtx = null;
function getCtx() {
  if (!pianoAudioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    pianoAudioCtx = new Ctx();
  }
  if (pianoAudioCtx && pianoAudioCtx.state === 'suspended') pianoAudioCtx.resume().catch(() => {});
  return pianoAudioCtx;
}

function playInstrumentNote(freq, instrumentId = 'piano', volume = 0.25) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (instrumentId === 'puppy') {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.88, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.32, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 0.19);
    osc2.frequency.setValueAtTime(freq * 1.76, now);
    osc2.frequency.exponentialRampToValueAtTime(freq * 2.4, now + 0.06);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume * 1.1, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;
    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.28);
    osc2.stop(now + 0.28);
    return;
  }

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const osc3 = ctx.createOscillator();
  const gain = ctx.createGain();

  if (instrumentId === 'bell') {
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc3.type = 'triangle';
    osc1.frequency.setValueAtTime(freq * 2, now);
    osc2.frequency.setValueAtTime(freq * 4, now);
    osc3.frequency.setValueAtTime(freq * 6, now);
  } else if (instrumentId === 'synth') {
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc3.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 1.006, now);
    osc3.frequency.setValueAtTime(freq * 0.5, now);
  } else {
    // Piano cálido y expresivo con armónicos reales
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc3.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    osc3.frequency.setValueAtTime(freq * 3, now);
  }

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(instrumentId === 'synth' ? 2200 : 3400, now);
  filter.frequency.exponentialRampToValueAtTime(instrumentId === 'bell' ? 2600 : 950, now + 0.55);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(volume * 0.45, now + 0.14);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (instrumentId === 'bell' ? 1.05 : 0.7));

  const g2 = ctx.createGain();
  g2.gain.value = instrumentId === 'bell' ? 0.32 : 0.28;
  const g3 = ctx.createGain();
  g3.gain.value = instrumentId === 'synth' ? 0.24 : 0.12;

  osc1.connect(filter);
  osc2.connect(g2);
  g2.connect(filter);
  osc3.connect(g3);
  g3.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc3.start(now);
  osc1.stop(now + 1.1);
  osc2.stop(now + 1.1);
  osc3.stop(now + 1.1);
}

export class PianoMinigame {
  constructor(rootEl, { onClose }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.active = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.particles = new ParticleSystem();
    this.music = new MusicTrackPlayer();

    this.instrument = 'piano';
    this.activeSong = null;
    this.songStep = 0;
    this.keyPressUntil = new Array(13).fill(0);
    this.hamsterPopUntil = new Array(5).fill(0);
    this.musicanDanceUntil = 0;
    this.beatPulse = 0;

    this.musicanImg = new Image();
    this.musicanImg.src = asset('personajes/musican.png');
    this.bgImg = new Image();
    this.bgImg.src = asset('habitaciones/boogie.jpg');

    this.buildDOM();
    this.onKeyDown = (e) => this.handleKeyDown(e);
  }

  buildDOM() {
    this.rootEl.innerHTML = `
      <div class="mg-stage piano-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Volver a la casita">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <div class="mg-top-pills piano-top-bar" role="group" aria-label="Elegir canción con ritmo o instrumento">
          ${SONGS.map((s) => `
            <button class="mg-circle-pill piano-song-btn" type="button" data-song="${s.id}" data-sound="none" aria-pressed="false" aria-label="Canción: ${s.label}" title="${s.label}">
              <img src="${asset(s.icon)}" alt="" aria-hidden="true" />
              <span class="piano-play-dot" aria-hidden="true">♪</span>
            </button>
          `).join('')}
          <span class="mg-pill-sep" aria-hidden="true"></span>
          ${INSTRUMENTS.map((inst) => `
            <button class="mg-circle-pill" type="button" data-inst="${inst.id}" data-sound="none" aria-pressed="${inst.id === 'piano'}" aria-label="${inst.label}" title="${inst.label}">
              <img src="${asset(`objetos/${inst.icon}.png`)}" alt="" aria-hidden="true" />
            </button>
          `).join('')}
        </div>

        <canvas class="mg-canvas" aria-label="Piano mágico de Musican con teclas blancas, sostenidos negros y Perritos Hámster"></canvas>
      </div>
    `;

    this.canvas = this.rootEl.querySelector('.mg-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());

    this.rootEl.querySelectorAll('[data-inst]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.instrument = btn.dataset.inst;
        this.rootEl.querySelectorAll('[data-inst]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        playInstrumentNote(CHROMATIC_NOTES[4].freq, this.instrument);
        setTimeout(() => playInstrumentNote(CHROMATIC_NOTES[7].freq, this.instrument), 80);
        setTimeout(() => playInstrumentNote(CHROMATIC_NOTES[12].freq, this.instrument), 160);
      });
    });

    this.rootEl.querySelectorAll('[data-song]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const song = SONGS.find((s) => s.id === btn.dataset.song);
        if (this.activeSong === song && this.music.playing) {
          this.music.stop();
          this.activeSong = null;
          playSound('pop');
          say('¡Piano libre! Toca todas las teclas blancas y negras que quieras.');
        } else {
          this.activeSong = song;
          this.songStep = 0;
          this.music.start(song, {
            speedMultiplier: 1.0,
            useLead: false,
            volume: 0.48, // Volumen equilibrado para escuchar tus teclas del piano sobre la canción oficial!
            onBeat: () => {
              this.beatPulse = 1;
            },
          });
          playSparkleChime();
          say(`¡A tocar ${song.label}! Sigue la estrellita dorada en las teclas.`);
        }
        this.syncSongButtons();
      });
    });

    this.canvas.addEventListener('pointerdown', (e) => this.handlePointer(e));
    window.addEventListener('resize', () => { if (this.active) this.resize(); });
  }

  syncSongButtons() {
    this.rootEl.querySelectorAll('[data-song]').forEach((b) => {
      b.setAttribute('aria-pressed', String(this.activeSong?.id === b.dataset.song && this.music.playing));
    });
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(320, window.innerWidth);
    this.h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  getKeyLayout() {
    const padX = Math.max(22, this.w * 0.055);
    const totalW = this.w - padX * 2;
    const gap = Math.max(6, totalW * 0.009);
    const keyW = (totalW - gap * 7) / 8;
    const keyH = Math.min(300, Math.max(180, this.h * 0.45));
    const topY = this.h - keyH - Math.max(18, this.h * 0.035);

    const whites = WHITE_KEYS.map((wk, i) => ({
      ...wk,
      freq: CHROMATIC_NOTES[wk.noteIdx].freq,
      x: padX + i * (keyW + gap),
      y: topY,
      w: keyW,
      h: keyH,
    }));

    const blackW = Math.max(36, keyW * 0.48);
    const blackH = keyH * 0.60;
    const blacks = BLACK_KEYS.map((bk) => {
      const leftWhite = whites[bk.afterWhite];
      const rightWhite = whites[bk.afterWhite + 1];
      const midX = (leftWhite.x + leftWhite.w + rightWhite.x) / 2;
      return {
        ...bk,
        freq: CHROMATIC_NOTES[bk.noteIdx].freq,
        x: midX - blackW / 2,
        y: topY - 2,
        w: blackW,
        h: blackH,
      };
    });

    return { whites, blacks, topY, keyH, padX, totalW };
  }

  triggerNote(noteIdx) {
    if (noteIdx < 0 || noteIdx >= CHROMATIC_NOTES.length) return;
    const now = performance.now();
    const note = CHROMATIC_NOTES[noteIdx];
    this.keyPressUntil[noteIdx] = now + 260;
    this.musicanDanceUntil = now + 1300;

    const hIdx = noteIdx % 5;
    this.hamsterPopUntil[hIdx] = now + 620;

    playInstrumentNote(note.freq, this.instrument);

    const { whites, blacks } = this.getKeyLayout();
    const keyObj = note.sharp
      ? blacks.find((k) => k.noteIdx === noteIdx)
      : whites.find((k) => k.noteIdx === noteIdx);

    if (keyObj) {
      this.particles.spawnSparkles(keyObj.x + keyObj.w / 2, keyObj.y + 28, 13, [keyObj.accent, '#ffe866', '#ffffff']);
      this.particles.spawnEmojiBurst('notas', keyObj.x + keyObj.w / 2, keyObj.y + 10, 2, 135);
    }

    if (this.activeSong && this.activeSong.pianoNotes.length > 0) {
      const target = this.activeSong.pianoNotes[this.songStep % this.activeSong.pianoNotes.length];
      if (noteIdx === target) {
        this.songStep += 1;
        if (this.songStep % this.activeSong.pianoNotes.length === 0) {
          playSound('celebracion');
          playSparkleChime();
          this.particles.spawnConfetti(this.w / 2, this.h * 0.32, 34);
        }
      }
    }
  }

  handlePointer(event) {
    if (!this.active) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const { whites, blacks } = this.getKeyLayout();

    // 1. Revisar teclas negras (sostenidos) primero para prioridad exacta!
    for (const bk of blacks) {
      if (x >= bk.x - 4 && x <= bk.x + bk.w + 4 && y >= bk.y - 6 && y <= bk.y + bk.h + 4) {
        this.triggerNote(bk.noteIdx);
        return;
      }
    }
    // 2. Luego teclas blancas
    for (const wk of whites) {
      if (x >= wk.x && x <= wk.x + wk.w && y >= wk.y - 8 && y <= wk.y + wk.h + 14) {
        this.triggerNote(wk.noteIdx);
        return;
      }
    }
    // Tocar a Musican o a los hámsters también celebra
    playSparkleChime();
    this.particles.spawnSparkles(x, y, 14);
    this.musicanDanceUntil = performance.now() + 1400;
  }

  handleKeyDown(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    const bk = BLACK_KEYS.find((n) => n.key === k);
    if (bk) {
      this.triggerNote(bk.noteIdx);
      return;
    }
    const wk = WHITE_KEYS.find((n) => n.key === k);
    if (wk) {
      this.triggerNote(wk.noteIdx);
      return;
    }
    const num = Number(e.key);
    if (num >= 1 && num <= 8) this.triggerNote(WHITE_KEYS[num - 1].noteIdx);
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.activeSong = SONGS[0];
    this.songStep = 0;
    this.music.stop();
    this.syncSongButtons();
    this.resize();
    this.lastTime = performance.now();
    document.addEventListener('keydown', this.onKeyDown);
    say('¡Piano mágico de Musican! Toca las teclas blancas y negras, o elige una canción arriba.');
    this.loop(performance.now());
  }

  close() {
    if (!this.active) return;
    this.active = false;
    this.music.stop();
    cancelAnimationFrame(this.rafId);
    document.removeEventListener('keydown', this.onKeyDown);
    this.rootEl.hidden = true;
    if (this.onClose) this.onClose();
  }

  loop(time) {
    if (!this.active) return;
    const delta = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;

    this.music.update(delta);
    this.beatPulse *= Math.exp(-delta * 8);
    this.particles.update(delta);
    this.render(time);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  drawGuideStar(ctx, cx, cy, size, time) {
    const pulse = 1 + Math.sin(time / 170) * 0.15;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(255, 245, 130, 0.7)';
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ff9c38';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 === 0 ? size : size * 0.46;
      const a = (p * Math.PI) / 5 - Math.PI / 2;
      if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  render(time) {
    const ctx = this.ctx;
    const now = performance.now();
    ctx.clearRect(0, 0, this.w, this.h);

    // 1. Fondo cálido de la Zona de baile
    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const s = Math.max(this.w / this.bgImg.naturalWidth, this.h / this.bgImg.naturalHeight);
      const dw = this.bgImg.naturalWidth * s;
      const dh = this.bgImg.naturalHeight * s;
      ctx.drawImage(this.bgImg, (this.w - dw) / 2, (this.h - dh) / 2, dw, dh);
      ctx.fillStyle = 'rgba(255, 244, 252, 0.28)';
      ctx.fillRect(0, 0, this.w, this.h);
    } else {
      ctx.fillStyle = '#f5dcfa';
      ctx.fillRect(0, 0, this.w, this.h);
    }

    const { whites, blacks, topY, keyH } = this.getKeyLayout();
    const housingX = whites[0].x - 18;
    const housingW = whites[7].x + whites[7].w - whites[0].x + 36;

    // Barras ecualizadoras detrás del piano cuando suena una canción
    if (this.music.playing) {
      const barCount = 12;
      const eqW = housingW * 0.56;
      const eqX = housingX + housingW * 0.26;
      const eqCols = ['#ff6f9c', '#ff9c5c', '#ffd44d', '#6ce07c', '#55d2f5', '#b882ff'];
      for (let i = 0; i < barCount; i++) {
        const bh = 22 + (Math.abs(Math.sin(time / 160 + i * 0.7)) * 52 + this.beatPulse * 32);
        ctx.fillStyle = `${eqCols[i % eqCols.length]}88`;
        ctx.beginPath();
        ctx.roundRect(eqX + (eqW / barCount) * i, topY - 40 - bh, eqW / barCount - 8, bh, 8);
        ctx.fill();
      }
    }

    // 2. Musican bailando a la izquierda
    if (this.musicanImg.complete && this.musicanImg.naturalWidth > 0) {
      const dancing = now < this.musicanDanceUntil || this.music.playing;
      const bounce = dancing ? Math.abs(Math.sin(time / 145)) * 18 + this.beatPulse * 10 : Math.sin(time / 600) * 4;
      const tilt = dancing ? Math.sin(time / 160) * 0.09 : 0;
      const mh = Math.min(235, topY * 0.74);
      const mw = (mh * this.musicanImg.naturalWidth) / this.musicanImg.naturalHeight;
      ctx.save();
      ctx.translate(Math.max(105, this.w * 0.13), topY + 14 - bounce);
      ctx.rotate(tilt);
      ctx.drawImage(this.musicanImg, -mw / 2, -mh, mw, mh);
      ctx.restore();
    }

    // 3. Tubos con los 5 Perritos Hámster saltarines
    const tubeBaseY = topY - 24;
    for (let i = 0; i < 5; i++) {
      const tx = housingX + housingW * (0.26 + i * 0.145);
      const pop = Math.max(0, (this.hamsterPopUntil[i] - now) / 620);
      const beatHop = this.music.playing ? Math.abs(Math.sin(time / 180 + i)) * 14 : 0;
      const lift = pop > 0 ? Math.sin(pop * Math.PI) * 76 : beatHop + Math.sin(time / 550 + i) * 4;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.beginPath();
      ctx.roundRect(tx - 34, tubeBaseY - 96, 68, 102, [28, 28, 8, 8]);
      ctx.fill();

      drawHamsterPupSprite(ctx, tx, tubeBaseY - 22 - lift, HAMSTER_PUPS_META[i], 1.15, time, { happy: pop > 0 || this.music.playing, facing: i < 2 ? 1 : -1 });

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(tx - 34, tubeBaseY - 96, 68, 102, [28, 28, 8, 8]);
      ctx.stroke();
    }

    // Chasis pastel morado del piano con borde brillante
    const bodyGrad = ctx.createLinearGradient(0, topY - 30, 0, this.h);
    bodyGrad.addColorStop(0, '#c699f5');
    bodyGrad.addColorStop(0.5, '#a876e3');
    bodyGrad.addColorStop(1, '#7c4db8');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(housingX, topY - 28, housingW, keyH + 46, 32);
    ctx.fill();
    ctx.stroke();

    // Franja superior de fieltro rosa del piano
    ctx.fillStyle = '#ff6f9c';
    ctx.fillRect(whites[0].x - 4, topY - 10, whites[7].x + whites[7].w - whites[0].x + 8, 10);

    const guideNoteIdx = this.activeSong && this.activeSong.pianoNotes.length > 0
      ? this.activeSong.pianoNotes[this.songStep % this.activeSong.pianoNotes.length]
      : -1;

    // 4. 8 Teclas Blancas (marfil brillante con acento arcoíris abajo + etiqueta de nota)
    for (const wk of whites) {
      const pressed = now < this.keyPressUntil[wk.noteIdx];
      const isGuide = wk.noteIdx === guideNoteIdx;
      const py = pressed ? wk.y + 7 : wk.y;
      const ph = pressed ? wk.h - 5 : wk.h;

      ctx.save();
      // Labio 3D inferior
      ctx.fillStyle = wk.lip;
      ctx.beginPath();
      ctx.roundRect(wk.x, wk.y + 10, wk.w, wk.h - 2, [10, 10, 22, 22]);
      ctx.fill();

      // Cuerpo blanco-marfil luminoso
      const kg = ctx.createLinearGradient(wk.x, py, wk.x, py + ph);
      kg.addColorStop(0, pressed ? wk.hi : '#ffffff');
      kg.addColorStop(0.72, pressed ? wk.accent : wk.hi);
      kg.addColorStop(1, wk.accent);
      ctx.fillStyle = kg;
      ctx.strokeStyle = isGuide ? '#ffe247' : '#ffffff';
      ctx.lineWidth = isGuide ? 6 : 3.5;
      ctx.beginPath();
      ctx.roundRect(wk.x, py, wk.w, ph, [10, 10, 22, 22]);
      ctx.fill();
      ctx.stroke();

      // Franja de color arcoíris en la base de cada tecla blanca
      ctx.fillStyle = wk.accent;
      ctx.beginPath();
      ctx.roundRect(wk.x + 6, py + ph - 58, wk.w - 12, 48, 16);
      ctx.fill();

      // Nombre de la nota musical
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.min(24, Math.max(15, wk.w * 0.24))}px 'Doozie', ui-rounded, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(wk.name, wk.x + wk.w / 2, py + ph - 34);

      if (isGuide) {
        this.drawGuideStar(ctx, wk.x + wk.w / 2, py + ph * 0.72, Math.min(wk.w * 0.28, 22), time);
      }
      ctx.restore();
    }

    // 5. 5 Teclas Negras (Sostenidos) de negro profundo limpio, sin recuadro gris ni texto!
    for (const bk of blacks) {
      const pressed = now < this.keyPressUntil[bk.noteIdx];
      const isGuide = bk.noteIdx === guideNoteIdx;
      const py = pressed ? bk.y + 5 : bk.y;
      const ph = pressed ? bk.h - 4 : bk.h;

      ctx.save();
      // Sombra proyectada sutil sobre teclas blancas
      ctx.fillStyle = 'rgba(18, 12, 28, 0.36)';
      ctx.beginPath();
      ctx.roundRect(bk.x + 3, bk.y + 8, bk.w, bk.h, [4, 4, 12, 12]);
      ctx.fill();

      // Cuerpo negro piano profundo uniforme y elegante
      const bg = ctx.createLinearGradient(bk.x, py, bk.x, py + ph);
      bg.addColorStop(0, pressed ? '#2d2638' : '#1b1724');
      bg.addColorStop(0.75, pressed ? '#1c1724' : '#0c0a12');
      bg.addColorStop(1, '#050408');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(bk.x, py, bk.w, ph, [4, 4, 12, 12]);
      ctx.fill();

      // Bisel inferior sutil 3D del negro profundo
      ctx.fillStyle = pressed ? '#0a0810' : '#050408';
      ctx.beginPath();
      ctx.roundRect(bk.x + 2, py + ph - 10, bk.w - 4, 8, [0, 0, 10, 10]);
      ctx.fill();

      // Borde dorado únicamente si es la nota guía activa de la canción
      if (isGuide) {
        ctx.strokeStyle = '#ffe247';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.roundRect(bk.x, py, bk.w, ph, [4, 4, 12, 12]);
        ctx.stroke();
        this.drawGuideStar(ctx, bk.x + bk.w / 2, py + ph * 0.68, Math.min(bk.w * 0.34, 16), time);
      }
      ctx.restore();
    }

    this.particles.drawForeground(ctx);
  }
}
