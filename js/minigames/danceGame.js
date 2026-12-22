// ¡A Bailar con Musican! — Juego de Ritmo Sincronizado con Canciones!
// - 4 canciones con pistas musicales alegres (y soporte automático para MP3 locales de la serie!)
// - Flechas coreografiadas exactamente al compás (beats) de cada canción
// - Bola disco, ecualizador en vivo, poses de baile de Doozie + Puggie + Musican y cero castigos!

import { asset, playDrumBeat, playMusicalNote, playRainbowGlissando, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';
import { getSongsManifest, MusicTrackPlayer, SONGS } from '../musicEngine.js?v=20261221-songs2';
import { ParticleSystem } from '../particles.js';

const LANES = [
  { idx: 0, dir: 'left',  col: '#ff6f9c', hi: '#ffc0d6', lip: '#c93c6c', key: 'arrowleft',  alt: 'a', angle: Math.PI },
  { idx: 1, dir: 'up',    col: '#ffd44d', hi: '#fff1a6', lip: '#c79716', key: 'arrowup',    alt: 'w', angle: -Math.PI / 2 },
  { idx: 2, dir: 'down',  col: '#56d2f5', hi: '#b5eeff', lip: '#2395ba', key: 'arrowdown',  alt: 's', angle: Math.PI / 2 },
  { idx: 3, dir: 'right', col: '#b580ff', hi: '#e0c7ff', lip: '#7b45c9', key: 'arrowright', alt: 'd', angle: 0 },
];

const PRAISES = ['¡GENIAL!', '¡SÚPER!', '¡GUAU!', '¡BRAVO!', '¡ASÍ SE BAILA!'];

export class DanceMinigame {
  constructor(rootEl, { onClose }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.active = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.particles = new ParticleSystem();
    this.music = new MusicTrackPlayer();

    this.songIdx = 0;
    this.speedMode = 'normal'; // 'chill' | 'normal'
    this.scheduledCycle = -1;
    this.exactChart = null; // notas exactas sincronizadas al MP3 desde canciones.json!
    this.lastBeatSeen = -1;
    this.notes = []; // { id, beat, lane, hit }
    this.nextNoteId = 1;
    this.stars = 0;
    this.streak = 0;
    this.beatPulse = 0;
    this.padFlashUntil = [0, 0, 0, 0];
    this.danceCheerUntil = 0;
    this.activePoseLane = -1;
    this.praiseBanner = null; // { text, col, until }

    this.bgImg = new Image();
    this.bgImg.src = asset('habitaciones/boogie.jpg');
    this.doozieImg = new Image();
    this.doozieImg.src = asset('personajes/doozie.png');
    this.puggieImg = new Image();
    this.puggieImg.src = asset('personajes/puggie.png');
    this.musicanImg = new Image();
    this.musicanImg.src = asset('personajes/musican.png');

    this.buildDOM();
    this.onKeyDown = (e) => this.handleKeyDown(e);
  }

  buildDOM() {
    this.rootEl.innerHTML = `
      <div class="mg-stage dance-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Volver a la casita">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <div class="mg-top-pills dance-top-bar" role="group" aria-label="Elegir canción y velocidad del baile">
          ${SONGS.map((s, idx) => `
            <button class="mg-circle-pill" type="button" data-song-idx="${idx}" data-sound="pop" aria-pressed="${idx === 0}" aria-label="Bailar: ${s.label}" title="${s.label}">
              <img src="${asset(s.icon)}" alt="" aria-hidden="true" />
            </button>
          `).join('')}
          <span class="mg-pill-sep" aria-hidden="true"></span>
          <button class="mg-circle-pill" type="button" data-speed="chill" data-sound="pop" aria-pressed="false" aria-label="Ritmo suave" title="Suave">
            <img src="${asset('objetos/nube.png')}" alt="" aria-hidden="true" />
          </button>
          <button class="mg-circle-pill" type="button" data-speed="normal" data-sound="pop" aria-pressed="true" aria-label="Ritmo alegre" title="Alegre">
            <img src="${asset('objetos/arcoiris.png')}" alt="" aria-hidden="true" />
          </button>
        </div>

        <canvas class="mg-canvas" aria-label="Pista de baile musical sincronizada de Musican"></canvas>
      </div>
    `;

    this.canvas = this.rootEl.querySelector('.mg-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());

    this.rootEl.querySelectorAll('[data-song-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.songIdx = Number(btn.dataset.songIdx);
        this.rootEl.querySelectorAll('[data-song-idx]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.startCurrentSong(true);
      });
    });

    this.rootEl.querySelectorAll('[data-speed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.speedMode = btn.dataset.speed;
        this.rootEl.querySelectorAll('[data-speed]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.music.setSpeed(this.speedMode === 'chill' ? 0.85 : 1.0);
        if (this.exactChart) this.loadExactNotes(this.music.getCurrentBeat());
      });
    });

    this.canvas.addEventListener('pointerdown', (e) => this.handlePointer(e));
    window.addEventListener('resize', () => { if (this.active) this.resize(); });
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(320, window.innerWidth);
    this.h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  getLayout() {
    const stageH = Math.max(245, Math.min(315, this.h * 0.37));
    const boardW = Math.min(680, this.w - 36);
    const boardX = (this.w - boardW) / 2;
    const laneW = boardW / 4;
    const targetY = this.h - Math.max(82, this.h * 0.13);
    const padR = Math.min(54, Math.max(40, laneW * 0.36));
    const beatsVisible = this.speedMode === 'chill' ? 4.4 : 3.6;
    const pxPerBeat = (targetY - stageH) / beatsVisible;
    return { stageH, boardX, boardW, laneW, targetY, padR, beatsVisible, pxPerBeat };
  }

  async startCurrentSong(announce = false) {
    const song = SONGS[this.songIdx];
    this.notes = [];
    this.scheduledCycle = -1;
    this.exactChart = null;
    this.lastBeatSeen = -1;
    this.streak = 0;
    this.praiseBanner = null;
    this.music.start(song, {
      speedMultiplier: this.speedMode === 'chill' ? 0.85 : 1.0,
      useLead: true,
      volume: 0.78,
      onBeat: () => {
        this.beatPulse = 1;
      },
    });
    const manifest = await getSongsManifest();
    if (!this.active || SONGS[this.songIdx] !== song) return;
    const chart = manifest?.charts?.[song.id];
    if (chart && Array.isArray(chart.notes) && chart.notes.length > 0) {
      this.exactChart = chart;
      this.loadExactNotes(0);
    } else {
      this.scheduleAhead(0);
    }
    if (announce) {
      playSparkleChime();
      say(`¡A bailar con ${song.label}! Toca las flechas cuando lleguen a los círculos.`);
    }
  }

  loadExactNotes(fromBeat = 0) {
    if (!this.exactChart) return;
    const raw = this.exactChart.notes;
    this.notes = [];
    raw.forEach(([beat, lane], idx) => {
      if (beat < fromBeat + 0.5) return;
      if (this.speedMode === 'chill' && idx % 2 === 1) return;
      this.notes.push({ id: this.nextNoteId++, beat, lane, hit: false });
    });
  }

  scheduleAhead(currentBeat) {
    if (this.exactChart) {
      // Si el MP3 volvió al principio (loop), recargar todas las notas sincronizadas!
      if (currentBeat < this.lastBeatSeen - 4) {
        this.loadExactNotes(0);
      }
      this.lastBeatSeen = currentBeat;
      return;
    }
    const song = SONGS[this.songIdx];
    const cycleLen = 16;
    const targetCycle = Math.floor((currentBeat + 10) / cycleLen);

    while (this.scheduledCycle < targetCycle) {
      this.scheduledCycle += 1;
      const baseBeat = this.scheduledCycle * cycleLen + 4;
      const pattern = song.dancePattern;
      for (let i = 0; i < pattern.length; i++) {
        if (this.speedMode === 'chill' && i % 2 === 1 && pattern.length > 8) continue;
        const item = pattern[i];
        this.notes.push({
          id: this.nextNoteId++,
          beat: baseBeat + item.beat,
          lane: item.lane,
          hit: false,
        });
      }
    }
  }

  hitLane(laneIdx) {
    const now = performance.now();
    const { boardX, laneW, targetY, pxPerBeat } = this.getLayout();
    const cx = boardX + laneIdx * laneW + laneW / 2;
    const currentBeat = this.music.getCurrentBeat();
    this.padFlashUntil[laneIdx] = now + 260;
    this.activePoseLane = laneIdx;

    // Ventana generosa pensada para 4 años (±0.72 beats alrededor del círculo)
    let bestNote = null;
    let bestDiff = 0.78;
    for (const n of this.notes) {
      if (n.lane !== laneIdx || n.hit) continue;
      const diff = Math.abs(n.beat - currentBeat);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestNote = n;
      }
    }

    const lane = LANES[laneIdx];
    if (bestNote) {
      bestNote.hit = true;
      this.stars += 1;
      this.streak += 1;
      this.danceCheerUntil = now + 950;
      playMusicalNote(laneIdx * 2);

      const praise = PRAISES[(this.stars - 1) % PRAISES.length];
      this.praiseBanner = { text: praise, col: lane.col, until: now + 760 };

      if (this.stars % 6 === 0) {
        playSound('celebracion');
        playRainbowGlissando();
        this.particles.spawnConfetti(this.w / 2, this.h * 0.28, 34);
      } else {
        playSound('pop');
      }
      this.particles.spawnSparkles(cx, targetY, 20, [lane.col, lane.hi, '#ffffff', '#ffe56b']);
      this.particles.spawnEmojiBurst('estrella-brillante', cx, targetY - 24, 3, 180);
    } else {
      // Toque libre sin error ni castigo
      playDrumBeat();
      this.particles.spawnSparkles(cx, targetY, 8, [lane.col, '#ffffff']);
      this.danceCheerUntil = now + 380;
    }
  }

  handlePointer(event) {
    if (!this.active) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const { boardX, boardW, laneW, stageH } = this.getLayout();
    if (y >= stageH - 20 && x >= boardX - 24 && x <= boardX + boardW + 24) {
      const idx = Math.max(0, Math.min(3, Math.floor((x - boardX) / laneW)));
      this.hitLane(idx);
    }
  }

  handleKeyDown(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    const lane = LANES.find((l) => l.key === k || l.alt === k);
    if (lane) {
      e.preventDefault();
      this.hitLane(lane.idx);
    }
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.stars = 0;
    this.resize();
    this.lastTime = performance.now();
    document.addEventListener('keydown', this.onKeyDown);
    this.startCurrentSong(false);
    say(`¡A bailar con Musican! Toca los botones de colores al ritmo de ${SONGS[this.songIdx].label}.`);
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

  drawArrowShape(ctx, x, y, r, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(r * 0.56, 0);
    ctx.lineTo(-r * 0.14, -r * 0.52);
    ctx.lineTo(-r * 0.14, -r * 0.22);
    ctx.lineTo(-r * 0.54, -r * 0.22);
    ctx.lineTo(-r * 0.54, r * 0.22);
    ctx.lineTo(-r * 0.14, r * 0.22);
    ctx.lineTo(-r * 0.14, r * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  loop(time) {
    if (!this.active) return;
    const delta = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;

    this.music.update(delta);
    this.beatPulse *= Math.exp(-delta * 8);
    const currentBeat = this.music.getCurrentBeat();
    this.scheduleAhead(currentBeat);

    // Limpiar notas ya golpeadas o muy pasadas
    this.notes = this.notes.filter((n) => !n.hit && n.beat > currentBeat - 1.4);

    this.particles.update(delta);
    this.render(time, currentBeat);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  render(time, currentBeat) {
    const ctx = this.ctx;
    const now = performance.now();
    ctx.clearRect(0, 0, this.w, this.h);

    // 1. Fondo disco vibrante
    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const s = Math.max(this.w / this.bgImg.naturalWidth, this.h / this.bgImg.naturalHeight);
      const dw = this.bgImg.naturalWidth * s;
      const dh = this.bgImg.naturalHeight * s;
      ctx.drawImage(this.bgImg, (this.w - dw) / 2, (this.h - dh) / 2, dw, dh);
      ctx.fillStyle = 'rgba(32, 16, 58, 0.34)';
      ctx.fillRect(0, 0, this.w, this.h);
    } else {
      ctx.fillStyle = '#382159';
      ctx.fillRect(0, 0, this.w, this.h);
    }

    // Luces disco barridas al ritmo
    const beamCols = ['rgba(255,228,107,0.22)', 'rgba(117,232,255,0.20)', 'rgba(255,128,192,0.22)'];
    for (let i = 0; i < 3; i++) {
      const sweep = Math.sin(currentBeat * 0.65 + i * 2.1) * 185;
      ctx.fillStyle = beamCols[i];
      ctx.beginPath();
      ctx.moveTo(this.w * (0.25 + i * 0.25), 0);
      ctx.lineTo(this.w * (0.14 + i * 0.3) + sweep, this.h);
      ctx.lineTo(this.w * (0.36 + i * 0.3) + sweep, this.h);
      ctx.closePath();
      ctx.fill();
    }

    const { stageH, boardX, boardW, laneW, targetY, padR, pxPerBeat } = this.getLayout();

    // Ecualizador luminoso al ritmo en el escenario
    const eqBars = 16;
    const eqW = boardW * 0.92;
    const eqX = boardX + (boardW - eqW) / 2;
    const eqCols = ['#ff6f9c', '#ffd44d', '#56d2f5', '#b580ff'];
    for (let i = 0; i < eqBars; i++) {
      const hBar = 18 + Math.abs(Math.sin(currentBeat * 1.4 + i * 0.6)) * 55 + this.beatPulse * 38;
      ctx.fillStyle = `${eqCols[i % eqCols.length]}66`;
      ctx.beginPath();
      ctx.roundRect(eqX + (eqW / eqBars) * i, stageH - hBar - 4, eqW / eqBars - 6, hBar, 6);
      ctx.fill();
    }

    // Bola disco giratoria arriba a la derecha
    const ballX = this.w - 64;
    const ballY = 128;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ballX, 0);
    ctx.lineTo(ballX, ballY - 26);
    ctx.stroke();
    const bg = ctx.createRadialGradient(ballX - 8, ballY - 8, 4, ballX, ballY, 28);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.5, '#d4e8ff');
    bg.addColorStop(1, '#8c7ae6');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(ballX, ballY, 26 + this.beatPulse * 4, 0, Math.PI * 2);
    ctx.fill();

    // 2. Bailarines en el escenario (Puggie, Doozie, Musican) reaccionando a cada dirección!
    const cheering = now < this.danceCheerUntil;
    const poseOffset = cheering
      ? (this.activePoseLane === 0 ? -16 : this.activePoseLane === 3 ? 16 : 0)
      : 0;
    const poseJump = cheering && this.activePoseLane === 1 ? 26 : 0;
    const poseSquash = cheering && this.activePoseLane === 2 ? 0.9 : 1;

    const maxDancerH = Math.max(105, stageH - 112);
    const dancers = [
      { img: this.puggieImg, x: this.w * 0.33, h: maxDancerH * 0.78, phase: 0.4 },
      { img: this.doozieImg, x: this.w * 0.50, h: maxDancerH * 1.0,  phase: 0 },
      { img: this.musicanImg, x: this.w * 0.67, h: maxDancerH * 0.9,  phase: 1.1 },
    ];
    for (const d of dancers) {
      if (!d.img.complete || !d.img.naturalWidth) continue;
      const beatHop = Math.abs(Math.sin(currentBeat * Math.PI + d.phase)) * 16 + this.beatPulse * 12;
      const tilt = Math.sin(currentBeat * Math.PI * 0.5 + d.phase) * (cheering ? 0.16 : 0.08);
      const dw = (d.h * d.img.naturalWidth) / d.img.naturalHeight;
      ctx.save();
      ctx.translate(d.x + poseOffset, stageH - 6 - beatHop - poseJump);
      ctx.rotate(tilt);
      ctx.scale(1 / poseSquash, poseSquash);
      ctx.drawImage(d.img, -dw / 2, -d.h, dw, d.h);
      ctx.restore();
    }

    // 3. Pista de 4 carriles luminosos
    ctx.save();
    ctx.fillStyle = 'rgba(34, 18, 66, 0.52)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(boardX, stageH, boardW, this.h - stageH - 14, 34);
    ctx.fill();
    ctx.stroke();

    // Líneas horizontales de compás sincronizadas con la música
    const firstGridBeat = Math.floor(currentBeat);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)';
    ctx.lineWidth = 2;
    for (let b = firstGridBeat; b < currentBeat + 6; b++) {
      const gy = targetY - (b - currentBeat) * pxPerBeat;
      if (gy > stageH + 10 && gy < targetY + 40) {
        ctx.beginPath();
        ctx.moveTo(boardX + 16, gy);
        ctx.lineTo(boardX + boardW - 16, gy);
        ctx.stroke();
      }
    }

    // Carriles y círculos objetivo
    for (let i = 0; i < 4; i++) {
      const lane = LANES[i];
      const cx = boardX + i * laneW + laneW / 2;
      if (i > 0) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(boardX + i * laneW, stageH + 14);
        ctx.lineTo(boardX + i * laneW, this.h - 24);
        ctx.stroke();
      }

      const flash = now < this.padFlashUntil[i];
      const r = padR * (flash ? 1.14 : 1 + this.beatPulse * 0.05);
      ctx.fillStyle = flash ? lane.hi : 'rgba(255, 255, 255, 0.18)';
      ctx.strokeStyle = lane.col;
      ctx.lineWidth = flash ? 8 : 6;
      ctx.beginPath();
      ctx.arc(cx, targetY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, targetY, r + 4, 0, Math.PI * 2);
      ctx.stroke();

      this.drawArrowShape(ctx, cx, targetY, r * 0.72, lane.angle, flash ? '#ffffff' : lane.hi);
    }

    // 4. Flechas cayendo al ritmo exacto de la canción
    for (const note of this.notes) {
      const y = targetY - (note.beat - currentBeat) * pxPerBeat;
      if (y < stageH - 24 || y > this.h + 30) continue;

      const lane = LANES[note.lane];
      const cx = boardX + note.lane * laneW + laneW / 2;
      const r = padR * 0.84;
      const near = Math.abs(note.beat - currentBeat) < 0.55;

      if (near) {
        const g = ctx.createRadialGradient(cx, y, r * 0.35, cx, y, r * 1.75);
        g.addColorStop(0, `${lane.hi}ee`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, y, r * 1.75, 0, Math.PI * 2);
        ctx.fill();
      }

      const og = ctx.createRadialGradient(cx - r * 0.3, y - r * 0.3, r * 0.1, cx, y, r);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.45, lane.hi);
      og.addColorStop(1, lane.col);
      ctx.fillStyle = og;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(cx, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      this.drawArrowShape(ctx, cx, y, r * 0.66, lane.angle, '#ffffff');
    }
    ctx.restore();

    // 5. Cartelito alegre de celebración al acertar
    if (this.praiseBanner && now < this.praiseBanner.until) {
      const t = 1 - (this.praiseBanner.until - now) / 760;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t * 0.85);
      ctx.translate(this.w / 2, stageH + 46 - t * 28);
      const sc = 0.85 + Math.sin(Math.min(1, t * 3) * Math.PI * 0.5) * 0.25;
      ctx.scale(sc, sc);
      ctx.font = "900 34px 'Doozie', ui-rounded, sans-serif";
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.strokeText(this.praiseBanner.text, 0, 0);
      ctx.fillStyle = this.praiseBanner.col;
      ctx.fillText(this.praiseBanner.text, 0, 0);
      ctx.restore();
    }

    // 6. Contador de estrellas en la esquina superior derecha
    const shownStars = Math.min(8, this.stars);
    for (let s = 0; s < shownStars; s++) {
      const sx = this.w - 38 - s * 34;
      const sy = 42;
      ctx.fillStyle = '#ffe45c';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let p = 0; p < 10; p++) {
        const rad = p % 2 === 0 ? 14 : 6.5;
        const a = (p * Math.PI) / 5 - Math.PI / 2;
        if (p === 0) ctx.moveTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad);
        else ctx.lineTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    this.particles.drawForeground(ctx);
  }
}
