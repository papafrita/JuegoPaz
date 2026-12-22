// Spa de Burbujas de Brillo de mar — Tratamientos de Spa Aleatorios con Mecánicas Sutilmente Diferentes!
// Cada perrito llega con una rutina aleatoria de 4-5 cuidados reales de spa:
// - Jabón (frotar para hacer espuma)
// - Esponja (frotar específicamente las manchitas)
// - Mascarilla de pepinos (colocar crema verde y 2 rodajas de pepino en los ojitos!)
// - Ducha de concha (sostener arriba para enjuagar espuma/mascarilla)
// - Secador Medusa (mantener cerca para secar gotitas con aire tibio!)
// - Cepillo mágico (peinar hacia abajo para quitar mechones enredados!)
// - Perfume de flores (tocar 3 veces para rociar pétalos aromáticos!)
// - Accesorio final de desfile brillante!

import { asset, playCharacterReaction, playMusicalNote, playRainbowGlissando, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';
import { ParticleSystem } from '../particles.js';

const SPA_PUPPIES = [
  { id: 'brillo-de-mar', name: 'Brillo de mar' },
  { id: 'puggie',        name: 'Puggie' },
  { id: 'doozie',        name: 'Doozie' },
  { id: 'cremita',       name: 'Cremita' },
  { id: 'musican',       name: 'Musican' },
  { id: 'hada-canina',   name: 'Hada Canina' },
  { id: 'ensueno',       name: 'Ensueño' },
  { id: 'pixelin',       name: 'Pixelín' },
  { id: 'perricaja',     name: 'Perricaja' },
];

const ACCESSORIES = [
  { id: 'mono',               label: 'Moñito' },
  { id: 'estrella-brillante', label: 'Corona de estrella' },
  { id: 'flor',               label: 'Flor bonita' },
  { id: 'arcoiris',           label: 'Diadema arcoíris' },
  { id: 'concha',             label: 'Concha marina' },
];

// Plantillas lógicas de rutinas aleatorias de spa!
const ROUTINE_TEMPLATES = [
  ['soap', 'sponge', 'rinse', 'dryer', 'style'],
  ['mask', 'rinse', 'dryer', 'perfume', 'style'],
  ['soap', 'rinse', 'dryer', 'brush', 'style'],
  ['sponge', 'mask', 'rinse', 'perfume', 'style'],
  ['soap', 'sponge', 'rinse', 'brush', 'perfume'],
];

const TOOL_DEFS = {
  soap:    { label: 'Jabón de burbujas',      hint: '¡Frota al perrito con jabón para llenar la bañera de espuma!' },
  sponge:  { label: 'Esponja quita-manchas',  hint: '¡Frota las manchitas con la esponja amarilla!' },
  mask:    { label: 'Mascarilla y pepinos',   hint: '¡Toca los ojitos y mejillas para ponerle mascarilla con pepinos!' },
  rinse:   { label: 'Ducha arcoíris',         hint: '¡Pasa la ducha rosa por encima para enjuagar todo!' },
  dryer:   { label: 'Secador Medusa',         hint: '¡Mantén el secador medusa cerca del perrito para secar las gotitas!' },
  brush:   { label: 'Cepillo mágico',         hint: '¡Desliza el cepillo sobre los mechones enredados para peinarlo!' },
  perfume: { label: 'Perfume de flores',      hint: '¡Toca 3 veces al perrito para rociarle perfume de flores!' },
  style:   { label: 'Accesorio de desfile',   hint: '¡Elige un accesorio elegante para terminar el día de spa!' },
};

function spaToolIcon(id) {
  if (id === 'soap') return `<img src="${asset('objetos/burbujas.png')}" alt="" aria-hidden="true" />`;
  if (id === 'sponge') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><rect x="6" y="13" width="36" height="22" rx="8" fill="#ffe15c" stroke="#c78b18" stroke-width="3"/><circle cx="16" cy="21" r="2.8" fill="#e0a422"/><circle cx="29" cy="26" r="3.2" fill="#e0a422"/><circle cx="24" cy="18" r="2.2" fill="#e0a422"/></svg>`;
  }
  if (id === 'mask') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="17" cy="24" r="10" fill="#7be074" stroke="#2d8a34" stroke-width="2.8"/><circle cx="17" cy="24" r="5.5" fill="#d8fac8"/><circle cx="31" cy="24" r="10" fill="#7be074" stroke="#2d8a34" stroke-width="2.8"/><circle cx="31" cy="24" r="5.5" fill="#d8fac8"/></svg>`;
  }
  if (id === 'rinse') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M12 18c0-7 8-12 16-10l6 8-14 10-8-8z" fill="#ff9cc2" stroke="#b84878" stroke-width="2.6"/><path d="M22 25l-4 12M28 24l-2 14M34 22l2 14" stroke="#4cc9f0" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="4 4"/></svg>`;
  }
  if (id === 'dryer') return `<img src="${asset('objetos/props3d/jellyfish-dryer.png')}" alt="" aria-hidden="true" />`;
  if (id === 'brush') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><ellipse cx="26" cy="16" rx="14" ry="9" fill="#c78aff" stroke="#6c3ea8" stroke-width="2.8"/><rect x="12" y="22" width="8" height="19" rx="4" transform="rotate(24 16 30)" fill="#ff8cc2" stroke="#6c3ea8" stroke-width="2.5"/><line x1="20" y1="12" x2="20" y2="20" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/><line x1="26" y1="11" x2="26" y2="21" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/><line x1="32" y1="12" x2="32" y2="20" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  }
  if (id === 'perfume') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><rect x="13" y="18" width="22" height="22" rx="8" fill="#ffb8e0" stroke="#b54482" stroke-width="2.8"/><rect x="20" y="10" width="8" height="8" rx="2" fill="#ffd94a" stroke="#b54482" stroke-width="2.4"/><circle cx="35" cy="13" r="4.5" fill="#ff7ab8" stroke="#b54482" stroke-width="2"/><path d="M28 13h4" stroke="#b54482" stroke-width="2.5"/></svg>`;
  }
  return `<img src="${asset('objetos/mono.png')}" alt="" aria-hidden="true" />`;
}

export class BubbleSpaGame {
  constructor(rootEl, { onClose }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.active = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.particles = new ParticleSystem();

    this.puppyIdx = 0;
    this.tool = 'soap';
    this.routine = []; // e.g. ['soap', 'sponge', 'rinse', 'dryer', 'style']
    this.completedSteps = new Set();
    this.wornAcc = null;
    this.pointerDown = false;
    this.pointer = { x: -200, y: -200, inside: false };
    this.cleanCheerUntil = 0;
    this.noteIdx = 0;

    // Estados físicos de cada tratamiento
    this.mudSpots = [];
    this.foamPuffs = [];
    this.maskApplied = 0; // 0..3 (crema + pepino izq + pepino der)
    this.wetDrops = [];   // gotitas que deja la ducha y seca el Secador Medusa!
    this.tangles = [];    // mechones enredados para el cepillo!
    this.perfumeSpritzes = 0;
    this.floatingBubbles = [];
    this.waterDrops = [];
    this.windLines = [];

    this.bgImg = new Image();
    this.bgImg.src = asset('habitaciones/bubble.jpg');
    this.tubImg = new Image();
    this.tubImg.src = asset('objetos/props3d/shell-tub.png');
    this.dryerImg = new Image();
    this.dryerImg.src = asset('objetos/props3d/jellyfish-dryer.png');
    this.charImgs = new Map();
    this.objImgs = new Map();

    this.buildDOM();
  }

  getCharImg(id) {
    if (!this.charImgs.has(id)) {
      const img = new Image();
      img.src = asset(`personajes/${id}.png`);
      this.charImgs.set(id, img);
    }
    return this.charImgs.get(id);
  }

  getObjImg(id) {
    if (!this.objImgs.has(id)) {
      const img = new Image();
      img.src = asset(`objetos/${id}.png`);
      this.objImgs.set(id, img);
    }
    return this.objImgs.get(id);
  }

  buildDOM() {
    const toolsOrder = ['soap', 'sponge', 'mask', 'rinse', 'dryer', 'brush', 'perfume'];
    this.rootEl.innerHTML = `
      <div class="mg-stage spa-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Volver a la Zona de burbujas">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <div class="mg-top-pills spa-puppy-bar" role="group" aria-label="Elegir qué perrito visita el spa">
          ${SPA_PUPPIES.map((p, i) => `
            <button class="mg-circle-pill spa-pup-btn" type="button" data-pup="${i}" data-sound="pop" aria-pressed="${i === 0}" aria-label="Atender a ${p.name}" title="${p.name}">
              <img src="${asset(`personajes/${p.id}.png`)}" alt="" aria-hidden="true" />
            </button>
          `).join('')}
        </div>

        <!-- Rutina aleatoria del perrito actual -->
        <div class="spa-steps-pill" id="spa-steps-pill" aria-label="Cuidados de spa que pidió el perrito"></div>

        <canvas class="mg-canvas" aria-label="Spa de burbujas, mascarilla, secador, cepillo y perfume de Brillo de mar"></canvas>

        <div class="gh-bottom-bar spa-bottom-bar" role="group" aria-label="Herramientas de spa y accesorios">
          ${toolsOrder.map((tid) => `
            <button class="mg-circle-pill spa-tool-btn" type="button" data-spatool="${tid}" data-sound="pop" aria-pressed="false" aria-label="${TOOL_DEFS[tid].label}" title="${TOOL_DEFS[tid].label}">
              ${spaToolIcon(tid)}
            </button>
          `).join('')}
          <span class="mg-pill-sep" aria-hidden="true"></span>
          ${ACCESSORIES.map((acc) => `
            <button class="mg-circle-pill spa-acc-btn" type="button" data-acc="${acc.id}" data-sound="pop" aria-pressed="false" aria-label="Poner ${acc.label}" title="${acc.label}">
              <img src="${asset(`objetos/${acc.id}.png`)}" alt="" aria-hidden="true" />
            </button>
          `).join('')}
        </div>
      </div>
    `;

    this.canvas = this.rootEl.querySelector('.mg-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.stepsPill = this.rootEl.querySelector('#spa-steps-pill');

    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());
    this.rootEl.querySelectorAll('[data-pup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.puppyIdx = Number(btn.dataset.pup);
        this.rootEl.querySelectorAll('[data-pup]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.resetBathForPuppy();
      });
    });

    this.rootEl.querySelectorAll('[data-spatool]').forEach((btn) => {
      btn.addEventListener('click', () => this.selectTool(btn.dataset.spatool, true));
    });

    this.rootEl.querySelectorAll('[data-acc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const accId = btn.dataset.acc;
        this.wornAcc = this.wornAcc === accId ? null : accId;
        this.rootEl.querySelectorAll('[data-acc]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.acc === this.wornAcc)));
        if (this.wornAcc) {
          this.completeStep('style');
          this.cleanCheerUntil = performance.now() + 2500;
          playRainbowGlissando();
          playSound('celebracion');
          this.particles.spawnConfetti(this.w / 2, this.h * 0.34, 38);
          say(`¡Qué elegante! ¡${SPA_PUPPIES[this.puppyIdx].name} brilla en el spa de Brillo de mar!`);
        }
      });
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointerDown = true;
      this.handlePointer(e, true);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
      this.pointer.inside = true;
      if (this.pointerDown) this.handlePointer(e, false);
    });
    this.canvas.addEventListener('pointerleave', () => { this.pointer.inside = false; });
    this.canvas.addEventListener('pointerup', () => { this.pointerDown = false; });
    this.canvas.addEventListener('pointercancel', () => { this.pointerDown = false; });
    window.addEventListener('resize', () => { if (this.active) this.resize(); });
  }

  getNextPendingStep() {
    return this.routine.find((step) => !this.completedSteps.has(step)) || null;
  }

  completeStep(stepId) {
    if (this.completedSteps.has(stepId)) return;
    this.completedSteps.add(stepId);
    this.syncStepIndicators();
    playSparkleChime();

    const next = this.getNextPendingStep();
    if (!next) {
      this.cleanCheerUntil = performance.now() + 2800;
      const pup = SPA_PUPPIES[this.puppyIdx];
      playSound('celebracion');
      const spoke = playCharacterReaction(pup.id, 'alegria');
      this.particles.spawnConfetti(this.w / 2, this.h * 0.32, 46);
      say(`¡Spa completado! ¡${pup.name} quedó fabuloso! Elige otro perrito arriba para un nuevo día de spa.`, { delayMs: spoke ? 850 : 250 });
    } else if (TOOL_DEFS[next]) {
      say(`¡Súper! Ahora toca: ${TOOL_DEFS[next].label}. ${TOOL_DEFS[next].hint}`);
    }
  }

  selectTool(toolId, speak = false) {
    this.tool = toolId;
    this.rootEl.querySelectorAll('[data-spatool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.spatool === toolId)));
    this.syncStepIndicators();
    if (speak && TOOL_DEFS[toolId]) say(TOOL_DEFS[toolId].hint);
  }

  syncStepIndicators() {
    const next = this.getNextPendingStep();
    this.stepsPill.innerHTML = this.routine.map((step, idx) => `
      <span class="spa-step-dot" data-done="${this.completedSteps.has(step)}" data-active="${step === next}" title="${TOOL_DEFS[step]?.label || ''}">
        ${spaToolIcon(step)}
      </span>
      ${idx < this.routine.length - 1 ? '<span class="spa-step-arrow" aria-hidden="true">›</span>' : ''}
    `).join('');

    this.rootEl.querySelectorAll('[data-spatool]').forEach((b) => {
      b.classList.toggle('gh-pulse-hint', b.dataset.spatool === next && this.tool !== next);
    });
    this.rootEl.querySelectorAll('[data-acc]').forEach((b) => {
      b.classList.toggle('gh-pulse-hint', next === 'style');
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

  resetBathForPuppy() {
    this.wornAcc = null;
    this.completedSteps.clear();
    this.foamPuffs = [];
    this.maskApplied = 0;
    this.perfumeSpritzes = 0;
    this.wetDrops = [];
    this.tangles = [];
    this.mudSpots = [];
    this.rootEl.querySelectorAll('[data-acc]').forEach((b) => b.setAttribute('aria-pressed', 'false'));

    // Elegir una rutina aleatoria de spa para este perrito!
    const tpl = ROUTINE_TEMPLATES[Math.floor(Math.random() * ROUTINE_TEMPLATES.length)];
    this.routine = [...tpl];

    if (this.routine.includes('sponge')) {
      const colors = ['rgba(148, 98, 66, 0.82)', 'rgba(245, 110, 162, 0.78)', 'rgba(132, 92, 64, 0.80)', 'rgba(116, 198, 255, 0.75)'];
      this.mudSpots = [
        { ox: -40, oy: -42, r: 24, hp: 1, col: colors[0] },
        { ox: 44,  oy: -24, r: 22, hp: 1, col: colors[1] },
        { ox: -12, oy: 18,  r: 25, hp: 1, col: colors[2] },
        { ox: 36,  oy: 30,  r: 20, hp: 1, col: colors[3] },
      ];
    }
    if (this.routine.includes('brush')) {
      this.tangles = [
        { ox: -46, oy: -64, hp: 1 },
        { ox: 44,  oy: -60, hp: 1 },
        { ox: 0,   oy: -88, hp: 1 },
      ];
    }

    const firstTool = this.routine[0] === 'style' ? 'soap' : this.routine[0];
    this.selectTool(firstTool, false);
    this.syncStepIndicators();
    playSparkleChime();
    this.spawnFloatingBubbles(6);
    say(`¡${SPA_PUPPIES[this.puppyIdx].name} llegó al spa! Mira sus pedidos arriba. Primero: ${TOOL_DEFS[this.routine[0]].label}.`);
  }

  spawnFloatingBubbles(count = 4, originX = null, originY = null) {
    for (let i = 0; i < count; i++) {
      this.floatingBubbles.push({
        x: (originX ?? this.w * 0.5) + (Math.random() - 0.5) * 230,
        y: (originY ?? this.h * 0.56) + (Math.random() - 0.5) * 80,
        r: 20 + Math.random() * 24,
        vy: -32 - Math.random() * 38,
        wobble: Math.random() * Math.PI * 2,
      });
    }
    if (this.floatingBubbles.length > 26) this.floatingBubbles.splice(0, this.floatingBubbles.length - 26);
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.resize();
    this.resetBathForPuppy();
    this.lastTime = performance.now();
    this.loop(performance.now());
  }

  close() {
    if (!this.active) return;
    this.active = false;
    cancelAnimationFrame(this.rafId);
    this.rootEl.hidden = true;
    if (this.onClose) this.onClose();
  }

  handlePointer(event, isInitialTap) {
    if (!this.active) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.inside = true;

    if (isInitialTap) {
      for (let i = this.floatingBubbles.length - 1; i >= 0; i--) {
        const b = this.floatingBubbles[i];
        if (Math.hypot(x - b.x, y - b.y) < b.r + 18) {
          this.floatingBubbles.splice(i, 1);
          playSound('pop');
          playMusicalNote(this.noteIdx++);
          this.particles.spawnSparkles(b.x, b.y, 12, ['#9ef4ff', '#ffc4ea', '#fff3a6', '#ffffff']);
          return;
        }
      }
    }

    const pupCx = this.w * 0.5;
    const pupCy = this.h * 0.50;
    const nearPup = Math.hypot(x - pupCx, y - pupCy) < Math.min(this.w, this.h) * 0.30;

    if (this.tool === 'soap' && (isInitialTap || nearPup)) {
      if (this.foamPuffs.length < 30 && nearPup) {
        this.foamPuffs.push({ ox: (x - pupCx) + (Math.random() - 0.5) * 28, oy: (y - pupCy) + (Math.random() - 0.5) * 24, r: 20 + Math.random() * 18 });
      }
      this.spawnFloatingBubbles(isInitialTap ? 4 : 1, x, y);
      if (isInitialTap || Math.random() < 0.22) { playSound('burbujas'); }
      if (this.foamPuffs.length >= 6) this.completeStep('soap');
    } else if (this.tool === 'sponge') {
      let cleanedAny = false;
      for (const spot of this.mudSpots) {
        if (spot.hp <= 0) continue;
        if (Math.hypot(x - (pupCx + spot.ox), y - (pupCy + spot.oy)) < spot.r + 52) {
          spot.hp = Math.max(0, spot.hp - (isInitialTap ? 0.6 : 0.16));
          cleanedAny = true;
          if (spot.hp <= 0) {
            playSound('agua-splash', { volumeScale: 0.7 });
            this.particles.spawnSparkles(pupCx + spot.ox, pupCy + spot.oy, 18, ['#ffffff', '#9ef4ff', '#ffe46b']);
          }
        }
      }
      if (cleanedAny && this.mudSpots.every((s) => s.hp <= 0)) this.completeStep('sponge');
    } else if (this.tool === 'mask' && isInitialTap && nearPup) {
      // Colocar en 3 toques: crema facial + pepino izquierdo + pepino derecho!
      if (this.maskApplied < 3) {
        this.maskApplied += 1;
        playSound('pegatina');
        playMusicalNote(this.maskApplied + 1);
        this.particles.spawnSparkles(pupCx, pupCy - 36, 16, ['#98f596', '#ffffff', '#d4ffd2']);
        if (this.maskApplied >= 3) this.completeStep('mask');
      }
    } else if (this.tool === 'rinse') {
      for (let i = 0; i < (isInitialTap ? 9 : 4); i++) {
        this.waterDrops.push({ x: x + (Math.random() - 0.5) * 64, y: y + 10 + Math.random() * 18, vy: 300 + Math.random() * 170, life: 0.72 });
      }
      if (nearPup) {
        if (this.foamPuffs.length > 0) this.foamPuffs.splice(0, Math.min(3, this.foamPuffs.length));
        if (this.maskApplied > 0 && (isInitialTap || Math.random() < 0.25)) this.maskApplied = Math.max(0, this.maskApplied - 1);
        if (this.routine.includes('dryer') && this.wetDrops.length < 7 && !this.completedSteps.has('dryer')) {
          this.wetDrops.push({ ox: (Math.random() - 0.5) * 90, oy: (Math.random() - 0.5) * 90, hp: 1 });
        }
        if (isInitialTap || Math.random() < 0.22) playSound('agua-regar');
        if (this.foamPuffs.length === 0 && this.maskApplied === 0) this.completeStep('rinse');
      }
    } else if (this.tool === 'dryer' && nearPup) {
      // Secar las gotitas de agua con ráfagas tibias del secador medusa!
      if (Math.random() < 0.45) {
        this.windLines.push({ x: x - 20, y: y + (Math.random() - 0.5) * 32, vx: (pupCx - x) * 2.5, life: 0.4 });
      }
      if (this.wetDrops.length === 0 && !this.completedSteps.has('dryer')) {
        // Si entró directo al secador sin mojar, igual darle 4 gotitas para secar
        this.wetDrops = Array.from({ length: 4 }, () => ({ ox: (Math.random() - 0.5) * 84, oy: (Math.random() - 0.5) * 84, hp: 1 }));
      }
      for (let i = this.wetDrops.length - 1; i >= 0; i--) {
        this.wetDrops[i].hp -= isInitialTap ? 0.45 : 0.12;
        if (this.wetDrops[i].hp <= 0) {
          this.particles.spawnSparkles(pupCx + this.wetDrops[i].ox, pupCy + this.wetDrops[i].oy, 10, ['#fff3a6', '#ffffff']);
          this.wetDrops.splice(i, 1);
        }
      }
      if (isInitialTap || Math.random() < 0.16) playSound('secador');
      if (this.wetDrops.length === 0) this.completeStep('dryer');
    } else if (this.tool === 'brush' && nearPup) {
      // Peinar los mechoncitos enredados!
      if (this.tangles.length === 0 && !this.completedSteps.has('brush')) {
        this.tangles = [{ ox: -40, oy: -60, hp: 1 }, { ox: 40, oy: -60, hp: 1 }];
      }
      for (const t of this.tangles) {
        if (t.hp <= 0) continue;
        if (Math.hypot(x - (pupCx + t.ox), y - (pupCy + t.oy)) < 68) {
          t.hp = Math.max(0, t.hp - (isInitialTap ? 0.55 : 0.15));
          if (t.hp <= 0) {
            playSound('ropa', { rate: 1.15 });
            playSparkleChime();
            this.particles.spawnSparkles(pupCx + t.ox, pupCy + t.oy, 16, ['#ffe866', '#ff9cd4', '#ffffff']);
          }
        }
      }
      if (this.tangles.every((t) => t.hp <= 0)) this.completeStep('brush');
    } else if (this.tool === 'perfume' && isInitialTap && nearPup) {
      // Rociar perfume floral 3 veces!
      this.perfumeSpritzes += 1;
      playSound('spray');
      this.particles.spawnEmojiBurst('flor', x, y - 16, 4, 150);
      this.particles.spawnEmojiBurst('corazon', pupCx, pupCy - 30, 3, 140);
      if (this.perfumeSpritzes >= 3) this.completeStep('perfume');
    }
  }

  loop(time) {
    if (!this.active) return;
    const delta = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;

    for (let i = this.floatingBubbles.length - 1; i >= 0; i--) {
      const b = this.floatingBubbles[i];
      b.y += b.vy * delta;
      b.x += Math.sin(time / 480 + b.wobble) * 18 * delta;
      if (b.y < -60) this.floatingBubbles.splice(i, 1);
    }
    for (let i = this.waterDrops.length - 1; i >= 0; i--) {
      const d = this.waterDrops[i];
      d.y += d.vy * delta;
      d.life -= delta;
      if (d.life <= 0) this.waterDrops.splice(i, 1);
    }
    for (let i = this.windLines.length - 1; i >= 0; i--) {
      const wl = this.windLines[i];
      wl.x += wl.vx * delta;
      wl.life -= delta;
      if (wl.life <= 0) this.windLines.splice(i, 1);
    }

    this.particles.update(delta);
    this.render(time);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  render(time) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    ctx.clearRect(0, 0, w, h);

    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const scale = Math.max(w / this.bgImg.naturalWidth, h / this.bgImg.naturalHeight);
      const dw = this.bgImg.naturalWidth * scale;
      const dh = this.bgImg.naturalHeight * scale;
      ctx.drawImage(this.bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.fillStyle = 'rgba(218, 245, 255, 0.34)';
      ctx.fillRect(0, 0, w, h);
    }

    const cx = w * 0.5;
    const tubY = h * 0.63;
    const pupCy = h * 0.50;
    const cheering = performance.now() < this.cleanCheerUntil;
    const bob = cheering ? Math.abs(Math.sin(time / 145)) * 22 : Math.sin(time / 540) * 6;

    const halo = ctx.createRadialGradient(cx, tubY - 80, 20, cx, tubY - 80, Math.min(w, h) * 0.34);
    halo.addColorStop(0, cheering ? 'rgba(255, 244, 170, 0.92)' : 'rgba(255, 255, 255, 0.85)');
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, tubY - 80, Math.min(w, h) * 0.34, 0, Math.PI * 2); ctx.fill();

    // Perrito en la bañera
    const pup = SPA_PUPPIES[this.puppyIdx];
    const pupImg = this.getCharImg(pup.id);
    const pupH = Math.min(265, h * 0.38);
    if (pupImg && pupImg.complete && pupImg.naturalWidth > 0) {
      const pupW = (pupH * pupImg.naturalWidth) / pupImg.naturalHeight;
      ctx.drawImage(pupImg, cx - pupW / 2, tubY - pupH * 0.78 - bob, pupW, pupH);
    }

    // 1. Manchitas lavables
    for (const spot of this.mudSpots) {
      if (spot.hp <= 0) continue;
      ctx.save();
      ctx.globalAlpha = spot.hp;
      ctx.fillStyle = spot.col;
      ctx.beginPath();
      ctx.ellipse(cx + spot.ox, pupCy + spot.oy - bob, spot.r, spot.r * 0.78, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Mechones enredados para el cepillo
    for (const t of this.tangles) {
      if (t.hp <= 0) continue;
      ctx.save();
      ctx.globalAlpha = t.hp;
      ctx.strokeStyle = '#996644';
      ctx.lineWidth = 4;
      const tx = cx + t.ox;
      const ty = pupCy + t.oy - bob;
      ctx.beginPath();
      ctx.arc(tx, ty, 14, 0.3, Math.PI * 1.7);
      ctx.arc(tx + 7, ty - 4, 10, 1, Math.PI * 2.3);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Mascarilla verde suave + 2 rodajitas de pepino sobre los ojitos!
    if (this.maskApplied >= 1) {
      ctx.fillStyle = 'rgba(130, 232, 138, 0.56)';
      ctx.beginPath();
      ctx.ellipse(cx, pupCy - 30 - bob, 56, 40, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.maskApplied >= 2) {
      ctx.fillStyle = '#6fd968'; ctx.strokeStyle = '#2d8a34'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx - 24, pupCy - 40 - bob, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d8fac8'; ctx.beginPath(); ctx.arc(cx - 24, pupCy - 40 - bob, 9, 0, Math.PI * 2); ctx.fill();
    }
    if (this.maskApplied >= 3) {
      ctx.fillStyle = '#6fd968'; ctx.strokeStyle = '#2d8a34'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx + 24, pupCy - 40 - bob, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d8fac8'; ctx.beginPath(); ctx.arc(cx + 24, pupCy - 40 - bob, 9, 0, Math.PI * 2); ctx.fill();
    }

    // 4. Espuma de jabón
    for (const f of this.foamPuffs) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = 'rgba(176, 232, 255, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx + f.ox, pupCy + f.oy - bob, f.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // 5. Gotitas mojadas por secar con el Secador Medusa
    for (const wd of this.wetDrops) {
      ctx.fillStyle = 'rgba(84, 212, 255, 0.9)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx + wd.ox, pupCy + wd.oy - bob + Math.sin(time / 200 + wd.ox) * 3, 6, 10, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Accesorio de moda
    if (this.wornAcc) {
      const accImg = this.getObjImg(this.wornAcc);
      if (accImg && accImg.complete && accImg.naturalWidth > 0) {
        const as = Math.min(98, pupH * 0.37);
        ctx.drawImage(accImg, cx - as / 2, tubY - pupH * 0.94 - bob, as, as);
      }
    }

    // Bañera de concha marina 3D
    if (this.tubImg.complete && this.tubImg.naturalWidth > 0) {
      const th = Math.min(248, h * 0.34);
      const tw = (th * this.tubImg.naturalWidth) / this.tubImg.naturalHeight;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, tubY - th * 0.24, w, h); ctx.clip();
      ctx.drawImage(this.tubImg, cx - tw / 2, tubY - th * 0.44, tw, th);
      ctx.restore();
    }

    for (let i = -4; i <= 4; i++) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.beginPath(); ctx.arc(cx + i * 36, tubY - 8 + Math.sin(time / 400 + i) * 3, 24 + (Math.abs(i) % 2) * 6, 0, Math.PI * 2); ctx.fill();
    }

    // Gotitas de ducha y ráfagas de aire tibio
    for (const d of this.waterDrops) {
      ctx.fillStyle = 'rgba(98, 220, 255, 0.88)';
      ctx.beginPath(); ctx.ellipse(d.x, d.y, 5, 12, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (const wl of this.windLines) {
      ctx.strokeStyle = `rgba(255, 248, 195, ${wl.life * 2})`;
      ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(wl.x, wl.y); ctx.lineTo(wl.x + 28, wl.y); ctx.stroke();
    }

    // Burbujas explotables
    for (const b of this.floatingBubbles) {
      ctx.save();
      const grad = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
      grad.addColorStop(0.55, 'rgba(182, 240, 255, 0.44)');
      grad.addColorStop(0.85, 'rgba(255, 190, 236, 0.56)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.88)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }

    this.particles.drawForeground(ctx);

    // Herramienta activa siguiendo al cursor!
    if (this.pointer.inside) {
      ctx.save();
      ctx.translate(this.pointer.x, this.pointer.y);
      if (this.tool === 'soap') {
        const img = this.getObjImg('burbujas');
        if (img.complete) ctx.drawImage(img, -28, -28, 56, 56);
      } else if (this.tool === 'sponge') {
        ctx.rotate(this.pointerDown ? Math.sin(time / 45) * 0.25 : -0.15);
        ctx.fillStyle = '#ffe15c'; ctx.strokeStyle = '#c78b18'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-28, -18, 56, 36, 12); ctx.fill(); ctx.stroke();
      } else if (this.tool === 'mask') {
        ctx.fillStyle = '#7be074'; ctx.strokeStyle = '#2d8a34'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d8fac8'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      } else if (this.tool === 'rinse') {
        ctx.fillStyle = '#ff9cc2'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, -12, 28, 16, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (this.tool === 'dryer' && this.dryerImg.complete) {
        ctx.drawImage(this.dryerImg, -36, -36, 72, 72);
      } else if (this.tool === 'brush') {
        ctx.rotate(-0.35);
        ctx.fillStyle = '#c78aff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, -14, 24, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff8cc2';
        ctx.beginPath(); ctx.roundRect(-6, -2, 12, 30, 6); ctx.fill(); ctx.stroke();
      } else if (this.tool === 'perfume') {
        ctx.fillStyle = '#ffb8e0'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-18, -14, 36, 36, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffd94a'; ctx.fillRect(-7, -24, 14, 10);
      }
      ctx.restore();
    }
  }
}
