// Animación Interactiva 2.5D de Bienvenida (¡con Edición Especial de Regalo de Navidad!)
// - Si christmasTheme está activo en configuración: nieve cayendo, arbolito iluminado, caja de regalo gigante,
//   gorritos de Navidad en Doozie y Puggie, esferas navideñas con amigos, campanas y diálogos navideños personalizados!
// - Si christmasTheme está desactivado: reproduce el saludo clásico con las voces pregrabadas.

import { asset, playChristmasChime, playMusicalNote, playSound, playSparkleChime, speakWithEnd } from './audio.js?v=20261221-sfx3';
import { ParticleSystem } from './particles.js';
import { getSettings } from './settings.js';

const CUSTOM_VIDEO_PATH = null;
const STAGE_W = 960;
const STAGE_H = 540;

export const WELCOME_BEATS = [
  {
    id: 'hola',
    speaker: 'doozie',
    speakerName: 'Doozie',
    speakerImg: 'personajes/doozie.png',
    audio: 'sonidos/voces/bienvenida-01-doozie.mp3',
    text: '¡Hola, hola! ¡Qué alegría verte!',
    fallbackDuration: 2.4,
    scene: 'living-room',
    chime: 'sparkle',
  },
  {
    id: 'puggie',
    speaker: 'puggie',
    speakerName: 'Puggie',
    speakerImg: 'personajes/puggie.png',
    audio: 'sonidos/voces/bienvenida-02-puggie.mp3',
    text: '¡Guau, guau! ¡Soy Puggie! ¡Bienvenida a la casa de perritos de Doozie!',
    fallbackDuration: 5.6,
    scene: 'both-intro',
    chime: 'celebracion',
  },
  {
    id: 'tour',
    speaker: 'doozie',
    speakerName: 'Doozie',
    speakerImg: 'personajes/doozie.png',
    audio: 'sonidos/voces/bienvenida-03-doozie.mp3',
    text: 'Aquí viven todos nuestros amigos perritos. Podemos bailar, preparar licuados deliciosos y jugar con burbujas mágicas.',
    fallbackDuration: 7.8,
    scene: 'house-tour',
    chime: 'sparkle',
  },
  {
    id: 'ready',
    speaker: 'puggie',
    speakerName: 'Puggie',
    speakerImg: 'personajes/puggie.png',
    audio: 'sonidos/voces/bienvenida-04-puggie.mp3',
    text: '¿Lista para jugar?',
    fallbackDuration: 1.5,
    scene: 'ready',
    chime: 'pop',
  },
  {
    id: 'vamos',
    speaker: 'both',
    speakerName: 'Doozie y Puggie',
    speakerImg: 'personajes/doozie-despedida.png',
    audio: 'sonidos/voces/bienvenida-05-juntos.mp3',
    text: '¡Vamos!',
    fallbackDuration: 1.2,
    scene: 'finale',
    chime: 'logro',
  },
];

function buildChristmasBeats(rawName = '') {
  const name = rawName.trim();
  const greetName = name ? `, ${name}` : '';
  return [
    {
      id: 'xmas-gift',
      speaker: 'doozie',
      speakerName: 'Doozie',
      speakerImg: 'personajes/doozie.png',
      text: `¡Hola, hola${greetName}! ¡Feliz Navidad! ¡Mira el regalo tan mágico que llegó bajo el arbolito para ti!`,
      fallbackDuration: 5.2,
      scene: 'gift-box',
      chime: 'xmas-bells',
    },
    {
      id: 'xmas-intro',
      speaker: 'puggie',
      speakerName: 'Puggie',
      speakerImg: 'personajes/puggie.png',
      text: `¡Guau, guau! ¡Sorpresa${greetName}! ¡Te regalamos tu propia Casa de Perritos de Doozie para jugar cuando quieras!`,
      fallbackDuration: 5.8,
      scene: 'christmas-intro',
      chime: 'celebracion',
    },
    {
      id: 'xmas-tour',
      speaker: 'doozie',
      speakerName: 'Doozie',
      speakerImg: 'personajes/doozie.png',
      text: 'Todos los perritos prepararon sorpresas de Navidad: música en el piano, baile con canciones, batidos, colorear, rompecabezas y letras mágicas.',
      fallbackDuration: 7.4,
      scene: 'christmas-tour',
      chime: 'xmas-bells',
    },
    {
      id: 'xmas-ready',
      speaker: 'puggie',
      speakerName: 'Puggie',
      speakerImg: 'personajes/puggie.png',
      text: `¿Lista para abrir tu regalo de Navidad y entrar a jugar${greetName}?`,
      fallbackDuration: 3.6,
      scene: 'christmas-ready',
      chime: 'pop',
    },
    {
      id: 'xmas-finale',
      speaker: 'both',
      speakerName: 'Doozie y Puggie',
      speakerImg: 'personajes/doozie-despedida.png',
      text: `¡Feliz Navidad${greetName}! ¡Vamos a jugar!`,
      fallbackDuration: 3.0,
      scene: 'christmas-finale',
      chime: 'xmas-finale',
    },
  ];
}

