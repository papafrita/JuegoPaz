// Interactive 2.5D animated Welcome Cutscene featuring Doozie & Puggie
// with offline pre-rendered Spanish voices and audio-synced talking animation.
//
// Future drop-in note:
// - To replace voices with recorded/cloned show lines, simply overwrite the MP3 files in:
//   assets/sonidos/voces/bienvenida-01-doozie.mp3 ... bienvenida-05-juntos.mp3
// - To play a pre-rendered MP4 video instead of the Canvas scene, set CUSTOM_VIDEO_PATH
//   to 'video/bienvenida.mp4' after placing the file in assets/video/bienvenida.mp4.

import { asset, playMusicalNote, playSound, playSparkleChime } from './audio.js';
import { ParticleSystem } from './particles.js';

const CUSTOM_VIDEO_PATH = null; // e.g. 'video/bienvenida.mp4'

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
  notas: loadImage('objetos/notas.png'),
  fresa: loadImage('objetos/fresa.png'),
  burbujas: loadImage('objetos/burbujas.png'),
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
    this.rafId = 0;
    this.lastFrame = 0;
    this.beatIndex = -1;
    this.beatElapsed = 0;
    this.totalElapsed = 0;
    this.tapBounceUntil = 0;
    this.finishing = false;
    this.finishProgress = 0;
    this.noteCounter = 0;

    // Audio playback + real-time amplitude analyser for voice-synced talking bounce
    this.audioCtx = null;
    this.analyser = null;
    this.analyserData = null;
    this.currentAudio = null;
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
    if (this.currentAudio) {
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // Ignore media reset errors
      }
      this.currentAudio = null;
    }
  }

  isOpen() {
    return this.active;
  }

  start() {
    this.stopCurrentAudio();
    this.particles.clear();
    this.active = true;
    this.finishing = false;
    this.finishProgress = 0;
    this.beatIndex = -1;
    this.beatElapsed = 0;
    this.totalElapsed = 0;
    this.talkEnergy = 0;
    this.overlay.hidden = false;

    if (CUSTOM_VIDEO_PATH && this.videoEl) {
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
    if (index >= WELCOME_BEATS.length) {
      this.finishing = true;
      this.finishProgress = 0;
      return;
    }

    this.beatIndex = index;
    this.beatElapsed = 0;
    const beat = WELCOME_BEATS[index];

    // Update accessible caption bar
    this.captionImg.src = asset(beat.speakerImg);
    this.captionSpeaker.textContent = beat.speakerName;
    this.captionText.textContent = beat.text;

    // Beat entrance flourishes
    if (beat.chime === 'sparkle') playSparkleChime();
    else if (beat.chime) playSound(beat.chime);

    if (beat.scene === 'living-room') {
      this.particles.spawnSparkles(330, 260, 18);
    } else if (beat.scene === 'both-intro') {
      this.particles.spawnConfetti(630, 240, 26);
      this.particles.spawnEmojiBurst('huellita', 620, 290, 5, 130);
    } else if (beat.scene === 'house-tour') {
      this.particles.spawnSparkles(480, 250, 20);
    } else if (beat.scene === 'ready') {
      this.particles.spawnEmojiBurst('estrella-brillante', 590, 240, 6, 130);
    } else if (beat.scene === 'finale') {
      this.particles.spawnConfetti(480, 200, 42);
      this.particles.spawnEmojiBurst('corazon', 480, 220, 8, 150);
    }

    // Play realistic pre-rendered Spanish voice clip for this beat
    const audio = this.getAudioForBeat(beat);
    this.currentAudio = audio;
    let settled = false;
    const nextBeat = (pauseMs = 340) => {
      if (settled || !this.active || this.beatIndex !== index) return;
      settled = true;
      this.beatTimer = setTimeout(() => {
        if (this.active && this.beatIndex === index) {
          this.advanceBeat(index + 1);
        }
      }, pauseMs);
    };

    try {
      audio.currentTime = 0;
      if (this.audioCtx && this.analyser && !this.connectedSources.has(audio)) {
        const src = this.audioCtx.createMediaElementSource(audio);
        src.connect(this.analyser);
        this.connectedSources.add(audio);
      }
      audio.onended = () => nextBeat(index === WELCOME_BEATS.length - 1 ? 650 : 320);
      audio.onerror = () => nextBeat(beat.fallbackDuration * 1000);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If autoplay is ever blocked, still play through smoothly using fallback timing
          this.beatTimer = setTimeout(() => nextBeat(0), beat.fallbackDuration * 1000);
        });
      }
      // Safety ceiling so cutscene never stalls even if media stalls on an older WebView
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

    // Make tapping joyful for a 4-year-old: sparkles, hearts, musical chime, and a happy hop!
    this.tapBounceUntil = performance.now() + 520;
    this.particles.addRipple(x, y, '#ffe46b');
    this.particles.spawnSparkles(x, y, 12);
    this.particles.spawnEmojiBurst('corazon', x, y, 3, 110);
    playMusicalNote(this.noteCounter++);
  }

  finishNow() {
    if (!this.active) return;
    this.stopCurrentAudio();
    if (this.videoEl) {
      try {
        this.videoEl.pause();
      } catch {
        // Ignore
      }
    }
    cancelAnimationFrame(this.rafId);
    this.active = false;
    this.overlay.hidden = true;
    if (this.onFinish) this.onFinish();
  }

  sampleTalkEnergy(time) {
    const audioPlaying = this.currentAudio && !this.currentAudio.paused && !this.currentAudio.ended;
    if (!audioPlaying) {
      this.talkEnergy *= 0.82;
      return this.talkEnergy;
    }
    if (this.analyser && this.analyserData) {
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
    // Gentle synthetic syllable fallback if analyser reports silence
    const synthetic = 0.25 + 0.55 * Math.abs(Math.sin(time / 95)) * Math.abs(Math.cos(time / 230));
    this.talkEnergy += (synthetic - this.talkEnergy) * 0.3;
    return this.talkEnergy;
  }

  update(delta, time) {
    this.beatElapsed += delta;
    this.totalElapsed += delta;
    this.sampleTalkEnergy(time);
    this.particles.update(delta);

    // Gentle ambient sparkles during tour & finale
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
      if (this.finishProgress >= 1) {
        this.finishNow();
      }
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
    const x = (STAGE_W - w) / 2 + panX;
    const y = (STAGE_H - h) / 2 + panY;
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  drawPuppet(img, x, y, height, { facing = 1, speaking = false, energy = 0, hop = 0, tilt = 0, spotlight = false, time = 0 } = {}) {
    const ctx = this.ctx;
    if (!imgReady(img)) return;

    const now = performance.now();
    const tapLift = now < this.tapBounceUntil ? Math.sin(((this.tapBounceUntil - now) / 520) * Math.PI) * 20 : 0;
    const talkLift = speaking ? energy * 18 : 0;
    const idleBreath = Math.sin(time / 420 + x * 0.01);
    const totalLift = hop + talkLift + tapLift + Math.max(0, idleBreath) * 3;

    // Grounded soft shadow
    const shadowScale = clamp(1 - totalLift / 160, 0.55, 1.05);
    ctx.fillStyle = 'rgba(72, 34, 62, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, height * 0.34 * shadowScale, height * 0.08 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Golden spotlight sunburst behind speaking character
    if (spotlight && imgReady(imgs.rayos)) {
      ctx.save();
      ctx.translate(x, y - height * 0.52 - totalLift * 0.5);
      ctx.rotate(time / 1200);
      ctx.globalAlpha = 0.52 + energy * 0.32;
      const rw = height * 1.65;
      const rh = height * 1.15;
      ctx.drawImage(imgs.rayos, -rw / 2, -rh / 2, rw, rh);
      ctx.restore();
    }

    // Squash & stretch driven directly by live voice amplitude
    const stretchY = 1 + (speaking ? energy * 0.11 : idleBreath * 0.018);
    const squashX = 1 - (speaking ? energy * 0.07 : idleBreath * 0.015);
    const talkTilt = speaking ? Math.sin(time / 105) * (0.04 + energy * 0.08) : idleBreath * 0.025;

    ctx.save();
    ctx.translate(x, y - totalLift);
    ctx.scale(facing * squashX, stretchY);
    ctx.rotate(tilt + talkTilt);
    const w = (height * img.naturalWidth) / img.naturalHeight;
    ctx.drawImage(img, -w / 2, -height, w, height);
    ctx.restore();
  }

  drawFriendBubble(charImg, iconImg, x, y, appearT, time, accent) {
    if (appearT <= 0) return;
    const ctx = this.ctx;
    const scale = easeOutBack(clamp(appearT, 0, 1));
    const bob = Math.sin(time / 340 + x * 0.02) * 6;
    const r = 74;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);

    // Outer pastel badge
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
      const h = 112;
      const w = (h * charImg.naturalWidth) / charImg.naturalHeight;
      ctx.drawImage(charImg, -w / 2, -h / 2 + 4, w, h);
    }

    if (imgReady(iconImg)) {
      ctx.fillStyle = '#fff9df';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(r * 0.68, -r * 0.64, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.drawImage(iconImg, r * 0.68 - 17, -r * 0.64 - 17, 34, 34);
    }

    ctx.restore();
  }

  draw(time) {
    const ctx = this.ctx;
    const beat = WELCOME_BEATS[Math.max(0, this.beatIndex)] || WELCOME_BEATS[0];
    const bt = this.beatElapsed;

    ctx.save();
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);

    // 1. Cinematic backdrop per scene
    if (beat.scene === 'house-tour') {
      const zoom = 1.04 + Math.min(bt / 8, 1) * 0.14;
      const panX = Math.sin(bt * 0.45) * 28;
      this.drawBackdropCover(imgs.house3d, zoom, panX, -6);
      // Warm vignette so foreground characters pop
      const grad = ctx.createLinearGradient(0, 0, 0, STAGE_H);
      grad.addColorStop(0, 'rgba(62, 24, 72, 0.16)');
      grad.addColorStop(0.65, 'rgba(255, 232, 244, 0.08)');
      grad.addColorStop(1, 'rgba(62, 24, 72, 0.28)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    } else {
      const zoom = 1.05 + Math.sin(this.totalElapsed * 0.35) * 0.04;
      const panX = Math.cos(this.totalElapsed * 0.28) * 14;
      this.drawBackdropCover(imgs.livingRoom, zoom, panX, 0);
      // Soft sunny glow from above
      const glow = ctx.createRadialGradient(STAGE_W / 2, STAGE_H * 0.35, 30, STAGE_W / 2, STAGE_H * 0.45, 520);
      glow.addColorStop(0, 'rgba(255, 252, 230, 0.32)');
      glow.addColorStop(1, 'rgba(92, 42, 86, 0.22)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    }

    // 2. Scene choreography
    if (beat.scene === 'living-room') {
      // Doozie slides & hops in cheerfully from the left
      const enterT = clamp(bt / 0.75, 0, 1);
      const dx = -120 + easeOutBack(enterT) * 520;
      const enterHop = Math.sin(enterT * Math.PI) * 34;
      this.drawPuppet(imgs.doozie, dx, 488, 330, {
        speaking: true,
        energy: this.talkEnergy,
        hop: enterHop,
        spotlight: true,
        time,
      });
    } else if (beat.scene === 'both-intro') {
      // Doozie steps slightly left while Puggie leaps in joyfully on the right!
      const moveT = easeOutCubic(clamp(bt / 0.55, 0, 1));
      const doozieX = 400 - moveT * 90;
      const puggieEnter = clamp(bt / 0.7, 0, 1);
      const puggieX = 1040 - easeOutBack(puggieEnter) * 425;
      const puggieArc = Math.sin(puggieEnter * Math.PI) * 95;

      this.drawPuppet(imgs.doozie, doozieX, 492, 320, {
        speaking: false,
        energy: 0,
        hop: Math.abs(Math.sin(time / 320)) * 5,
        time,
      });
      this.drawPuppet(imgs.puggie, puggieX, 495, 248, {
        facing: -1,
        speaking: true,
        energy: this.talkEnergy,
        hop: puggieArc,
        spotlight: true,
        time,
      });

      // Official Spanish show logo floats gently near top center!
      if (imgReady(imgs.logo)) {
        const logoT = easeOutBack(clamp((bt - 0.55) / 0.7, 0, 1));
        if (logoT > 0) {
          ctx.save();
          ctx.translate(STAGE_W / 2, 84 + Math.sin(time / 480) * 5);
          ctx.scale(logoT, logoT);
          const lw = 280;
          const lh = (lw * imgs.logo.naturalHeight) / imgs.logo.naturalWidth;
          ctx.shadowColor = 'rgba(72, 28, 66, 0.32)';
          ctx.shadowBlur = 14;
          ctx.drawImage(imgs.logo, -lw / 2, -lh / 2, lw, lh);
          ctx.restore();
        }
      }
    } else if (beat.scene === 'house-tour') {
      // Three animated friend preview bubbles pop in right on cue with Doozie's narration!
      this.drawFriendBubble(imgs.musican, imgs.notas, 265, 195, (bt - 2.3) / 0.55, time, '#8c68db');
      this.drawFriendBubble(imgs.cremita, imgs.fresa, 490, 160, (bt - 3.9) / 0.55, time, '#f0718d');
      this.drawFriendBubble(imgs.brillo, imgs.burbujas, 715, 195, (bt - 5.5) / 0.55, time, '#49b8c7');

      // Doozie narrates cheerfully in the foreground corner while Puggie peeks happily beside her
      this.drawPuppet(imgs.doozie, 170, 515, 275, {
        speaking: true,
        energy: this.talkEnergy,
        spotlight: true,
        time,
      });
      this.drawPuppet(imgs.puggie, 800, 515, 200, {
        facing: -1,
        speaking: false,
        hop: Math.abs(Math.sin(time / 290)) * 7,
        time,
      });
    } else if (beat.scene === 'ready') {
      this.drawPuppet(imgs.doozie, 330, 495, 328, {
        speaking: false,
        hop: Math.abs(Math.sin(time / 260)) * 8,
        time,
      });
      this.drawPuppet(imgs.puggie, 625, 498, 260, {
        facing: -1,
        speaking: true,
        energy: this.talkEnergy,
        hop: Math.abs(Math.sin(time / 140)) * 12,
        spotlight: true,
        time,
      });
    } else if (beat.scene === 'finale') {
      const jump = Math.abs(Math.sin(bt * 5.2)) * 46;
      this.drawPuppet(imgs.doozie, 345, 494, 336, {
        speaking: true,
        energy: Math.max(this.talkEnergy, 0.55),
        hop: jump,
        spotlight: true,
        time,
      });
      this.drawPuppet(imgs.puggie, 615, 496, 264, {
        facing: -1,
        speaking: true,
        energy: Math.max(this.talkEnergy, 0.55),
        hop: Math.abs(Math.sin(bt * 5.2 + 0.5)) * 52,
        spotlight: true,
        time,
      });
    }

    // 3. Foreground sparkles, hearts, confetti & tap ripples
    this.particles.drawRipples(ctx);
    this.particles.drawForeground(ctx);

    // 4. Opening iris reveal (first 0.55s) or closing sparkle fade
    if (this.totalElapsed < 0.55) {
      const openP = easeOutCubic(this.totalElapsed / 0.55);
      ctx.save();
      ctx.fillStyle = `rgba(255, 244, 250, ${1 - openP})`;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.restore();
    }
    if (this.finishing) {
      const closeP = easeOutCubic(clamp(this.finishProgress, 0, 1));
      ctx.save();
      ctx.fillStyle = `rgba(255, 248, 232, ${closeP})`;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.restore();
    }

    ctx.restore();
  }
}
