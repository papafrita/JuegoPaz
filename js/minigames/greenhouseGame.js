// El Invernadero Mágico de Hada Canina — Invernadero real con mesones, tierra, pasto, insectos y herramientas animadas!
// Reglas claras paso a paso: 1) Elige semilla y planta -> 2) Elige regadera (se inclina y riega!) ->
// 3) Elige sol mágico (brilla sobre la maceta!) -> 4) Cosecha tu flor o fruta en la canasta!

import { asset, playBeeBuzz, playMusicalNote, playRainbowGlissando, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';
import { ParticleSystem } from '../particles.js';

const SEEDS = [
  { id: 'flor',    icon: 'flor',    name: 'flor mágica', color: '#ff7fb8', stem: '#4eb85c', packet: '#ffd1e8' },
  { id: 'tulipan', icon: 'tulipan', name: 'tulipán',     color: '#ff8a6b', stem: '#44ad55', packet: '#ffe0cc' },
  { id: 'fresa',   icon: 'fresa',   name: 'fresa dulce', color: '#f55d78', stem: '#48b352', packet: '#ffd4dc' },
  { id: 'sandia',  icon: 'sandia',  name: 'sandía',      color: '#5ec96e', stem: '#3b9948', packet: '#d8f7d9' },
  { id: 'uvas',    icon: 'uvas',    name: 'uvitas',      color: '#a372f2', stem: '#4da857', packet: '#eadbff' },
  { id: 'manzana', icon: 'manzana', name: 'manzanita',   color: '#ff5e5e', stem: '#429e4f', packet: '#ffe2d6' },
];

export class GreenhouseMinigame {
  constructor(rootEl, { onClose }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.active = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.particles = new ParticleSystem();

    this.selectedTool = { kind: 'seed', seed: SEEDS[0] }; // 'seed' | 'water' | 'sun'
    this.pointer = { x: -200, y: -200, inside: false };
    this.hintPulseKind = null; // 'seed' | 'water' | 'sun' | null
    this.hintPulseUntil = 0;

    this.pots = Array.from({ length: 4 }, (_, i) => ({
      idx: i,
      seed: null,
      stage: 0, // 0=vacía, 1=semilla plantada, 2=brote regado, 3=flor/fruta lista!
      popScale: 1,
      shakeUntil: 0,
    }));

    // Animaciones activas de herramientas sobre macetas (regadera inclinandose, sol brillando, semillas cayendo)
    this.toolAnims = []; // { kind: 'water'|'sun'|'seed', potIdx, start, duration, seed }
    this.flyingHarvest = []; // { icon, sx, sy, ex, ey, start, duration }
    this.harvested = [];
    this.hadaHappyUntil = 0;

    // Insectos vivos en el invernadero!
    this.butterflies = [
      { x: 260, y: 180, phase: 0, col: '#ff8ec8', col2: '#ffe46b', speed: 0.9 },
      { x: 720, y: 210, phase: 2.3, col: '#7ae8ff', col2: '#c9a6ff', speed: 1.15 },
    ];
    this.bee = { x: 480, y: 260, phase: 0, targetPot: -1 };
    this.ladybug = { x: 180, dir: 1, speed: 34 };
    this.snail = { x: 240, dir: 1, speed: 16, hideUntil: 0 };
    this.ants = Array.from({ length: 5 }, (_, i) => ({
      x: 520 + i * 26,
      dir: -1,
      speed: 28,
      hasLeaf: i % 2 === 0,
    }));
    this.wormPeek = 0;

    this.bgImg = new Image();
    this.bgImg.src = asset('habitaciones/puppy-patch.jpg');
    this.hadaImg = new Image();
    this.hadaImg.src = asset('personajes/hada-canina.png');
    this.wateringCanImg = new Image();
    this.wateringCanImg.src = asset('objetos/props3d/watering-can.png');
    this.sunImg = new Image();
    this.sunImg.src = asset('objetos/sol.png');
    this.objCache = new Map();

    this.buildDOM();
  }

  getObjImg(icon) {
    if (!this.objCache.has(icon)) {
      const img = new Image();
      img.src = asset(`objetos/${icon}.png`);
      this.objCache.set(icon, img);
    }
    return this.objCache.get(icon);
  }

  buildDOM() {
    this.rootEl.innerHTML = `
      <div class="mg-stage greenhouse-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Volver al jardín">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <div class="gh-bottom-bar" role="group" aria-label="Semillas y herramientas del invernadero">
          ${SEEDS.map((s, idx) => `
            <button class="mg-circle-pill gh-seed-btn" type="button" data-seed="${s.id}" data-sound="pop" aria-pressed="${idx === 0}" aria-label="Semilla de ${s.name}" title="Semilla: ${s.name}">
              <img src="${asset(`objetos/${s.icon}.png`)}" alt="" aria-hidden="true" />
            </button>
          `).join('')}
          <span class="mg-pill-sep" aria-hidden="true"></span>
          <button class="mg-circle-pill gh-tool-water" type="button" data-tool="water" data-sound="pop" aria-pressed="false" aria-label="Regadera mágica para regar las macetas" title="Regadera">
            <img src="${asset('objetos/props3d/watering-can.png')}" alt="" aria-hidden="true" />
          </button>
          <button class="mg-circle-pill gh-tool-sun" type="button" data-tool="sun" data-sound="pop" aria-pressed="false" aria-label="Sol mágico para hacer florecer" title="Sol mágico">
            <img src="${asset('objetos/sol.png')}" alt="" aria-hidden="true" />
          </button>
        </div>

        <canvas class="mg-canvas" aria-label="Invernadero mágico con macetas, semillas, regadera, sol e insectos"></canvas>
      </div>
    `;

    this.canvas = this.rootEl.querySelector('.mg-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());

    const clearPressed = () => {
      this.rootEl.querySelectorAll('.mg-circle-pill').forEach((b) => {
        b.setAttribute('aria-pressed', 'false');
        b.classList.remove('gh-pulse-hint');
      });
    };

    this.rootEl.querySelectorAll('[data-seed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const seed = SEEDS.find((s) => s.id === btn.dataset.seed);
        this.selectedTool = { kind: 'seed', seed };
        clearPressed();
        btn.setAttribute('aria-pressed', 'true');
        say(`¡Semillitas de ${seed.name}! Toca una maceta vacía para plantarlas.`);
      });
    });

    this.rootEl.querySelectorAll('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedTool = { kind: btn.dataset.tool };
        clearPressed();
        btn.setAttribute('aria-pressed', 'true');
        say(btn.dataset.tool === 'water'
          ? '¡Regadera lista! Toca una maceta con semillas para regarla.'
          : '¡Sol mágico listo! Toca un brote verde para que florezca.');
      });
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
      this.pointer.inside = true;
    });
    this.canvas.addEventListener('pointerleave', () => { this.pointer.inside = false; });
    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
      this.pointer.inside = true;
      this.handlePointer(this.pointer.x, this.pointer.y);
    });
    window.addEventListener('resize', () => { if (this.active) this.resize(); });
  }

  pulseHintButton(kind) {
    this.rootEl.querySelectorAll('.mg-circle-pill').forEach((b) => b.classList.remove('gh-pulse-hint'));
    if (kind === 'seed') {
      this.rootEl.querySelectorAll('[data-seed]').forEach((b) => b.classList.add('gh-pulse-hint'));
    } else if (kind === 'water') {
      this.rootEl.querySelector('[data-tool="water"]')?.classList.add('gh-pulse-hint');
    } else if (kind === 'sun') {
      this.rootEl.querySelector('[data-tool="sun"]')?.classList.add('gh-pulse-hint');
    }
    clearTimeout(this._hintTimer);
    this._hintTimer = setTimeout(() => {
      this.rootEl.querySelectorAll('.mg-circle-pill').forEach((b) => b.classList.remove('gh-pulse-hint'));
    }, 2600);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(320, window.innerWidth);
    this.h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  getBenchAndPots() {
    const benchY = this.h * 0.65;
    const spanW = Math.min(920, this.w * 0.84);
    const startX = (this.w - spanW) / 2;
    const potW = Math.min(132, spanW * 0.185);
    const potH = potW * 0.84;
    const positions = this.pots.map((pot, i) => ({
      pot,
      x: startX + spanW * (0.16 + i * 0.23),
      y: benchY + 6,
      w: potW,
      h: potH,
    }));
    return { benchY, positions, startX, spanW };
  }

  handlePointer(x, y) {
    if (!this.active) return;
    const now = performance.now();

    // 1. Tocar la abejita, mariposas o el caracolito del piso para jugar!
    if (Math.hypot(x - this.bee.x, y - this.bee.y) < 48) {
      playBeeBuzz();
      this.particles.spawnSparkles(this.bee.x, this.bee.y, 14, ['#ffe866', '#ffffff']);
      return;
    }
    for (const bf of this.butterflies) {
      if (Math.hypot(x - bf.x, y - bf.y) < 46) {
        playSparkleChime();
        this.particles.spawnSparkles(bf.x, bf.y, 14, [bf.col, bf.col2, '#ffffff']);
        return;
      }
    }
    const { benchY } = this.getBenchAndPots();
    const snailY = benchY + (this.h - benchY) * 0.56;
    if (Math.hypot(x - this.snail.x, y - snailY) < 46) {
      this.snail.hideUntil = now + 1100;
      playMusicalNote(2);
      this.particles.spawnSparkles(this.snail.x, snailY - 12, 12, ['#a8f59a', '#ffe866', '#ffffff']);
      return;
    }

    // 2. Tocar macetas
    const { positions } = this.getBenchAndPots();
    for (const p of positions) {
      if (Math.abs(x - p.x) < p.w * 0.8 && y >= p.y - p.h * 2.4 && y <= p.y + p.h * 0.65) {
        this.interactWithPot(p.pot, p.x, p.y, now);
        return;
      }
    }

    playSound('toque');
    this.particles.spawnSparkles(x, y, 8, ['#a8f59a', '#ffe866', '#ffffff']);
  }

  interactWithPot(pot, px, py, now) {
    // Evitar doble acción mientras una herramienta está animándose en esa maceta
    if (this.toolAnims.some((a) => a.potIdx === pot.idx)) return;

    // PASO 4: Si ya floreció -> ¡COSECHAR! (funciona con cualquier herramienta)
    if (pot.stage === 3 && pot.seed) {
      const icon = pot.seed.icon;
      const harvestedName = pot.seed.name;
      this.flyingHarvest.push({
        icon,
        sx: px,
        sy: py - 125,
        ex: this.w - 115,
        ey: 82,
        start: now,
        duration: 680,
      });
      setTimeout(() => {
        this.harvested.push(icon);
        if (this.harvested.length > 10) this.harvested.shift();
      }, 620);

      this.hadaHappyUntil = now + 2200;
      playSound('celebracion');
      playRainbowGlissando();
      this.particles.spawnConfetti(px, py - 120, 28);
      this.particles.spawnEmojiBurst(icon, px, py - 110, 4, 180);
      pot.seed = null;
      pot.stage = 0;
      pot.popScale = 0.78;
      say(`¡Cosechaste ${harvestedName}! ¡Qué rico crece tu invernadero!`);
      return;
    }

    // PASO 1: Maceta vacía -> requiere elegir una SEMILLA
    if (pot.stage === 0) {
      if (this.selectedTool.kind !== 'seed') {
        pot.shakeUntil = now + 420;
        playSound('toque');
        this.pulseHintButton('seed');
        say('¡La maceta está vacía! Elige primero una semillita abajo para plantar.');
        return;
      }
      const seed = this.selectedTool.seed;
      pot.seed = seed;
      this.toolAnims.push({ kind: 'seed', potIdx: pot.idx, start: now, duration: 650, seed });
      playSound('dulces');
      playMusicalNote(1);
      setTimeout(() => {
        if (!this.active) return;
        pot.stage = 1;
        pot.popScale = 1.24;
        this.particles.spawnSparkles(px, py - 54, 14, ['#d4a46a', '#8ce678', '#ffffff']);
      }, 420);
      say(`¡Plantaste ${seed.name}! Ahora elige la regadera para darle agüita.`);
      return;
    }

    // PASO 2: Semilla plantada -> requiere REGADERA
    if (pot.stage === 1) {
      if (this.selectedTool.kind !== 'water') {
        pot.shakeUntil = now + 420;
        playSound('toque');
        this.pulseHintButton('water');
        say('¡Tu semillita tiene sed! Elige la regadera abajo para regarla.');
        return;
      }
      this.toolAnims.push({ kind: 'water', potIdx: pot.idx, start: now, duration: 1150, seed: pot.seed });
      playSound('agua-regar');
      setTimeout(() => {
        if (!this.active) return;
        pot.stage = 2;
        pot.popScale = 1.28;
        playSparkleChime();
        this.particles.spawnSparkles(px, py - 90, 18, ['#8ce8ff', '#a8f59a', '#ffffff']);
        say(`¡Mira cómo brotó tu ${pot.seed.name}! Ahora elige el sol mágico para que florezca.`);
      }, 820);
      return;
    }

    // PASO 3: Brote verde -> requiere SOL MÁGICO
    if (pot.stage === 2) {
      if (this.selectedTool.kind !== 'sun') {
        pot.shakeUntil = now + 420;
        playSound('toque');
        this.pulseHintButton('sun');
        say('¡Qué lindo brote! Ahora elige el sol mágico abajo para que crezca grande.');
        return;
      }
      this.toolAnims.push({ kind: 'sun', potIdx: pot.idx, start: now, duration: 1200, seed: pot.seed });
      playRainbowGlissando();
      setTimeout(() => {
        if (!this.active) return;
        pot.stage = 3;
        pot.popScale = 1.34;
        this.hadaHappyUntil = performance.now() + 2000;
        playSparkleChime();
        this.particles.spawnSparkles(px, py - 125, 24, ['#ffe866', '#fff8c4', pot.seed.color, '#ffffff']);
        say(`¡Guau! ¡El sol mágico hizo crecer tu ${pot.seed.name}! ¡Tócala para cosecharla!`);
      }, 860);
    }
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.resize();
    this.lastTime = performance.now();
    say('¡Bienvenida al invernadero de Hada Canina! Elige una semilla, planta, riega con la regadera y dale sol mágico.');
    this.loop(performance.now());
  }

  close() {
    if (!this.active) return;
    this.active = false;
    cancelAnimationFrame(this.rafId);
    this.rootEl.hidden = true;
    if (this.onClose) this.onClose();
  }

  loop(time) {
    if (!this.active) return;
    const delta = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;
    const now = performance.now();

    for (const p of this.pots) {
      p.popScale += (1 - p.popScale) * Math.min(1, delta * 10);
    }

    // Actualizar animaciones de herramientas + partículas de agua/sol
    const { positions, benchY } = this.getBenchAndPots();
    for (let i = this.toolAnims.length - 1; i >= 0; i--) {
      const a = this.toolAnims[i];
      const prog = (now - a.start) / a.duration;
      const pos = positions[a.potIdx];
      if (pos) {
        if (a.kind === 'water' && prog > 0.18 && prog < 0.82 && Math.random() < 0.55) {
          this.particles.spawnWaterDrops(pos.x + 28, pos.y - 125, 2);
        } else if (a.kind === 'sun' && prog > 0.15 && prog < 0.85 && Math.random() < 0.35) {
          this.particles.spawnSparkles(pos.x + (Math.random() - 0.5) * 60, pos.y - 95, 2, ['#ffe866', '#fff6bd']);
        }
      }
      if (prog >= 1) this.toolAnims.splice(i, 1);
    }

    // Limpiar cosechas voladoras terminadas
    this.flyingHarvest = this.flyingHarvest.filter((fh) => now - fh.start < fh.duration);

    // Animar insectos vivos (mariposas, abeja y chinita/mariquita sobre el mesón!)
    this.butterflies.forEach((bf, idx) => {
      bf.phase += delta * bf.speed;
      bf.x = this.w * (0.25 + idx * 0.5) + Math.sin(bf.phase * 1.1) * (this.w * 0.22);
      bf.y = 145 + idx * 45 + Math.cos(bf.phase * 1.7) * 48;
    });

    const bloomed = positions.filter((p) => p.pot.stage === 3);
    this.bee.phase += delta * 2.2;
    const beeGoalX = bloomed.length ? bloomed[0].x + Math.sin(this.bee.phase) * 48 : this.w * 0.55 + Math.sin(this.bee.phase * 0.5) * 180;
    const beeGoalY = bloomed.length ? bloomed[0].y - 165 + Math.cos(this.bee.phase * 1.4) * 18 : 220 + Math.cos(this.bee.phase) * 32;
    this.bee.x += (beeGoalX - this.bee.x) * Math.min(1, delta * 3);
    this.bee.y += (beeGoalY - this.bee.y) * Math.min(1, delta * 3);

    this.ladybug.x += this.ladybug.dir * this.ladybug.speed * delta;
    if (this.ladybug.x > this.w - 80) this.ladybug.dir = -1;
    if (this.ladybug.x < 80) this.ladybug.dir = 1;

    if (now > this.snail.hideUntil) {
      this.snail.x += this.snail.dir * this.snail.speed * delta;
      if (this.snail.x > this.w * 0.72) this.snail.dir = -1;
      if (this.snail.x < this.w * 0.16) this.snail.dir = 1;
    }
    for (const ant of this.ants) {
      ant.x += ant.dir * ant.speed * delta;
      if (ant.x < -30) ant.x = this.w + 30;
    }
    this.wormPeek = Math.sin(time / 700) * 0.5 + 0.5;

    this.particles.update(delta);
    this.render(time, benchY, positions);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  drawButterfly(ctx, bf, time) {
    const flap = Math.abs(Math.sin(time / 85 + bf.phase)) * 0.75 + 0.25;
    ctx.save();
    ctx.translate(bf.x, bf.y);
    ctx.fillStyle = bf.col;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-12 * flap, -5, 13 * flap, 10, -0.3, 0, Math.PI * 2);
    ctx.ellipse(12 * flap, -5, 13 * flap, 10, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bf.col2;
    ctx.beginPath();
    ctx.ellipse(-9 * flap, 7, 9 * flap, 7, 0.3, 0, Math.PI * 2);
    ctx.ellipse(9 * flap, 7, 9 * flap, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4c324a';
    ctx.beginPath();
    ctx.ellipse(0, 2, 3, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBee(ctx, time) {
    const wing = Math.sin(time / 35) * 0.35;
    ctx.save();
    ctx.translate(this.bee.x, this.bee.y);
    // Alitas
    ctx.fillStyle = 'rgba(230, 250, 255, 0.86)';
    ctx.save();
    ctx.rotate(-0.4 + wing);
    ctx.beginPath(); ctx.ellipse(-5, -12, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.rotate(0.4 - wing);
    ctx.beginPath(); ctx.ellipse(5, -12, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Cuerpo amarillo con rayitas
    ctx.fillStyle = '#ffd93b';
    ctx.strokeStyle = '#4a3214';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4a3214';
    ctx.fillRect(-5, -9, 3.5, 18);
    ctx.fillRect(2, -9, 3.5, 18);
    ctx.beginPath();
    ctx.arc(-8, -2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawLadybug(ctx, benchY) {
    const lx = this.ladybug.x;
    const ly = benchY + 62;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.scale(this.ladybug.dir, 1);
    ctx.fillStyle = '#eb445a';
    ctx.strokeStyle = '#381e24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 11, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cabecita y puntitos
    ctx.fillStyle = '#381e24';
    ctx.beginPath(); ctx.arc(10, -2, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-4, -5, 2, 0, Math.PI * 2); ctx.arc(2, -7, 2, 0, Math.PI * 2); ctx.arc(0, -3, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  render(time, benchY, positions) {
    const ctx = this.ctx;
    const now = performance.now();
    ctx.clearRect(0, 0, this.w, this.h);

    // 1. Fondo real de invernadero acristalado mirando hacia el jardín
    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const s = Math.max(this.w / this.bgImg.naturalWidth, this.h / this.bgImg.naturalHeight);
      const dw = this.bgImg.naturalWidth * s;
      const dh = this.bgImg.naturalHeight * s;
      ctx.drawImage(this.bgImg, (this.w - dw) / 2, (this.h - dh) / 2, dw, dh);
    }
    const glassGrad = ctx.createLinearGradient(0, 0, 0, this.h);
    glassGrad.addColorStop(0, 'rgba(220, 255, 240, 0.45)');
    glassGrad.addColorStop(0.55, 'rgba(255, 253, 232, 0.24)');
    glassGrad.addColorStop(1, 'rgba(182, 234, 162, 0.52)');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(0, 0, this.w, this.h);

    // Rayos de sol diagonales entrando por el techo de cristal
    ctx.save();
    ctx.fillStyle = 'rgba(255, 250, 200, 0.16)';
    for (let r = 0; r < 3; r++) {
      const rx = this.w * (0.12 + r * 0.32);
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 110, 0);
      ctx.lineTo(rx - 40, benchY);
      ctx.lineTo(rx - 150, benchY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Estructura de arcos de madera verde-menta del invernadero + enredaderas colgantes
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    const arches = 3;
    const archW = this.w / arches;
    for (let i = 0; i < arches; i++) {
      const ax = i * archW;
      ctx.beginPath();
      ctx.moveTo(ax, benchY);
      ctx.lineTo(ax, 110);
      ctx.quadraticCurveTo(ax + archW / 2, -24, ax + archW, 110);
      ctx.lineTo(ax + archW, benchY);
      ctx.stroke();
    }
    // Enredadera superior con hojitas verdes
    for (let i = 0; i < 16; i++) {
      const vx = (this.w / 15) * i;
      const vy = 22 + Math.sin(i * 1.4) * 14;
      ctx.fillStyle = i % 2 === 0 ? '#5ec96e' : '#7ae382';
      ctx.beginPath();
      ctx.ellipse(vx, vy, 18, 9, (i % 2 ? 0.5 : -0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Estante trasero de invernadero con macetitas y frascos
    const shelfY = benchY - 175;
    ctx.fillStyle = '#d49d64';
    ctx.beginPath();
    ctx.roundRect(this.w * 0.22, shelfY, this.w * 0.56, 14, 7);
    ctx.fill();
    // Macetitas decorativas en el estante superior
    for (let d = 0; d < 4; d++) {
      const dx = this.w * (0.30 + d * 0.13);
      ctx.fillStyle = d % 2 === 0 ? '#e3835b' : '#78c9b8';
      ctx.beginPath();
      ctx.roundRect(dx - 16, shelfY - 30, 32, 30, [4, 4, 10, 10]);
      ctx.fill();
      ctx.fillStyle = '#6ad860';
      ctx.beginPath();
      ctx.arc(dx, shelfY - 36, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Suelo rico de invernadero bajo el mesón: tierra, pasto, piedras, maceteros rotos, palitas, regadera extra e insectos!
    const underTop = benchY + 60;
    const underH = this.h - underTop;
    const soilGrad = ctx.createLinearGradient(0, underTop, 0, this.h);
    soilGrad.addColorStop(0, '#6db85c');
    soilGrad.addColorStop(0.28, '#91633b');
    soilGrad.addColorStop(0.75, '#784e2c');
    soilGrad.addColorStop(1, '#5e3c20');
    ctx.fillStyle = soilGrad;
    ctx.fillRect(0, underTop, this.w, underH);

    // Parches de pasto verde fresco y piedritas de jardín en el suelo de tierra
    for (let g = 0; g < 20; g++) {
      const gx = (this.w / 19) * g;
      ctx.fillStyle = g % 2 === 0 ? '#7ad66d' : '#5bb852';
      ctx.beginPath();
      ctx.ellipse(gx, underTop + 10, 42, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sendero de piedras planas claras
    ctx.fillStyle = 'rgba(232, 222, 206, 0.55)';
    for (let st = 0; st < 6; st++) {
      ctx.beginPath();
      ctx.ellipse(this.w * (0.14 + st * 0.145), underTop + underH * 0.44 + (st % 2) * 14, 44, 14, (st % 2 ? 0.08 : -0.06), 0, Math.PI * 2);
      ctx.fill();
    }

    // Estante inferior del mesón (bajo las macetas principales) con maceteros apilados, regadera de repuesto y palita!
    const lowShelfY = benchY + Math.min(110, underH * 0.46);
    ctx.fillStyle = '#a86e37';
    ctx.fillRect(this.w * 0.08, lowShelfY, this.w * 0.84, 14);

    // 1) Maceteros apilados a la izquierda debajo del mesón
    const stackX = this.w * 0.17;
    for (let sp = 0; sp < 3; sp++) {
      const sy = lowShelfY - sp * 14;
      ctx.fillStyle = sp % 2 === 0 ? '#df7a52' : '#c96740';
      ctx.beginPath();
      ctx.moveTo(stackX - 28, sy - 24);
      ctx.lineTo(stackX + 28, sy - 24);
      ctx.lineTo(stackX + 22, sy);
      ctx.lineTo(stackX - 22, sy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f29a72';
      ctx.beginPath();
      ctx.roundRect(stackX - 31, sy - 28, 62, 9, 4);
      ctx.fill();
    }

    // 2) Macetero roto volcado con tierra derramada, brotecito de trébol y gusanito asomándose!
    const brokenX = this.w * 0.36;
    const brokenY = lowShelfY + 26;
    // Montoncito de tierra derramada
    ctx.fillStyle = '#523219';
    ctx.beginPath();
    ctx.ellipse(brokenX + 34, brokenY + 14, 46, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Gusanito rosado curioso asomándose de la tierra!
    const wLift = this.wormPeek * 14;
    ctx.strokeStyle = '#ff9bb8';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(brokenX + 52, brokenY + 12);
    ctx.quadraticCurveTo(brokenX + 58, brokenY - wLift, brokenX + 64, brokenY + 2 - wLift);
    ctx.stroke();
    ctx.fillStyle = '#381e24';
    ctx.beginPath(); ctx.arc(brokenX + 63, brokenY + 1 - wLift, 1.8, 0, Math.PI * 2); ctx.fill();

    // Macetero volcado de costado con grieta y trocito roto al lado
    ctx.save();
    ctx.translate(brokenX, brokenY);
    ctx.rotate(-1.35);
    ctx.fillStyle = '#d9724a';
    ctx.beginPath();
    ctx.moveTo(-22, -26); ctx.lineTo(22, -26); ctx.lineTo(16, 20); ctx.lineTo(-16, 20);
    ctx.closePath();
    ctx.fill();
    // Grieta en zigzag
    ctx.strokeStyle = '#6b2f1a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-4, -22); ctx.lineTo(5, -8); ctx.lineTo(-3, 4); ctx.lineTo(4, 14);
    ctx.stroke();
    ctx.restore();
    // Trozo roto de cerámica al costado
    ctx.fillStyle = '#e88b64';
    ctx.beginPath();
    ctx.moveTo(brokenX + 6, brokenY + 22);
    ctx.lineTo(brokenX + 26, brokenY + 16);
    ctx.lineTo(brokenX + 20, brokenY + 30);
    ctx.closePath();
    ctx.fill();

    // 3) Palita de jardín (trowel) y rastrillo pequeño apoyados en el suelo
    const toolX = this.w * 0.56;
    const toolY = lowShelfY + 18;
    ctx.save();
    ctx.translate(toolX, toolY);
    ctx.rotate(-0.28);
    // Mango de madera
    ctx.fillStyle = '#d99852';
    ctx.beginPath(); ctx.roundRect(-34, -6, 36, 12, 6); ctx.fill();
    // Hoja metálica de la palita
    ctx.fillStyle = '#9bb2c9';
    ctx.strokeStyle = '#5e748c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -10); ctx.lineTo(36, -13); ctx.quadraticCurveTo(48, 0, 36, 13); ctx.lineTo(2, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 4) Regadera verde extra y honguitos mágicos a la derecha bajo el mesón!
    const canX = this.w * 0.78;
    const canY = lowShelfY - 2;
    if (this.wateringCanImg.complete && this.wateringCanImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.drawImage(this.wateringCanImg, canX - 34, canY - 54, 68, 68);
      ctx.restore();
    }
    // Honguitos rojos con puntitos blancos en el pasto izquierdo
    const mushX = this.w * 0.11;
    const mushY = underTop + underH * 0.42;
    ctx.fillStyle = '#fff5e0';
    ctx.fillRect(mushX - 6, mushY, 12, 18);
    ctx.fillStyle = '#f25c6e';
    ctx.beginPath(); ctx.arc(mushX, mushY + 2, 18, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(mushX - 6, mushY - 6, 3.5, 0, Math.PI * 2); ctx.arc(mushX + 6, mushY - 8, 3, 0, Math.PI * 2); ctx.fill();

    // 5) Caracolito amigable deslizándose por el suelo!
    const snailY = underTop + underH * 0.56;
    const hiding = now < this.snail.hideUntil;
    ctx.save();
    ctx.translate(this.snail.x, snailY);
    ctx.scale(this.snail.dir, 1);
    if (!hiding) {
      ctx.fillStyle = '#f5d29c';
      ctx.beginPath(); ctx.ellipse(4, 6, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#996633';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(18, 2); ctx.lineTo(24, -8); ctx.moveTo(22, 2); ctx.lineTo(28, -6); ctx.stroke();
      ctx.fillStyle = '#382214';
      ctx.beginPath(); ctx.arc(24, -8, 2, 0, Math.PI * 2); ctx.arc(28, -6, 2, 0, Math.PI * 2); ctx.fill();
    }
    // Caparazón espiral
    ctx.fillStyle = '#e08952';
    ctx.strokeStyle = '#8c441e';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(-4, -4, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-4, -4, 8, 0, Math.PI * 1.5); ctx.stroke();
    ctx.restore();

    // 6) Filita de hormiguitas trabajadoras cargando hojitas por el suelo de tierra!
    const antY = underTop + underH * 0.32;
    for (const ant of this.ants) {
      ctx.save();
      ctx.translate(ant.x, antY + Math.sin(time / 120 + ant.x) * 1.5);
      ctx.fillStyle = '#3b2416';
      ctx.beginPath();
      ctx.arc(-6, 0, 3.2, 0, Math.PI * 2);
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.arc(5, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      if (ant.hasLeaf) {
        ctx.fillStyle = '#6ad860';
        ctx.beginPath(); ctx.ellipse(0, -7, 7, 4, -0.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 2. Hada Canina flotando alegre a la izquierda
    if (this.hadaImg.complete && this.hadaImg.naturalWidth > 0) {
      const happy = now < this.hadaHappyUntil;
      const hover = Math.sin(time / (happy ? 150 : 520)) * (happy ? 16 : 9);
      const hh = Math.min(180, this.h * 0.26);
      const hw = (hh * this.hadaImg.naturalWidth) / this.hadaImg.naturalHeight;
      ctx.drawImage(this.hadaImg, this.w * 0.10 - hw / 2, benchY - hh - 95 + hover, hw, hh);
    }

    // 3. Canasta de cosecha arriba a la derecha
    const bx = this.w - 115;
    const by = 82;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 252, 240, 0.9)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(bx - 84, by - 46, 168, 92, 28);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d99c5e';
    ctx.beginPath();
    ctx.roundRect(bx - 64, by - 2, 128, 38, [8, 8, 22, 22]);
    ctx.fill();
    ctx.fillStyle = '#e8b474';
    ctx.beginPath();
    ctx.roundRect(bx - 70, by - 10, 140, 14, 7);
    ctx.fill();
    const recent = this.harvested.slice(-5);
    recent.forEach((icon, i) => {
      const img = this.getObjImg(icon);
      if (img.complete && img.naturalWidth > 0) {
        const ix = bx - 44 + i * 22;
        const iy = by - 24 - (i % 2) * 8;
        ctx.drawImage(img, ix - 20, iy - 20, 40, 40);
      }
    });
    ctx.restore();

    // 4. Mesón de trabajo de madera real con tablones, saco de tierra y palita!
    const benchGrad = ctx.createLinearGradient(0, benchY - 12, 0, benchY + 95);
    benchGrad.addColorStop(0, '#f5d29c');
    benchGrad.addColorStop(0.28, '#e3b272');
    benchGrad.addColorStop(1, '#b87d40');
    ctx.fillStyle = benchGrad;
    ctx.beginPath();
    ctx.roundRect(-10, benchY - 10, this.w + 20, 96, [24, 24, 10, 10]);
    ctx.fill();
    // Líneas de tablones de madera
    ctx.strokeStyle = 'rgba(128, 76, 32, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, benchY + 34);
    ctx.lineTo(this.w, benchY + 34);
    ctx.moveTo(0, benchY + 64);
    ctx.lineTo(this.w, benchY + 64);
    ctx.stroke();
    // Patas del mesón
    ctx.fillStyle = '#a36b32';
    ctx.fillRect(this.w * 0.08, benchY + 84, 34, this.h - benchY);
    ctx.fillRect(this.w * 0.92 - 34, benchY + 84, 34, this.h - benchY);

    // Saco de tierra fértil a la izquierda del mesón + montoncito de tierra
    const bagX = Math.max(54, this.w * 0.06);
    ctx.save();
    ctx.fillStyle = '#c99762';
    ctx.strokeStyle = '#8c5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bagX - 30, benchY - 56, 62, 72, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6b4326';
    ctx.beginPath();
    ctx.ellipse(bagX + 1, benchY - 52, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hojita impresa en el saco de tierra
    ctx.fillStyle = '#5ec96e';
    ctx.beginPath();
    ctx.ellipse(bagX + 1, benchY - 20, 13, 8, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Chinita/mariquita caminando feliz por el borde del mesón
    this.drawLadybug(ctx, benchY);

    // 5. 4 Macetas de terracota con tierra oscura, plantas por etapas y burbujita de guía visual!
    for (const { pot, x, y, w, h } of positions) {
      const shake = now < pot.shakeUntil ? Math.sin(time / 28) * 7 : 0;
      ctx.save();
      ctx.fillStyle = 'rgba(92, 54, 24, 0.25)';
      ctx.beginPath();
      ctx.ellipse(x, y + h * 0.44, w * 0.48, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(x + shake, y + h * 0.4);
      ctx.scale(pot.popScale, pot.popScale);
      ctx.translate(0, -h * 0.4);

      const rimY = -h * 0.42;

      // Tierra fértil oscura dentro de cada maceta
      ctx.fillStyle = pot.stage >= 2 ? '#4d2e18' : '#6b4326';
      ctx.beginPath();
      ctx.ellipse(0, rimY + 2, w * 0.39, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Planta según etapa
      if (pot.stage === 1) {
        ctx.fillStyle = '#ffe28c';
        for (let s = -1; s <= 1; s++) {
          ctx.beginPath();
          ctx.ellipse(s * 14, rimY - 3, 5, 8, s * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (pot.stage === 2 && pot.seed) {
        const sway = Math.sin(time / 420 + pot.idx) * 6;
        ctx.strokeStyle = pot.seed.stem;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, rimY + 2);
        ctx.quadraticCurveTo(sway * 0.5, rimY - 38, sway, rimY - 76);
        ctx.stroke();
        ctx.fillStyle = '#7be06c';
        ctx.beginPath();
        ctx.ellipse(sway - 22, rimY - 56, 22, 12, -0.5, 0, Math.PI * 2);
        ctx.ellipse(sway + 22, rimY - 52, 22, 12, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pot.seed.color;
        ctx.beginPath();
        ctx.arc(sway, rimY - 84, 15, 0, Math.PI * 2);
        ctx.fill();
      } else if (pot.stage === 3 && pot.seed) {
        const sway = Math.sin(time / 360 + pot.idx) * 8;
        const bloomPulse = 1 + Math.sin(time / 240 + pot.idx) * 0.06;
        const g = ctx.createRadialGradient(sway, rimY - 125, 14, sway, rimY - 125, 88);
        g.addColorStop(0, 'rgba(255, 248, 168, 0.85)');
        g.addColorStop(1, 'rgba(255, 248, 168, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sway, rimY - 125, 88, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = pot.seed.stem;
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, rimY + 2);
        ctx.quadraticCurveTo(sway * 0.5, rimY - 56, sway, rimY - 114);
        ctx.stroke();
        ctx.fillStyle = '#6ad860';
        ctx.beginPath();
        ctx.ellipse(sway - 28, rimY - 64, 28, 14, -0.45, 0, Math.PI * 2);
        ctx.ellipse(sway + 28, rimY - 56, 28, 14, 0.45, 0, Math.PI * 2);
        ctx.fill();

        const img = this.getObjImg(pot.seed.icon);
        if (img.complete && img.naturalWidth > 0) {
          const sz = 104 * bloomPulse;
          ctx.drawImage(img, sway - sz / 2, rimY - 126 - sz / 2, sz, sz);
        }
      }

      // Maceta de terracota 3D
      const potGrad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      potGrad.addColorStop(0, '#f29a72');
      potGrad.addColorStop(0.5, '#e07a52');
      potGrad.addColorStop(1, '#bd5c38');
      ctx.fillStyle = potGrad;
      ctx.beginPath();
      ctx.moveTo(-w * 0.42, rimY + 12);
      ctx.lineTo(w * 0.42, rimY + 12);
      ctx.lineTo(w * 0.32, h * 0.44);
      ctx.lineTo(-w * 0.32, h * 0.44);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f5a57d';
      ctx.beginPath();
      ctx.roundRect(-w * 0.48, rimY - 4, w * 0.96, 24, 12);
      ctx.fill();

      // Huellita pintada en la maceta
      ctx.fillStyle = 'rgba(255, 244, 224, 0.58)';
      ctx.beginPath();
      ctx.arc(0, 14, 11, 0, Math.PI * 2);
      ctx.arc(-12, 1, 5, 0, Math.PI * 2);
      ctx.arc(0, -3, 5, 0, Math.PI * 2);
      ctx.arc(12, 1, 5, 0, Math.PI * 2);
      ctx.fill();

      // Burbujita visual arriba indicando qué paso sigue (sin palabras!)
      const isAnimating = this.toolAnims.some((a) => a.potIdx === pot.idx);
      if (!isAnimating) {
        const bubbleY = pot.stage === 3 ? rimY - 210 : pot.stage === 2 ? rimY - 142 : rimY - 76;
        const bob = Math.sin(time / 320 + pot.idx) * 5;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.strokeStyle = pot.stage === 3 ? '#ffd44d' : pot.stage === 1 ? '#56d2f5' : pot.stage === 2 ? '#ffa640' : '#74cf6b';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, bubbleY + bob, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const hintImg = pot.stage === 0 ? this.getObjImg(this.selectedTool.seed?.icon || 'flor')
          : pot.stage === 1 ? this.wateringCanImg
          : pot.stage === 2 ? this.sunImg
          : this.getObjImg('estrella-brillante');
        if (hintImg && hintImg.complete && hintImg.naturalWidth > 0) {
          ctx.drawImage(hintImg, -16, bubbleY + bob - 16, 32, 32);
        }
      }

      ctx.restore();
    }

    // 6. Animaciones activas de herramientas (Regadera regando, Sol iluminando, Semillas cayendo!)
    for (const anim of this.toolAnims) {
      const pos = positions[anim.potIdx];
      if (!pos) continue;
      const prog = Math.min(1, (now - anim.start) / anim.duration);
      const ease = Math.sin(prog * Math.PI);

      if (anim.kind === 'water') {
        // Regadera aparece arriba a la derecha de la maceta, se inclina y riega un chorro de agua!
        ctx.save();
        ctx.translate(pos.x + 68, pos.y - 165 - (1 - ease) * 30);
        ctx.rotate(-0.55 * ease);
        if (this.wateringCanImg.complete && this.wateringCanImg.naturalWidth > 0) {
          ctx.drawImage(this.wateringCanImg, -56, -56, 112, 112);
        }
        ctx.restore();

        // Chorro curvo de gotitas cayendo en la tierra
        if (prog > 0.14 && prog < 0.86) {
          ctx.save();
          ctx.strokeStyle = 'rgba(92, 214, 255, 0.78)';
          ctx.lineWidth = 5;
          ctx.setLineDash([8, 8]);
          ctx.lineDashOffset = -time * 0.08;
          for (let s = -1; s <= 1; s++) {
            ctx.beginPath();
            ctx.moveTo(pos.x + 26, pos.y - 132);
            ctx.quadraticCurveTo(pos.x + s * 16, pos.y - 98, pos.x + s * 22, pos.y - 36);
            ctx.stroke();
          }
          ctx.restore();
        }
      } else if (anim.kind === 'sun') {
        // Sol brillante aparece arriba de la maceta irradiando rayos dorados!
        const sx = pos.x;
        const sy = pos.y - 210;
        ctx.save();
        // Haz cónico de luz solar
        const beam = ctx.createLinearGradient(sx, sy, sx, pos.y - 25);
        beam.addColorStop(0, `rgba(255, 240, 130, ${0.65 * ease})`);
        beam.addColorStop(1, 'rgba(255, 240, 130, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(sx - 30, sy);
        ctx.lineTo(sx + 30, sy);
        ctx.lineTo(sx + 84, pos.y - 25);
        ctx.lineTo(sx - 84, pos.y - 25);
        ctx.closePath();
        ctx.fill();

        ctx.translate(sx, sy);
        ctx.rotate(time / 500);
        ctx.scale(0.8 + ease * 0.45, 0.8 + ease * 0.45);
        if (this.sunImg.complete && this.sunImg.naturalWidth > 0) {
          ctx.drawImage(this.sunImg, -46, -46, 92, 92);
        }
        ctx.restore();
      } else if (anim.kind === 'seed') {
        // Semillitas cayendo del sobrecito hacia la maceta
        ctx.save();
        const sy = pos.y - 140 + prog * 92;
        ctx.fillStyle = '#ffe082';
        ctx.strokeStyle = '#996228';
        ctx.lineWidth = 2;
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.ellipse(pos.x + k * 14, sy + Math.abs(k) * 8, 5.5, 8.5, k * 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 7. Frutas/flores volando en arco hacia la canasta al cosechar!
    for (const fh of this.flyingHarvest) {
      const t = Math.min(1, (now - fh.start) / fh.duration);
      const fx = fh.sx + (fh.ex - fh.sx) * t;
      const fy = fh.sy + (fh.ey - fh.sy) * t - Math.sin(t * Math.PI) * 140;
      const img = this.getObjImg(fh.icon);
      if (img.complete && img.naturalWidth > 0) {
        const sz = 78 * (1 - t * 0.4);
        ctx.drawImage(img, fx - sz / 2, fy - sz / 2, sz, sz);
      }
    }

    // 8. Insectos voladores (mariposas y abeja)
    for (const bf of this.butterflies) this.drawButterfly(ctx, bf, time);
    this.drawBee(ctx, time);

    this.particles.drawForeground(ctx);

    // 9. Herramienta siguiendo el cursor (regadera, sol o bolsita de semillas!)
    if (this.pointer.inside) {
      ctx.save();
      ctx.translate(this.pointer.x + 18, this.pointer.y - 18);
      if (this.selectedTool.kind === 'water' && this.wateringCanImg.complete) {
        ctx.rotate(-0.22);
        ctx.drawImage(this.wateringCanImg, -36, -36, 72, 72);
      } else if (this.selectedTool.kind === 'sun' && this.sunImg.complete) {
        ctx.rotate(Math.sin(time / 300) * 0.15);
        ctx.drawImage(this.sunImg, -34, -34, 68, 68);
      } else if (this.selectedTool.kind === 'seed' && this.selectedTool.seed) {
        // Sobrecito de semillas con la foto de la planta elegida
        ctx.fillStyle = this.selectedTool.seed.packet;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-24, -30, 48, 58, 12);
        ctx.fill();
        ctx.stroke();
        const sImg = this.getObjImg(this.selectedTool.seed.icon);
        if (sImg.complete && sImg.naturalWidth > 0) {
          ctx.drawImage(sImg, -17, -18, 34, 34);
        }
      }
      ctx.restore();
    }
  }
}