function loadImage(path) {
  const img = new Image();
  img.decoding = 'async';
  img.src = asset(path);
  return img;
}

function imgReady(img) {
  return img && img.complete && img.naturalWidth > 0;
}

const imgs = {
  livingRoom: loadImage('galeria/doozie-sala-oficial.jpg'),
  house3d: loadImage('decoracion/casa-doozie-3d.jpg'),
  rayos: loadImage('decoracion/rayos-magicos.png'),
  logo: loadImage('decoracion/doozie-logo-spanish2.png'),
  doozie: loadImage('personajes/doozie.png'),
  puggie: loadImage('personajes/puggie.png'),
  musican: loadImage('personajes/musican.png'),
  cremita: loadImage('personajes/cremita.png'),
  brillo: loadImage('personajes/brillo-de-mar.png'),
  hada: loadImage('personajes/hada-canina.png'),
  notas: loadImage('objetos/notas.png'),
  fresa: loadImage('objetos/fresa.png'),
  burbujas: loadImage('objetos/burbujas.png'),
  flor: loadImage('objetos/flor.png'),
  corazon: loadImage('objetos/corazon.png'),
  estrella: loadImage('objetos/estrella-brillante.png'),
  huellita: loadImage('objetos/huellita.png'),
};

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export class WelcomeCutsceneController {
  constructor({ overlay, canvas, videoEl, captionImg, captionSpeaker, captionText, replayBtn, skipBtn, onFinish }) {
    this.overlay = overlay;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.videoEl = videoEl;
    this.captionImg = captionImg;
    this.captionSpeaker = captionSpeaker;
    this.captionText = captionText;
    this.replayBtn = replayBtn;
    this.skipBtn = skipBtn;
    this.onFinish = onFinish;

    this.particles = new ParticleSystem();
    this.active = false;
    this.christmasMode = true;
    this.beats = WELCOME_BEATS;
    this.rafId = 0;
    this.lastFrame = 0;
    this.beatIndex = -1;
    this.beatElapsed = 0;
    this.totalElapsed = 0;
    this.tapBounceUntil = 0;
    this.finishing = false;
    this.finishProgress = 0;
    this.noteCounter = 0;

    // Copos de nieve suaves para el modo navideño
    this.snowflakes = Array.from({ length: 48 }, (_, i) => ({
      x: (i * 79) % STAGE_W,
      y: (i * 53) % STAGE_H,
      r: 2.5 + (i % 4) * 1.6,
      vy: 28 + (i % 5) * 12,
      phase: i * 0.7,
    }));

    this.audioCtx = null;
    this.analyser = null;
    this.analyserData = null;
    this.currentAudio = null;
    this.cancelTts = null;
    this.beatTimer = null;
    this.talkEnergy = 0;
    this.audioElements = new Map();
    this.connectedSources = new WeakSet();

    this.setupCanvasResolution();
    window.addEventListener('resize', () => this.setupCanvasResolution());

    this.canvas.addEventListener('click', (event) => this.handleCanvasTap(event));
    this.replayBtn.addEventListener('click', () => this.start());
    this.skipBtn.addEventListener('click', () => this.finishNow());
  }

  setupCanvasResolution() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(STAGE_W * dpr);
    this.canvas.height = Math.round(STAGE_H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  ensureAudioAnalyser() {
    if (this.audioCtx) {
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      this.audioCtx = new Ctx();
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.65;
      this.analyserData = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.connect(this.audioCtx.destination);
    } catch {
      this.audioCtx = null;
      this.analyser = null;
    }
  }

  getAudioForBeat(beat) {
    if (!beat.audio) return null;
    if (!this.audioElements.has(beat.id)) {
      const audio = new Audio(asset(beat.audio));
      audio.preload = 'auto';
      audio.crossOrigin = 'anonymous';
      this.audioElements.set(beat.id, audio);
    }
    return this.audioElements.get(beat.id);
  }

  stopCurrentAudio() {
    if (this.beatTimer) {
      clearTimeout(this.beatTimer);
      this.beatTimer = null;
    }
    if (this.cancelTts) {
      this.cancelTts();
      this.cancelTts = null;
    }
    if (this.currentAudio) {
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch { /* noop */ }
      this.currentAudio = null;
    }
  }

  isOpen() {
    return this.active;
  }

  start({ forceChristmas = null } = {}) {
    this.stopCurrentAudio();
    this.particles.clear();
    const settings = getSettings();
    this.christmasMode = forceChristmas != null ? forceChristmas : Boolean(settings.christmasTheme);
    this.beats = this.christmasMode ? buildChristmasBeats(settings.childName) : WELCOME_BEATS;

    this.active = true;
    this.finishing = false;
    this.finishProgress = 0;
    this.beatIndex = -1;
    this.beatElapsed = 0;
    this.totalElapsed = 0;
    this.talkEnergy = 0;
    this.overlay.hidden = false;

    if (CUSTOM_VIDEO_PATH && this.videoEl && !this.christmasMode) {
      this.canvas.hidden = true;
      this.videoEl.hidden = false;
      this.videoEl.src = asset(CUSTOM_VIDEO_PATH);
      this.videoEl.currentTime = 0;
      this.videoEl.onended = () => this.finishNow();
      this.videoEl.onerror = () => {
        this.videoEl.hidden = true;
        this.canvas.hidden = false;
        this.startCanvasSequence();
      };
      this.videoEl.play().catch(() => {
        this.videoEl.hidden = true;
        this.canvas.hidden = false;
        this.startCanvasSequence();
      });
      return;
    }

    if (this.videoEl) this.videoEl.hidden = true;
    this.canvas.hidden = false;
    this.startCanvasSequence();
  }

  startCanvasSequence() {
    this.ensureAudioAnalyser();
    this.lastFrame = performance.now();
    this.advanceBeat(0);
    cancelAnimationFrame(this.rafId);
    const loop = (time) => {
      if (!this.active) return;
      const delta = Math.min((time - this.lastFrame) / 1000 || 0, 0.05);
      this.lastFrame = time;
      this.update(delta, time);
      this.draw(time);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  advanceBeat(index) {
    this.stopCurrentAudio();
    if (index >= this.beats.length) {
      this.finishing = true;
      this.finishProgress = 0;
      return;
    }

    this.beatIndex = index;
    this.beatElapsed = 0;
    const beat = this.beats[index];

    this.captionImg.src = asset(beat.speakerImg);
    this.captionSpeaker.textContent = beat.speakerName;
    this.captionText.textContent = beat.text;

    if (beat.chime === 'xmas-bells') playChristmasChime('bells');
    else if (beat.chime === 'xmas-finale') playChristmasChime('finale');
    else if (beat.chime === 'sparkle') playSparkleChime();
    else if (beat.chime) playSound(beat.chime);

    if (beat.scene === 'living-room' || beat.scene === 'gift-box') {
      this.particles.spawnSparkles(STAGE_W / 2, 260, 22, ['#ffe866', '#ff6b8a', '#7ce8ff', '#ffffff']);
    } else if (beat.scene === 'both-intro' || beat.scene === 'christmas-intro') {
      this.particles.spawnConfetti(STAGE_W / 2, 220, 34);
      this.particles.spawnEmojiBurst('estrella-brillante', STAGE_W / 2, 260, 6, 150);
    } else if (beat.scene === 'house-tour' || beat.scene === 'christmas-tour') {
      this.particles.spawnSparkles(480, 250, 22);
    } else if (beat.scene === 'ready' || beat.scene === 'christmas-ready') {
      this.particles.spawnEmojiBurst('estrella-brillante', 590, 240, 6, 130);
    } else if (beat.scene === 'finale' || beat.scene === 'christmas-finale') {
      this.particles.spawnConfetti(480, 190, 52);
      this.particles.spawnEmojiBurst('corazon', 480, 220, 8, 160);
    }

    let settled = false;
    const nextBeat = (pauseMs = 420) => {
      if (settled || !this.active || this.beatIndex !== index) return;
      settled = true;
      this.beatTimer = setTimeout(() => {
        if (this.active && this.beatIndex === index) {
          this.advanceBeat(index + 1);
        }
      }, pauseMs);
    };

    // En modo navideño usamos voz en español (TTS local/Android) para decir los diálogos navideños (¡y el nombre de la niña!)
    if (!beat.audio) {
      this.cancelTts = speakWithEnd(
        beat.text,
        () => nextBeat(index === this.beats.length - 1 ? 900 : 420),
        beat.fallbackDuration * 1000,
      );
      return;
    }

    const audio = this.getAudioForBeat(beat);
    this.currentAudio = audio;
    try {
      audio.currentTime = 0;
      if (this.audioCtx && this.analyser && !this.connectedSources.has(audio)) {
        const src = this.audioCtx.createMediaElementSource(audio);
        src.connect(this.analyser);
        this.connectedSources.add(audio);
      }
      audio.onended = () => nextBeat(index === this.beats.length - 1 ? 650 : 320);
      audio.onerror = () => nextBeat(beat.fallbackDuration * 1000);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          this.beatTimer = setTimeout(() => nextBeat(0), beat.fallbackDuration * 1000);
        });
      }
      this.beatTimer = setTimeout(() => nextBeat(0), (beat.fallbackDuration + 5.0) * 1000);
    } catch {
      this.beatTimer = setTimeout(() => nextBeat(0), beat.fallbackDuration * 1000);
    }
  }

  handleCanvasTap(event) {
    if (!this.active) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * STAGE_W;
    const y = ((event.clientY - rect.top) / rect.height) * STAGE_H;

    this.tapBounceUntil = performance.now() + 520;
    this.particles.addRipple(x, y, '#ffe46b');
    this.particles.spawnSparkles(x, y, 14);
    this.particles.spawnEmojiBurst(this.christmasMode ? 'estrella-brillante' : 'corazon', x, y, 4, 120);
    playMusicalNote(this.noteCounter++);
  }

  finishNow() {
    if (!this.active) return;
    this.stopCurrentAudio();
    if (this.videoEl) {
      try { this.videoEl.pause(); } catch { /* noop */ }
    }
    cancelAnimationFrame(this.rafId);
    this.active = false;
    this.overlay.hidden = true;
    if (this.onFinish) this.onFinish();
  }

  sampleTalkEnergy(time) {
    const audioPlaying = this.currentAudio && !this.currentAudio.paused && !this.currentAudio.ended;
    if (audioPlaying && this.analyser && this.analyserData) {
      this.analyser.getByteTimeDomainData(this.analyserData);
      let sum = 0;
      for (let i = 0; i < this.analyserData.length; i++) {
        const v = (this.analyserData[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / this.analyserData.length);
      const normalized = clamp(rms * 4.4, 0, 1);
      if (normalized > 0.02) {
        this.talkEnergy += (normalized - this.talkEnergy) * 0.45;
        return this.talkEnergy;
      }
    }
    if (audioPlaying || this.cancelTts) {
      const synthetic = 0.25 + 0.55 * Math.abs(Math.sin(time / 95)) * Math.abs(Math.cos(time / 230));
      this.talkEnergy += (synthetic - this.talkEnergy) * 0.3;
      return this.talkEnergy;
    }
    this.talkEnergy *= 0.82;
    return this.talkEnergy;
  }

  update(delta, time) {
    this.beatElapsed += delta;
    this.totalElapsed += delta;
    this.sampleTalkEnergy(time);
    this.particles.update(delta);

    if (this.christmasMode) {
      for (const sf of this.snowflakes) {
        sf.y += sf.vy * delta;
        sf.x += Math.sin(time / 700 + sf.phase) * 16 * delta;
        if (sf.y > STAGE_H + 10) {
          sf.y = -10;
          sf.x = Math.random() * STAGE_W;
        }
      }
    }

    if (Math.random() < delta * 2.8) {
      this.particles.spawnSparkles(
        100 + Math.random() * (STAGE_W - 200),
        70 + Math.random() * (STAGE_H - 180),
        1,
        ['#ffe878', '#ff9cd1', '#99e9ff', '#ffffff'],
      );
    }

    if (this.finishing) {
      this.finishProgress += delta * 1.45;
      if (this.finishProgress >= 1) this.finishNow();
    }
  }

  drawBackdropCover(img, zoom, panX, panY, alpha = 1) {
    const ctx = this.ctx;
    if (!imgReady(img)) {
      ctx.fillStyle = '#ffdce9';
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      return;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    const scale = Math.max(STAGE_W / img.naturalWidth, STAGE_H / img.naturalHeight) * zoom;
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx.drawImage(img, (STAGE_W - w) / 2 + panX, (STAGE_H - h) / 2 + panY, w, h);
    ctx.restore();
  }

  drawSantaHat(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Gorro rojo con borla blanca
    ctx.fillStyle = '#e5394d';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-42, 6);
    ctx.quadraticCurveTo(-10, -56, 36, -34);
    ctx.quadraticCurveTo(18, -12, 34, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Borde esponjoso blanco
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-48, -2, 90, 20, 10);
    ctx.fill();
    // Pompón blanco en la punta
    ctx.beginPath();
    ctx.arc(38, -32, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawChristmasTree(ctx, x, baseY, scale, time) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    // Tronco
    ctx.fillStyle = '#7d4a26';
    ctx.fillRect(-16, -36, 32, 38);
    // 3 copas de pino verde brillante
    const tiers = [
      { y: -32, w: 108, h: 86, col: '#2f964e' },
      { y: -92, w: 86,  h: 76, col: '#38ad5a' },
      { y: -146, w: 64, h: 68, col: '#48c46a' },
    ];
    for (const t of tiers) {
      ctx.fillStyle = t.col;
      ctx.strokeStyle = '#1e6e36';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, t.y - t.h);
      ctx.lineTo(t.w, t.y);
      ctx.lineTo(-t.w, t.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Esferitas navideñas parpadeando
    const ornaments = [
      [-48, -56, '#ff5c8a'], [36, -50, '#ffd44d'], [0, -76, '#56d2f5'],
      [-32, -112, '#ffd44d'], [28, -108, '#ff7aa8'], [-14, -154, '#7ce8ff'], [18, -152, '#ff5c8a'],
    ];
    ornaments.forEach(([ox, oy, col], i) => {
      const glow = 0.7 + 0.3 * Math.sin(time / 220 + i);
      ctx.fillStyle = col;
      ctx.globalAlpha = glow;
      ctx.beginPath(); ctx.arc(ox, oy, 9, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath(); ctx.arc(ox - 3, oy - 3, 2.5, 0, Math.PI * 2); ctx.fill();
    });
    // Estrella dorada en la punta
    const starY = -222;
    const pulse = 1 + Math.sin(time / 240) * 0.1;
    ctx.save();
    ctx.translate(0, starY);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffe047';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 === 0 ? 22 : 10;
      const a = (p * Math.PI) / 5 - Math.PI / 2;
      if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  drawGiftBox(ctx, x, y, size, bounce, openLid = 0) {
    ctx.save();
    ctx.translate(x, y - bounce);
    // Sombra
    ctx.fillStyle = 'rgba(48, 22, 52, 0.28)';
    ctx.beginPath(); ctx.ellipse(0, size * 0.5 + bounce, size * 0.62, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Caja roja brillante
    ctx.fillStyle = '#e8435b';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-size * 0.5, -size * 0.42, size, size * 0.9, 18); ctx.fill(); ctx.stroke();
    // Cinta dorada vertical y horizontal
    ctx.fillStyle = '#ffd644';
    ctx.fillRect(-size * 0.11, -size * 0.42, size * 0.22, size * 0.9);
    ctx.fillRect(-size * 0.5, -size * 0.04, size, size * 0.18);
    // Tapa levantándose
    ctx.save();
    ctx.translate(0, -size * 0.42 - openLid * 45);
    ctx.rotate(openLid * 0.24);
    ctx.fillStyle = '#ff576e';
    ctx.beginPath(); ctx.roundRect(-size * 0.56, -size * 0.16, size * 1.12, size * 0.24, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd644';
    ctx.fillRect(-size * 0.12, -size * 0.16, size * 0.24, size * 0.24);
    // Moño gigante dorado arriba
    ctx.beginPath();
    ctx.ellipse(-size * 0.22, -size * 0.24, size * 0.22, size * 0.13, -0.3, 0, Math.PI * 2);
    ctx.ellipse(size * 0.22, -size * 0.24, size * 0.22, size * 0.13, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -size * 0.2, size * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  drawHolidayLightsAndSnow(ctx, time) {
    // Guirnalda luminosa de Navidad en el borde superior
    ctx.strokeStyle = '#2d5a3c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(STAGE_W * 0.25, 52, STAGE_W * 0.5, 20);
    ctx.quadraticCurveTo(STAGE_W * 0.75, 52, STAGE_W, 14);
    ctx.stroke();

    const cols = ['#ff4d6d', '#ffe047', '#48e078', '#56d2f5', '#ff94d2'];
    for (let i = 1; i <= 15; i++) {
      const t = i / 16;
      const lx = STAGE_W * t;
      const ly = 16 + Math.sin(t * Math.PI * 2) * 14 + Math.abs(Math.sin(t * Math.PI * 2)) * 12;
      const col = cols[i % cols.length];
      const pulse = 0.72 + 0.28 * Math.sin(time / 200 + i * 0.9);
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 20 * pulse);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.45, col);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lx, ly, 20 * pulse, 0, Math.PI * 2); ctx.fill();
    }

    // Copos de nieve cayendo suavemente
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const sf of this.snowflakes) {
      ctx.beginPath();
      ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawPuppet(img, x, y, height, { facing = 1, speaking = false, energy = 0, hop = 0, tilt = 0, spotlight = false, santaHat = false, hatOffsetY = 0.92, time = 0 } = {}) {
    const ctx = this.ctx;
    if (!imgReady(img)) return;

    const now = performance.now();
    const tapLift = now < this.tapBounceUntil ? Math.sin(((this.tapBounceUntil - now) / 520) * Math.PI) * 20 : 0;
    const talkLift = speaking ? energy * 18 : 0;
    const idleBreath = Math.sin(time / 420 + x * 0.01);
    const totalLift = hop + talkLift + tapLift + Math.max(0, idleBreath) * 3;

    const shadowScale = clamp(1 - totalLift / 160, 0.55, 1.05);
    ctx.fillStyle = 'rgba(72, 34, 62, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, height * 0.34 * shadowScale, height * 0.08 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (spotlight && imgReady(imgs.rayos)) {
      ctx.save();
      ctx.translate(x, y - height * 0.52 - totalLift * 0.5);
      ctx.rotate(time / 1200);
      ctx.globalAlpha = 0.52 + energy * 0.32;
      ctx.drawImage(imgs.rayos, -(height * 1.65) / 2, -(height * 1.15) / 2, height * 1.65, height * 1.15);
      ctx.restore();
    }

    const stretchY = 1 + (speaking ? energy * 0.11 : idleBreath * 0.018);
    const squashX = 1 - (speaking ? energy * 0.07 : idleBreath * 0.015);
    const talkTilt = speaking ? Math.sin(time / 105) * (0.04 + energy * 0.08) : idleBreath * 0.025;

    ctx.save();
    ctx.translate(x, y - totalLift);
    ctx.scale(facing * squashX, stretchY);
    ctx.rotate(tilt + talkTilt);
    const w = (height * img.naturalWidth) / img.naturalHeight;
    ctx.drawImage(img, -w / 2, -height, w, height);
    if (santaHat) {
      this.drawSantaHat(ctx, 4, -height * hatOffsetY, height / 310);
    }
    ctx.restore();
  }

  drawFriendBubble(charImg, iconImg, x, y, appearT, time, accent, isOrnament = false) {
    if (appearT <= 0) return;
    const ctx = this.ctx;
    const scale = easeOutBack(clamp(appearT, 0, 1));
    const bob = Math.sin(time / 340 + x * 0.02) * 6;
    const r = 72;

    ctx.save();
    if (isOrnament) {
      // Cuerda dorada colgando como esfera navideña!
      ctx.strokeStyle = '#ffd859';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, y + bob - r);
      ctx.stroke();
    }
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);

    if (isOrnament) {
      ctx.fillStyle = '#ffd859';
      ctx.beginPath(); ctx.roundRect(-14, -r - 12, 28, 16, 5); ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 253, 246, 0.96)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.shadowColor = 'rgba(65, 30, 74, 0.28)';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();

    if (imgReady(charImg)) {
      const h = 108;
      const w = (h * charImg.naturalWidth) / charImg.naturalHeight;
      ctx.drawImage(charImg, -w / 2, -h / 2 + 4, w, h);
    }

    if (imgReady(iconImg)) {
      ctx.fillStyle = '#fff9df';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(r * 0.68, -r * 0.64, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.drawImage(iconImg, r * 0.68 - 16, -r * 0.64 - 16, 32, 32);
    }
    ctx.restore();
  }

  drawChristmasBanner(ctx, y, scale, text) {
    ctx.save();
    ctx.translate(STAGE_W / 2, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#e5394d';
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-215, -34, 430, 68, 34);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = "900 34px 'Doozie', ui-rounded, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 3);
    ctx.restore();
  }

  draw(time) {
    const ctx = this.ctx;
    const beat = this.beats[Math.max(0, this.beatIndex)] || this.beats[0];
    const bt = this.beatElapsed;

    ctx.save();
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);

    // 1. Fondo por escena
    if (beat.scene === 'house-tour' || beat.scene === 'christmas-tour') {
      const zoom = 1.04 + Math.min(bt / 8, 1) * 0.14;
      const panX = Math.sin(bt * 0.45) * 28;
      this.drawBackdropCover(imgs.house3d, zoom, panX, -6);
      const grad = ctx.createLinearGradient(0, 0, 0, STAGE_H);
      grad.addColorStop(0, this.christmasMode ? 'rgba(26, 42, 92, 0.34)' : 'rgba(62, 24, 72, 0.16)');
      grad.addColorStop(1, 'rgba(42, 24, 66, 0.32)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    } else {
      const zoom = 1.05 + Math.sin(this.totalElapsed * 0.35) * 0.04;
      const panX = Math.cos(this.totalElapsed * 0.28) * 14;
      this.drawBackdropCover(imgs.livingRoom, zoom, panX, 0);
      const glow = ctx.createRadialGradient(STAGE_W / 2, STAGE_H * 0.35, 30, STAGE_W / 2, STAGE_H * 0.45, 520);
      glow.addColorStop(0, this.christmasMode ? 'rgba(255, 246, 200, 0.32)' : 'rgba(255, 252, 230, 0.32)');
      glow.addColorStop(1, this.christmasMode ? 'rgba(34, 48, 96, 0.38)' : 'rgba(92, 42, 86, 0.22)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    }

    // 2. Coreografía de escenas navideñas y clásicas
    if (beat.scene === 'gift-box') {
      this.drawChristmasTree(ctx, 155, 488, 1.08, time);
      this.drawChristmasTree(ctx, 810, 488, 0.92, time);
      const bounce = Math.abs(Math.sin(time / 240)) * 18;
      const lidOpen = clamp((bt - 3.6) / 0.8, 0, 1);
      this.drawGiftBox(ctx, STAGE_W / 2, 378, 185, bounce, lidOpen);

      const enterT = clamp(bt / 0.75, 0, 1);
      const dx = -100 + easeOutBack(enterT) * 370;
      this.drawPuppet(imgs.doozie, dx, 496, 295, {
        speaking: true,
        energy: this.talkEnergy,
        santaHat: true,
        hatOffsetY: 0.96,
        spotlight: true,
        time,
      });
      this.drawChristmasBanner(ctx, 88, easeOutBack(clamp(bt / 0.6, 0, 1)), '¡Feliz Navidad!');
    } else if (beat.scene === 'christmas-intro') {
      this.drawChristmasTree(ctx, 130, 492, 0.98, time);
      this.drawChristmasTree(ctx, 835, 492, 0.98, time);
      const enterT = clamp(bt / 0.7, 0, 1);
      this.drawPuppet(imgs.doozie, 335, 492, 310, {
        speaking: false,
        hop: Math.abs(Math.sin(time / 300)) * 8,
        santaHat: true,
        hatOffsetY: 0.96,
        time,
      });
      this.drawPuppet(imgs.puggie, 920 - easeOutBack(enterT) * 305, 496, 245, {
        facing: -1,
        speaking: true,
        energy: this.talkEnergy,
        hop: Math.sin(enterT * Math.PI) * 90,
        spotlight: true,
        santaHat: true,
        hatOffsetY: 0.94,
        time,
      });
      if (imgReady(imgs.logo)) {
        const logoT = easeOutBack(clamp((bt - 0.35) / 0.65, 0, 1));
        if (logoT > 0) {
          ctx.save();
          ctx.translate(STAGE_W / 2, 92 + Math.sin(time / 480) * 5);
          ctx.scale(logoT, logoT);
          const lw = 275;
          const lh = (lw * imgs.logo.naturalHeight) / imgs.logo.naturalWidth;
          ctx.drawImage(imgs.logo, -lw / 2, -lh / 2, lw, lh);
          ctx.restore();
        }
      }
    } else if (beat.scene === 'christmas-tour') {
      this.drawFriendBubble(imgs.musican, imgs.notas, 230, 195, (bt - 0.8) / 0.55, time, '#e5394d', true);
      this.drawFriendBubble(imgs.cremita, imgs.fresa, 415, 162, (bt - 1.9) / 0.55, time, '#38ad5a', true);
      this.drawFriendBubble(imgs.brillo, imgs.burbujas, 600, 182, (bt - 3.0) / 0.55, time, '#ffd44d', true);
      this.drawFriendBubble(imgs.hada, imgs.flor, 765, 210, (bt - 4.1) / 0.55, time, '#ff7aa8', true);

      this.drawPuppet(imgs.doozie, 155, 515, 265, {
        speaking: true,
        energy: this.talkEnergy,
        spotlight: true,
        santaHat: true,
        hatOffsetY: 0.96,
        time,
      });
      this.drawPuppet(imgs.puggie, 815, 515, 195, {
        facing: -1,
        speaking: false,
        hop: Math.abs(Math.sin(time / 290)) * 7,
        santaHat: true,
        hatOffsetY: 0.94,
        time,
      });
    } else if (beat.scene === 'christmas-ready' || beat.scene === 'christmas-finale') {
      this.drawChristmasTree(ctx, 130, 492, 1.0, time);
      this.drawChristmasTree(ctx, 830, 492, 1.0, time);
      const isFin = beat.scene === 'christmas-finale';
      const jump = isFin ? Math.abs(Math.sin(bt * 5.2)) * 46 : Math.abs(Math.sin(time / 260)) * 10;
      this.drawPuppet(imgs.doozie, 345, 494, 325, {
        speaking: isFin,
        energy: isFin ? Math.max(this.talkEnergy, 0.55) : 0,
        hop: jump,
        spotlight: isFin,
        santaHat: true,
        hatOffsetY: 0.96,
        time,
      });
      this.drawPuppet(imgs.puggie, 615, 496, 255, {
        facing: -1,
        speaking: true,
        energy: Math.max(this.talkEnergy, 0.5),
        hop: isFin ? Math.abs(Math.sin(bt * 5.2 + 0.5)) * 52 : Math.abs(Math.sin(time / 140)) * 12,
        spotlight: true,
        santaHat: true,
        hatOffsetY: 0.94,
        time,
      });
      const childName = getSettings().childName.trim();
      const bannerText = childName ? `¡Feliz Navidad, ${childName}!` : '¡Feliz Navidad!';
      this.drawChristmasBanner(ctx, 88, 1 + Math.sin(time / 260) * 0.04, bannerText);
    } else if (beat.scene === 'living-room') {
      const enterT = clamp(bt / 0.75, 0, 1);
      const dx = -120 + easeOutBack(enterT) * 520;
      this.drawPuppet(imgs.doozie, dx, 488, 330, { speaking: true, energy: this.talkEnergy, hop: Math.sin(enterT * Math.PI) * 34, spotlight: true, time });
    } else if (beat.scene === 'both-intro') {
      const moveT = easeOutCubic(clamp(bt / 0.55, 0, 1));
      const puggieEnter = clamp(bt / 0.7, 0, 1);
      this.drawPuppet(imgs.doozie, 400 - moveT * 90, 492, 320, { speaking: false, hop: Math.abs(Math.sin(time / 320)) * 5, time });
      this.drawPuppet(imgs.puggie, 1040 - easeOutBack(puggieEnter) * 425, 495, 248, { facing: -1, speaking: true, energy: this.talkEnergy, hop: Math.sin(puggieEnter * Math.PI) * 95, spotlight: true, time });
      if (imgReady(imgs.logo)) {
        const logoT = easeOutBack(clamp((bt - 0.55) / 0.7, 0, 1));
        if (logoT > 0) {
          ctx.save();
          ctx.translate(STAGE_W / 2, 84 + Math.sin(time / 480) * 5);
          ctx.scale(logoT, logoT);
          const lw = 280;
          ctx.drawImage(imgs.logo, -lw / 2, -((lw * imgs.logo.naturalHeight) / imgs.logo.naturalWidth) / 2, lw, (lw * imgs.logo.naturalHeight) / imgs.logo.naturalWidth);
          ctx.restore();
        }
      }
    } else if (beat.scene === 'house-tour') {
      this.drawFriendBubble(imgs.musican, imgs.notas, 265, 195, (bt - 2.3) / 0.55, time, '#8c68db');
      this.drawFriendBubble(imgs.cremita, imgs.fresa, 490, 160, (bt - 3.9) / 0.55, time, '#f0718d');
      this.drawFriendBubble(imgs.brillo, imgs.burbujas, 715, 195, (bt - 5.5) / 0.55, time, '#49b8c7');
      this.drawPuppet(imgs.doozie, 170, 515, 275, { speaking: true, energy: this.talkEnergy, spotlight: true, time });
      this.drawPuppet(imgs.puggie, 800, 515, 200, { facing: -1, speaking: false, hop: Math.abs(Math.sin(time / 290)) * 7, time });
    } else if (beat.scene === 'ready') {
      this.drawPuppet(imgs.doozie, 330, 495, 328, { speaking: false, hop: Math.abs(Math.sin(time / 260)) * 8, time });
      this.drawPuppet(imgs.puggie, 625, 498, 260, { facing: -1, speaking: true, energy: this.talkEnergy, hop: Math.abs(Math.sin(time / 140)) * 12, spotlight: true, time });
    } else if (beat.scene === 'finale') {
      const jump = Math.abs(Math.sin(bt * 5.2)) * 46;
      this.drawPuppet(imgs.doozie, 345, 494, 336, { speaking: true, energy: Math.max(this.talkEnergy, 0.55), hop: jump, spotlight: true, time });
      this.drawPuppet(imgs.puggie, 615, 496, 264, { facing: -1, speaking: true, energy: Math.max(this.talkEnergy, 0.55), hop: Math.abs(Math.sin(bt * 5.2 + 0.5)) * 52, spotlight: true, time });
    }

    // 3. Luces de Navidad y copos de nieve cayendo en modo navideño!
    if (this.christmasMode) {
      this.drawHolidayLightsAndSnow(ctx, time);
    }

    // 4. Partículas y destellos
    this.particles.drawRipples(ctx);
    this.particles.drawForeground(ctx);

    if (this.totalElapsed < 0.55) {
      const openP = easeOutCubic(this.totalElapsed / 0.55);
      ctx.fillStyle = `rgba(255, 244, 250, ${1 - openP})`;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    }
    if (this.finishing) {
      const closeP = easeOutCubic(clamp(this.finishProgress, 0, 1));
      ctx.fillStyle = `rgba(255, 248, 232, ${closeP})`;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    }

    ctx.restore();
  }
}
