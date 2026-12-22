// Cazador de Estrellas y Nubes de Ensueño — Constelaciones con Figuras Específicas y Aurora Boreal Real!
// - Cada punto de la constelación en el cielo pide una FIGURA ESPECÍFICA (estrella, luna o nube) dibujada en su silueta!
// - Atrapar la figura correcta la lanza volando exactamente a su punto de la constelación (el arcoíris sirve como comodín!).
// - Al completar la constelación, una aurora boreal fluida y ondulante con estrellas fugaces ilumina el cielo,
//   y atrapar objetos durante la celebración suma fuegos artificiales y estrellas extra!

import { asset, playLullabyBell, playMusicalNote, playRainbowGlissando, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';
import { ParticleSystem } from '../particles.js';

const KIND_META = {
  star:    { icon: 'estrella-brillante', color: '#ffe86b', label: 'estrella' },
  moon:    { icon: 'luna',               color: '#d9c2ff', label: 'luna' },
  cloud:   { icon: 'nube',               color: '#b8ecff', label: 'nube' },
  rainbow: { icon: 'arcoiris',           color: '#ff9ce2', label: 'arcoíris mágico' },
};

// Cada punto tiene [nx, ny, requiredKind] -> ¡cada punto exige su figura específica!
const CONSTELLATIONS = [
  {
    id: 'paw',
    icon: 'huellita',
    name: 'Huellita estelar',
    pts: [
      [0.34, 0.34, 'star'],  [0.45, 0.18, 'moon'],  [0.57, 0.18, 'moon'],  [0.68, 0.34, 'star'],
      [0.40, 0.56, 'cloud'], [0.51, 0.46, 'star'],  [0.62, 0.56, 'cloud'],
      [0.44, 0.76, 'star'],  [0.58, 0.76, 'moon'],
    ],
  },
  {
    id: 'house',
    icon: 'casa',
    name: 'Casita de estrellas',
    pts: [
      [0.50, 0.14, 'star'],  [0.33, 0.36, 'cloud'], [0.67, 0.36, 'cloud'],
      [0.35, 0.58, 'moon'],  [0.65, 0.58, 'moon'],  [0.35, 0.80, 'star'],
      [0.65, 0.80, 'star'],  [0.50, 0.56, 'star'],
    ],
  },
  {
    id: 'heart',
    icon: 'corazon',
    name: 'Corazón brillante',
    pts: [
      [0.50, 0.34, 'star'],  [0.38, 0.18, 'moon'],  [0.27, 0.36, 'cloud'], [0.35, 0.58, 'star'],
      [0.50, 0.78, 'moon'],  [0.65, 0.58, 'star'],  [0.73, 0.36, 'cloud'], [0.62, 0.18, 'moon'],
    ],
  },
  {
    id: 'crown',
    icon: 'estrella-brillante',
    name: 'Corona de Ensueño',
    pts: [
      [0.26, 0.72, 'cloud'], [0.24, 0.32, 'star'],  [0.38, 0.48, 'moon'],  [0.50, 0.18, 'star'],
      [0.62, 0.48, 'moon'],  [0.76, 0.32, 'star'],  [0.74, 0.72, 'cloud'], [0.50, 0.72, 'star'],
    ],
  },
];

export class StarCatcherGame {
  constructor(rootEl, { onClose }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.active = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.particles = new ParticleSystem();

    this.bedX = 0.5;
    this.targetBedX = 0.5;
    this.hasMovedBed = false;
    this.keys = new Set();
    this.falling = [];
    this.flyingStars = [];
    this.shootingStars = [];
    this.spawnTimer = 0.45;
    this.constellationIdx = 0;
    this.litMask = []; // boolean[] por cada punto de la constelación!
    this.completedCount = 0;
    this.bonusFireworks = 0;
    this.auroraStart = 0;
    this.auroraUntil = 0;
    this.noteIdx = 0;
    this.bgStars = Array.from({ length: 56 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 75) / 100,
      r: 1.4 + (i % 3) * 1.3,
      phase: i * 0.7,
    }));

    this.bedImg = new Image();
    this.bedImg.src = asset('objetos/props3d/dream-bed.png');
    this.ensuenoImg = new Image();
    this.ensuenoImg.src = asset('personajes/ensueno.png');
    this.doozieImg = new Image();
    this.doozieImg.src = asset('personajes/doozie.png');
    this.objImgs = new Map();

    this.buildDOM();
    this.onKeyDown = (e) => {
      if (!this.active) return;
      if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) {
        e.preventDefault();
        this.hasMovedBed = true;
        this.keys.add(e.key.toLowerCase());
      }
    };
    this.onKeyUp = (e) => {
      this.keys.delete(e.key.toLowerCase());
    };
  }

  getObjImg(icon) {
    if (!this.objImgs.has(icon)) {
      const img = new Image();
      img.src = asset(`objetos/${icon}.png`);
      this.objImgs.set(icon, img);
    }
    return this.objImgs.get(icon);
  }

  buildDOM() {
    this.rootEl.innerHTML = `
      <div class="mg-stage star-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Volver a Dulces sueños">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <div class="mg-top-pills" role="group" aria-label="Elegir constelación para encender">
          ${CONSTELLATIONS.map((c, i) => `
            <button class="mg-circle-pill" type="button" data-constel="${i}" data-sound="pop" aria-pressed="${i === 0}" aria-label="Constelación: ${c.name}" title="${c.name}">
              <img src="${asset(`objetos/${c.icon}.png`)}" alt="" aria-hidden="true" />
            </button>
          `).join('')}
        </div>

        <canvas class="mg-canvas" aria-label="Cazador de estrellas, lunas y nubes con Ensueño"></canvas>
      </div>
    `;

    this.canvas = this.rootEl.querySelector('.mg-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());

    this.rootEl.querySelectorAll('[data-constel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectConstellation(Number(btn.dataset.constel), true);
      });
    });

    const moveToPointer = (event) => {
      if (!this.active) return;
      const rect = this.canvas.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / Math.max(1, rect.width);
      this.targetBedX = Math.max(0.1, Math.min(0.9, nx));
      this.hasMovedBed = true;
    };

    let dragging = false;
    this.canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      moveToPointer(e);
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      for (let i = this.falling.length - 1; i >= 0; i--) {
        const f = this.falling[i];
        if (Math.hypot(x - f.x, y - f.y) < f.size * 0.72) {
          this.falling.splice(i, 1);
          this.collectItem(f);
          break;
        }
      }
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (dragging || e.pointerType === 'mouse') moveToPointer(e);
    });
    this.canvas.addEventListener('pointerup', () => { dragging = false; });
    this.canvas.addEventListener('pointercancel', () => { dragging = false; });
    window.addEventListener('resize', () => { if (this.active) this.resize(); });
  }

  selectConstellation(idx, announce = false) {
    this.constellationIdx = idx % CONSTELLATIONS.length;
    const c = CONSTELLATIONS[this.constellationIdx];
    this.litMask = new Array(c.pts.length).fill(false);
    this.rootEl.querySelectorAll('[data-constel]').forEach((b) => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.constel) === this.constellationIdx));
    });
    if (announce) {
      playLullabyBell();
      say(`¡Vamos a llenar ${c.name} atrapando estrellas, lunas y nubes!`);
    }
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(320, window.innerWidth);
    this.h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  getConstellationBounds() {
    const cw = Math.min(420, this.w * 0.62);
    const ch = Math.min(240, this.h * 0.36);
    const cx0 = (this.w - cw) / 2;
    const cy0 = Math.max(92, this.h * 0.12);
    return { cw, ch, cx0, cy0 };
  }

  getNeededKinds() {
    const constel = CONSTELLATIONS[this.constellationIdx];
    const needed = [];
    constel.pts.forEach((pt, idx) => {
      if (!this.litMask[idx]) needed.push(pt[2]);
    });
    return needed;
  }

  collectItem(f) {
    const now = performance.now();
    const constel = CONSTELLATIONS[this.constellationIdx];
    const { cw, ch, cx0, cy0 } = this.getConstellationBounds();

    // Si estamos en medio de la aurora de celebración, cada objeto atrapado lanza fuegos artificiales arcoíris y suma puntos bonus!
    if (now < this.auroraUntil) {
      this.bonusFireworks += 1;
      playSparkleChime();
      playMusicalNote(this.noteIdx++);
      this.particles.spawnConfetti(f.x, f.y - 20, 18);
      this.particles.spawnSparkles(f.x, f.y, 22, ['#ffe866', '#7ce8ff', '#ff8ec8', '#ffffff']);
      this.shootingStars.push({ x: f.x, y: f.y, vx: (Math.random() - 0.5) * 420, vy: -360, life: 0.7, col: f.color });
      return;
    }

    // Buscar el primer punto SIN ENCENDER que pida exactamente esta figura (o cualquiera si es arcoíris comodín!)
    let targetIdx = -1;
    if (f.kind === 'rainbow') {
      targetIdx = this.litMask.findIndex((lit) => !lit);
    } else {
      targetIdx = constel.pts.findIndex((pt, idx) => !this.litMask[idx] && pt[2] === f.kind);
    }

    if (targetIdx >= 0) {
      this.litMask[targetIdx] = true;
      const [nx, ny] = constel.pts[targetIdx];
      playLullabyBell();
      playMusicalNote(this.noteIdx++);
      this.particles.spawnSparkles(f.x, f.y, 20, [f.color, '#ffffff', '#ffd0ec']);
      this.flyingStars.push({
        sx: f.x,
        sy: f.y,
        ex: cx0 + nx * cw,
        ey: cy0 + ny * ch,
        col: f.color,
        icon: f.icon,
        start: now,
        duration: 500,
      });

      if (this.litMask.every(Boolean)) {
        this.completedCount += 1;
        this.auroraStart = now;
        this.auroraUntil = now + 2600;
        playRainbowGlissando();
        playSound('celebracion');
        this.particles.spawnConfetti(this.w / 2, this.h * 0.30, 50);
        for (let s = 0; s < 5; s++) {
          this.shootingStars.push({ x: this.w * (0.1 + s * 0.2), y: 80 + s * 22, vx: 380, vy: 120, life: 1.1, col: '#ffe86b' });
        }
        say(`¡Mágico! ¡Completaste ${constel.name}! ¡Atrapa figuras durante la aurora para lanzar fuegos artificiales!`);
        setTimeout(() => {
          if (!this.active) return;
          this.selectConstellation(this.constellationIdx + 1, false);
        }, 2650);
      }
    } else {
      // Figura ya completada en esta constelación: destello suave sin castigo + recordatorio visual
      playSound('toque');
      this.particles.spawnSparkles(f.x, f.y, 10, [f.color, '#ffffff']);
    }
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.resize();
    this.falling = [];
    this.flyingStars = [];
    this.shootingStars = [];
    this.selectConstellation(this.constellationIdx, false);
    this.bedX = 0.5;
    this.targetBedX = 0.5;
    this.hasMovedBed = false;
    this.spawnTimer = 0.3;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.lastTime = performance.now();
    playLullabyBell();
    say('¡Dulces sueños! Mira qué figura pide cada punto en el cielo y atrápala con la cama nube.');
    this.loop(performance.now());
  }

  close() {
    if (!this.active) return;
    this.active = false;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.keys.clear();
    this.rootEl.hidden = true;
    if (this.onClose) this.onClose();
  }

  loop(time) {
    if (!this.active) return;
    const delta = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;
    const now = performance.now();

    if (this.keys.has('arrowleft') || this.keys.has('a')) {
      this.targetBedX = Math.max(0.1, this.targetBedX - delta * 0.72);
    }
    if (this.keys.has('arrowright') || this.keys.has('d')) {
      this.targetBedX = Math.min(0.9, this.targetBedX + delta * 0.72);
    }
    this.bedX += (this.targetBedX - this.bedX) * Math.min(1, delta * 9);

    this.spawnTimer -= delta;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 0.92;
      const needed = this.getNeededKinds();
      let kind;
      if (Math.random() < 0.14) {
        kind = 'rainbow';
      } else if (needed.length > 0 && Math.random() < 0.76) {
        // Garantizar que aparezcan mayormente las figuras que todavía faltan!
        kind = needed[Math.floor(Math.random() * needed.length)];
      } else {
        const all = ['star', 'moon', 'cloud'];
        kind = all[Math.floor(Math.random() * all.length)];
      }
      const meta = KIND_META[kind];
      this.falling.push({
        kind,
        ...meta,
        x: this.w * (0.12 + Math.random() * 0.76),
        y: -48,
        vy: 112 + Math.random() * 42,
        sway: Math.random() * Math.PI * 2,
        size: kind === 'rainbow' ? 74 : 64 + Math.random() * 10,
      });
    }

    const bedPx = this.bedX * this.w;
    const bedPy = this.h * 0.80;
    const catchR = Math.min(132, this.w * 0.15);

    for (let i = this.falling.length - 1; i >= 0; i--) {
      const f = this.falling[i];
      f.y += f.vy * delta;
      f.x += Math.sin(time / 520 + f.sway) * 22 * delta;

      if (Math.hypot(f.x - bedPx, f.y - (bedPy - 40)) < catchR) {
        this.falling.splice(i, 1);
        this.collectItem(f);
      } else if (f.y > this.h + 70) {
        this.falling.splice(i, 1);
      }
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const ss = this.shootingStars[i];
      ss.x += ss.vx * delta;
      ss.y += ss.vy * delta;
      ss.life -= delta;
      if (ss.life <= 0) this.shootingStars.splice(i, 1);
    }

    this.flyingStars = this.flyingStars.filter((fs) => now - fs.start < fs.duration);
    this.particles.update(delta);
    this.render(time);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  // Aurora boreal orgánica y ondulante (CERO bloques rectangulares!)
  drawAurora(ctx, w, h, time, alpha) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const bands = [
      { yBase: h * 0.24, amp: 44, c1: `rgba(80, 245, 225, ${0.42 * alpha})`, c2: 'rgba(80, 245, 225, 0)', phase: 0 },
      { yBase: h * 0.30, amp: 52, c1: `rgba(255, 130, 225, ${0.38 * alpha})`, c2: 'rgba(255, 130, 225, 0)', phase: 1.7 },
      { yBase: h * 0.20, amp: 36, c1: `rgba(255, 232, 120, ${0.34 * alpha})`, c2: 'rgba(255, 232, 120, 0)', phase: 3.1 },
    ];
    for (const b of bands) {
      const grad = ctx.createLinearGradient(0, b.yBase - 95, 0, b.yBase + 115);
      grad.addColorStop(0, b.c2);
      grad.addColorStop(0.45, b.c1);
      grad.addColorStop(1, b.c2);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-40, b.yBase - 90);
      for (let x = -40; x <= w + 40; x += 60) {
        const wy = b.yBase + Math.sin(x * 0.006 + time / 420 + b.phase) * b.amp;
        ctx.lineTo(x, wy - 55);
      }
      for (let x = w + 40; x >= -40; x -= 60) {
        const wy = b.yBase + Math.sin(x * 0.006 + time / 420 + b.phase) * b.amp;
        ctx.lineTo(x, wy + 75);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  render(time) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const now = performance.now();
    ctx.clearRect(0, 0, w, h);

    // Cielo estrellado profundo
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#14123b');
    sky.addColorStop(0.55, '#332570');
    sky.addColorStop(1, '#6f489e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Estrellas de fondo titilando
    for (const s of this.bgStars) {
      const a = 0.32 + Math.sin(time / 550 + s.phase) * 0.34;
      ctx.fillStyle = `rgba(255, 246, 200, ${a})`;
      ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); ctx.fill();
    }

    // Aurora boreal fluida cuando se completa la constelación!
    if (now < this.auroraUntil) {
      const total = this.auroraUntil - this.auroraStart;
      const elapsed = now - this.auroraStart;
      const env = Math.sin(Math.min(1, elapsed / total) * Math.PI);
      this.drawAurora(ctx, w, h, time, env);
    }

    // Estrellas fugaces brillantes
    for (const ss of this.shootingStars) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 246, 170, ${Math.min(1, ss.life)})`;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * 0.14, ss.y - ss.vy * 0.14);
      ctx.stroke();
      ctx.restore();
    }

    // Constelación con FIGURA ESPECÍFICA VISIBLE en cada punto!
    const constel = CONSTELLATIONS[this.constellationIdx];
    const { cw, ch, cx0, cy0 } = this.getConstellationBounds();

    ctx.save();
    for (let i = 0; i < constel.pts.length - 1; i++) {
      const [nx1, ny1] = constel.pts[i];
      const [nx2, ny2] = constel.pts[i + 1];
      const bothLit = this.litMask[i] && this.litMask[i + 1];
      ctx.strokeStyle = bothLit ? 'rgba(255, 236, 128, 0.88)' : 'rgba(220, 205, 255, 0.24)';
      ctx.lineWidth = bothLit ? 4 : 2.5;
      ctx.setLineDash(bothLit ? [] : [6, 6]);
      ctx.beginPath();
      ctx.moveTo(cx0 + nx1 * cw, cy0 + ny1 * ch);
      ctx.lineTo(cx0 + nx2 * cw, cy0 + ny2 * ch);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    constel.pts.forEach(([nx, ny, reqKind], i) => {
      const px = cx0 + nx * cw;
      const py = cy0 + ny * ch;
      const lit = this.litMask[i];
      const meta = KIND_META[reqKind];
      const iconImg = this.getObjImg(meta.icon);

      if (lit) {
        const g = ctx.createRadialGradient(px, py, 2, px, py, 30);
        g.addColorStop(0, `${meta.color}ee`);
        g.addColorStop(1, 'rgba(255, 220, 110, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(px, py, 30, 0, Math.PI * 2); ctx.fill();
        if (iconImg.complete) ctx.drawImage(iconImg, px - 16, py - 16, 32, 32);
      } else {
        // Silueta / ícono translúcido mostrando exactamente qué figura requiere este punto!
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.strokeStyle = `${meta.color}99`;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(px, py, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (iconImg.complete) {
          ctx.save();
          ctx.globalAlpha = 0.48;
          ctx.drawImage(iconImg, px - 13, py - 13, 26, 26);
          ctx.restore();
        }
      }
    });
    ctx.restore();

    // Estelas volando al encender cada punto
    for (const fs of this.flyingStars) {
      const t = Math.max(0, Math.min(1, (now - fs.start) / fs.duration));
      const fx = fs.sx + (fs.ex - fs.sx) * t;
      const fy = fs.sy + (fs.ey - fs.sy) * t - Math.sin(t * Math.PI) * 50;
      const g = ctx.createRadialGradient(fx, fy, 3, fx, fy, 26);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, fs.col); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(fx, fy, 26, 0, Math.PI * 2); ctx.fill();
      const img = this.getObjImg(fs.icon);
      if (img.complete) ctx.drawImage(img, fx - 16, fy - 16, 32, 32);
    }

    // Nubes mullidas en el horizonte
    for (let i = -1; i <= 7; i++) {
      ctx.fillStyle = 'rgba(235, 220, 255, 0.25)';
      ctx.beginPath(); ctx.arc((i / 6) * w + Math.sin(time / 1800 + i) * 18, h - 18, 74 + (i % 2) * 18, 0, Math.PI * 2); ctx.fill();
    }

    // Figuras cayendo (con halo extra si hacen falta en la constelación actual!)
    const neededSet = new Set(this.getNeededKinds());
    for (const f of this.falling) {
      const isNeeded = f.kind === 'rainbow' || neededSet.has(f.kind);
      const g = ctx.createRadialGradient(f.x, f.y, 6, f.x, f.y, f.size * (isNeeded ? 0.85 : 0.55));
      g.addColorStop(0, `${f.color}${isNeeded ? 'dd' : '55'}`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.size * 0.85, 0, Math.PI * 2); ctx.fill();

      const img = this.getObjImg(f.icon);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = isNeeded ? 1 : 0.72;
        ctx.drawImage(img, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        ctx.restore();
      }
    }

    // Cama nube de Doozie & Ensueño
    const bedPx = this.bedX * w;
    const bedPy = h * 0.80 + Math.sin(time / 440) * 8;
    const bedH = Math.min(142, h * 0.21);

    if (!this.hasMovedBed) {
      const shift = Math.sin(time / 240) * 10;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 245, 170, 0.9)';
      ctx.font = '900 38px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('◄', bedPx - 125 - shift, bedPy - 10);
      ctx.fillText('►', bedPx + 125 + shift, bedPy - 10);
      ctx.restore();
    }

    if (this.doozieImg.complete && this.doozieImg.naturalWidth > 0) {
      const dh = bedH * 0.96;
      const dw = (dh * this.doozieImg.naturalWidth) / this.doozieImg.naturalHeight;
      ctx.drawImage(this.doozieImg, bedPx - dw * 0.78, bedPy - bedH * 1.05, dw, dh);
    }
    if (this.ensuenoImg.complete && this.ensuenoImg.naturalWidth > 0) {
      const eh = bedH * 0.82;
      const ew = (eh * this.ensuenoImg.naturalWidth) / this.ensuenoImg.naturalHeight;
      ctx.drawImage(this.ensuenoImg, bedPx + 2, bedPy - bedH * 0.92, ew, eh);
    }
    if (this.bedImg.complete && this.bedImg.naturalWidth > 0) {
      const bw = (bedH * this.bedImg.naturalWidth) / this.bedImg.naturalHeight;
      ctx.drawImage(this.bedImg, bedPx - bw / 2, bedPy - bedH * 0.48, bw, bedH);
    }

    // Estrellas ganadas arriba derecha
    const starImg = this.getObjImg('estrella-brillante');
    const trophies = Math.min(8, this.completedCount);
    for (let i = 0; i < trophies; i++) {
      if (starImg.complete) ctx.drawImage(starImg, w - 58 - i * 40, 18, 36, 36);
    }

    this.particles.drawForeground(ctx);
  }
}
