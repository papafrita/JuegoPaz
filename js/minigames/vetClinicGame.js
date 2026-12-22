// Clínica de Doctora Perruna de Doozie — Revisión Completa con Monitor de Latidos, Rayos-X, Pinzas y Jarabe!
// Cada perrito llega con 4 pasos variados con mecánicas activas y entretenidas:
// - Rayos-X mágicos (escanea la pancita manteniendo el visor azul para ver el huesito brillante!)
// - Termómetro (mide fiebre en el monitor -> sube rojo!)
// - Jarabe dulce de fresa (da 2 cucharaditas para bajar la fiebre a verde feliz!)
// - Pinzas (quita 3 espinitas/hojitas una por una con ¡pop!)
// - Estetoscopio (escucha 3 latidos en el monitor ECG en vivo!)
// - Curita arcoíris (pégala directo sobre el raspón!)
// - Galletita de hueso (premio final de valiente!)

import { asset, playCharacterReaction, playDrumBeat, playMusicalNote, playRainbowGlissando, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';
import { ParticleSystem } from '../particles.js';

const VET_TOOLS = [
  { id: 'xray',        label: 'Rayos-X mágicos' },
  { id: 'thermometer', label: 'Termómetro' },
  { id: 'syrup',       label: 'Jarabe de fresa' },
  { id: 'tweezers',    label: 'Pinzas quita-espinitas' },
  { id: 'stethoscope', label: 'Estetoscopio' },
  { id: 'bandaid',     label: 'Curita arcoíris' },
  { id: 'treat',       label: 'Galletita de hueso' },
];

const PATIENTS = [
  {
    charId: 'puggie',
    name: 'Puggie',
    tasks: [
      { tool: 'thermometer', zone: 'head',  goal: 1, hint: '¡Puggie tiene la frente tibiecita! Pon el termómetro en su cabecita.' },
      { tool: 'syrup',       zone: 'mouth', goal: 2, hint: '¡Uy, tiene un poquito de fiebre! Dale 2 cucharaditas de jarabe de fresa.' },
      { tool: 'stethoscope', zone: 'chest', goal: 3, hint: '¡Ahora escucha 3 latidos de su corazón con el estetoscopio!' },
      { tool: 'treat',       zone: 'mouth', goal: 1, hint: '¡Qué valiente Puggie! Dale su galletita de hueso de premio.' },
    ],
  },
  {
    charId: 'cruton',
    name: 'Crutón',
    tasks: [
      { tool: 'tweezers', zone: 'paw',   goal: 3, hint: '¡Crutón jugó en los arbustos! Quítale las 3 espinitas con las pinzas.' },
      { tool: 'bandaid',  zone: 'paw',   goal: 1, hint: '¡Ahora ponle una curita arcoíris sobre el raspón!' },
      { tool: 'xray',     zone: 'chest', goal: 1, hint: '¡Usemos los Rayos-X mágicos para revisar que su pancita esté súper bien!' },
      { tool: 'treat',    zone: 'mouth', goal: 1, hint: '¡Sanito! Dale su galletita de premio.' },
    ],
  },
  {
    charId: 'musican',
    name: 'Musican',
    tasks: [
      { tool: 'xray',        zone: 'chest', goal: 1, hint: '¡Musican dio un gran salto bailando! Revísalo con los Rayos-X mágicos.' },
      { tool: 'stethoscope', zone: 'chest', goal: 3, hint: '¡Escucha 3 latidos de su corazón saltarín con el estetoscopio!' },
      { tool: 'bandaid',     zone: 'paw',   goal: 1, hint: '¡Ponle una curita arcoíris mágica en su patita!' },
      { tool: 'treat',       zone: 'mouth', goal: 1, hint: '¡Bravo! Dale una galletita de hueso para volver a bailar.' },
    ],
  },
  {
    charId: 'cremita',
    name: 'Cremita',
    tasks: [
      { tool: 'thermometer', zone: 'head',  goal: 1, hint: '¡Revisemos la temperatura de Cremita con el termómetro!' },
      { tool: 'syrup',       zone: 'mouth', goal: 2, hint: '¡Dale 2 cucharaditas de jarabe dulce de fresa!' },
      { tool: 'tweezers',    zone: 'paw',   goal: 3, hint: '¡Quítale las 3 hojitas pegadas con las pinzas!' },
      { tool: 'treat',       zone: 'mouth', goal: 1, hint: '¡Súper doctora! Dale su galletita de hueso.' },
    ],
  },
  {
    charId: 'perricaja',
    name: 'Perricaja',
    tasks: [
      { tool: 'tweezers',    zone: 'paw',   goal: 3, hint: '¡Perricaja patinó por el jardín! Quítale 3 espinitas con las pinzas.' },
      { tool: 'bandaid',     zone: 'paw',   goal: 1, hint: '¡Ponle una curita arcoíris en el raspón!' },
      { tool: 'stethoscope', zone: 'chest', goal: 3, hint: '¡Escucha 3 latidos con el estetoscopio!' },
      { tool: 'treat',       zone: 'mouth', goal: 1, hint: '¡Genial! Dale su galletita de hueso.' },
    ],
  },
];

function toolSvgMarkup(id) {
  if (id === 'xray') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <rect x="6" y="8" width="36" height="32" rx="7" fill="#1e3c72" stroke="#7be0ff" stroke-width="3"/>
      <path d="M16 20c-3-2-6 1-4 4-2 3 1 6 4 4h16c3 2 6-1 4-4 2-3-1-6-4-4H16z" fill="#c8f4ff"/>
    </svg>`;
  }
  if (id === 'thermometer') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <rect x="20" y="6" width="8" height="24" rx="4" fill="#ffffff" stroke="#45658a" stroke-width="2.8"/>
      <circle cx="24" cy="34" r="8" fill="#ff5c7c" stroke="#45658a" stroke-width="2.8"/>
      <rect x="22" y="16" width="4" height="16" rx="2" fill="#ff5c7c"/>
    </svg>`;
  }
  if (id === 'syrup') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <path d="M10 34L28 18" stroke="#c8d8e8" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="34" cy="14" rx="9" ry="6" transform="rotate(-38 34 14)" fill="#ff6b98" stroke="#c73c68" stroke-width="2.5"/>
    </svg>`;
  }
  if (id === 'tweezers') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <path d="M10 38L34 10M16 40L38 14" stroke="#85a2bf" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="36" cy="12" r="4" fill="#5cd4f7"/>
    </svg>`;
  }
  if (id === 'stethoscope') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <path d="M14 10v10a10 10 0 0 0 20 0V10" fill="none" stroke="#ff6fa8" stroke-width="4" stroke-linecap="round"/>
      <path d="M24 30v4a7 7 0 0 0 14 0v-6" fill="none" stroke="#ff6fa8" stroke-width="4" stroke-linecap="round"/>
      <circle cx="38" cy="25" r="5.5" fill="#7be0ff" stroke="#3c6282" stroke-width="2.5"/>
    </svg>`;
  }
  if (id === 'bandaid') {
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <g transform="rotate(-32 24 24)">
        <rect x="6" y="16" width="36" height="16" rx="8" fill="#ff9cc2" stroke="#ffffff" stroke-width="2.5"/>
        <rect x="17" y="16" width="14" height="16" fill="#ffe866"/>
      </g>
    </svg>`;
  }
  return `<img src="${asset('objetos/hueso.png')}" alt="" aria-hidden="true" />`;
}

export class VetClinicGame {
  constructor(rootEl, { onClose }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.active = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.particles = new ParticleSystem();

    this.patientIdx = 0;
    this.taskIdx = 0;
    this.taskProgress = 0;
    this.selectedTool = 'thermometer';
    this.stars = 0;
    this.pointer = { x: -200, y: -200, inside: false, down: false };
    this.activeAnim = null;
    this.appliedBandaid = false;
    this.feverLevel = 0; // 0=normal, 1=fiebre roja, -1=curado verde!
    this.xrayScan = 0;   // 0..1 escaneo progresivo de Rayos-X!
    this.burrs = [];     // 3 espinitas visibles para quitar con pinzas!
    this.ecgPulseUntil = 0;
    this.celebratingUntil = 0;

    this.bgImg = new Image();
    this.bgImg.src = asset('habitaciones/doozie-bedroom.jpg');
    this.doozieImg = new Image();
    this.doozieImg.src = asset('personajes/doozie.png');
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
    this.rootEl.innerHTML = `
      <div class="mg-stage vet-canvas-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Volver al cuarto de Doozie">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <div class="spa-steps-pill vet-checklist" id="vet-checklist" aria-label="Pasos de revisión del perrito"></div>

        <canvas class="mg-canvas" aria-label="Clínica veterinaria interactiva de Doozie con monitor y rayos X"></canvas>

        <div class="gh-bottom-bar vet-bottom-tray" role="group" aria-label="Instrumentos de doctora perruna">
          ${VET_TOOLS.map((t) => `
            <button class="mg-circle-pill vet-tray-btn" type="button" data-vtool="${t.id}" data-sound="pop" aria-pressed="false" aria-label="${t.label}" title="${t.label}">
              ${toolSvgMarkup(t.id)}
            </button>
          `).join('')}
        </div>
      </div>
    `;

    this.canvas = this.rootEl.querySelector('.mg-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.checklistEl = this.rootEl.querySelector('#vet-checklist');

    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());
    this.rootEl.querySelectorAll('[data-vtool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedTool = btn.dataset.vtool;
        this.syncUI();
        const def = VET_TOOLS.find((t) => t.id === this.selectedTool);
        if (def) say(`¡${def.label} listo!`);
      });
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
      this.pointer.inside = true;
    });
    this.canvas.addEventListener('pointerleave', () => { this.pointer.inside = false; this.pointer.down = false; });
    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
      this.pointer.inside = true;
      this.pointer.down = true;
      this.handlePointerDown(this.pointer.x, this.pointer.y);
    });
    this.canvas.addEventListener('pointerup', () => { this.pointer.down = false; });
    this.canvas.addEventListener('pointercancel', () => { this.pointer.down = false; });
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

  getPatient() { return PATIENTS[this.patientIdx % PATIENTS.length]; }
  getCurrentTask() { return this.getPatient().tasks[this.taskIdx] || null; }

  syncUI() {
    const p = this.getPatient();
    const curTask = this.getCurrentTask();
    this.checklistEl.innerHTML = p.tasks.map((task, idx) => `
      <span class="spa-step-dot" data-done="${idx < this.taskIdx}" data-active="${idx === this.taskIdx}">
        ${toolSvgMarkup(task.tool)}
      </span>
      ${idx < p.tasks.length - 1 ? '<span class="spa-step-arrow" aria-hidden="true">›</span>' : ''}
    `).join('');

    this.rootEl.querySelectorAll('[data-vtool]').forEach((btn) => {
      const id = btn.dataset.vtool;
      btn.setAttribute('aria-pressed', String(id === this.selectedTool));
      btn.classList.toggle('gh-pulse-hint', curTask && id === curTask.tool && this.selectedTool !== curTask.tool);
    });
  }

  loadPatient(idx) {
    this.patientIdx = idx % PATIENTS.length;
    this.taskIdx = 0;
    this.taskProgress = 0;
    this.appliedBandaid = false;
    this.feverLevel = 0;
    this.xrayScan = 0;
    this.activeAnim = null;
    const p = this.getPatient();
    this.burrs = p.tasks.some((t) => t.tool === 'tweezers')
      ? [{ ox: -32, oy: -18, removed: false }, { ox: 28, oy: -4, removed: false }, { ox: -4, oy: 18, removed: false }]
      : [];
    this.selectedTool = p.tasks[0].tool;
    this.syncUI();
    playSparkleChime();
    say(`¡Hola, ${p.name}! ${p.tasks[0].hint}`);
  }

  getZonePos(zone) {
    const px = this.w * 0.50;
    const tableY = this.h * 0.67;
    const pupH = Math.min(265, this.h * 0.38);
    if (zone === 'head')  return { x: px, y: tableY - pupH * 0.78 };
    if (zone === 'chest') return { x: px, y: tableY - pupH * 0.44 };
    if (zone === 'mouth') return { x: px, y: tableY - pupH * 0.62 };
    return { x: px + 24, y: tableY - pupH * 0.24 };
  }

  finishCurrentTask() {
    const p = this.getPatient();
    const cur = this.getCurrentTask();
    if (cur?.tool === 'bandaid') this.appliedBandaid = true;
    if (cur?.tool === 'thermometer') this.feverLevel = 1;
    if (cur?.tool === 'syrup') this.feverLevel = -1;

    this.taskIdx += 1;
    this.taskProgress = 0;
    this.xrayScan = 0;

    if (this.taskIdx >= p.tasks.length) {
      this.stars += 1;
      this.celebratingUntil = performance.now() + 2500;
      this.syncUI();
      playSound('celebracion');
      const spoke = playCharacterReaction(p.charId, 'alegria');
      this.particles.spawnConfetti(this.w * 0.50, this.h * 0.40, 44);
      say(`¡Bravo, súper doctora! ¡${p.name} está 100% sano y feliz!`, { delayMs: spoke ? 800 : 250 });
      setTimeout(() => {
        if (this.active) this.loadPatient(this.patientIdx + 1);
      }, 2600);
    } else {
      const next = p.tasks[this.taskIdx];
      this.syncUI();
      playSparkleChime();
      say(`¡Excelente! ${next.hint}`);
    }
  }

  handlePointerDown(x, y) {
    if (!this.active || this.activeAnim || performance.now() < this.celebratingUntil) return;
    const task = this.getCurrentTask();
    if (!task) return;
    const p = this.getPatient();
    const px = this.w * 0.50;
    const tableY = this.h * 0.67;
    const pupH = Math.min(265, this.h * 0.38);

    if (Math.hypot(x - px, y - (tableY - pupH * 0.5)) > pupH * 0.72) return;

    if (this.selectedTool !== task.tool) {
      playMusicalNote(2);
      const rightDef = VET_TOOLS.find((t) => t.id === task.tool);
      say(`¡Ji, ji, eso le dio cosquillitas! Elige: ${rightDef?.label || 'el instrumento que brilla'} abajo.`);
      return;
    }

    const now = performance.now();
    const pos = this.getZonePos(task.zone);

    // Mecánica 1: PINZAS — quitar cada espinita visible tocándola una por una!
    if (task.tool === 'tweezers') {
      const paw = this.getZonePos('paw');
      let plucked = false;
      for (const b of this.burrs) {
        if (b.removed) continue;
        if (Math.hypot(x - (paw.x + b.ox), y - (paw.y + b.oy)) < 65) {
          b.removed = true;
          plucked = true;
          this.taskProgress += 1;
          playSound('pop');
          playMusicalNote(this.taskProgress + 1);
          this.particles.spawnSparkles(paw.x + b.ox, paw.y + b.oy, 14, ['#98f596', '#ffe866', '#ffffff']);
          break;
        }
      }
      if (!plucked) {
        // Si tocó cerca del paciente, quitar la siguiente espinita para no frustrar a 4 años
        const nextBurr = this.burrs.find((b) => !b.removed);
        if (nextBurr) {
          nextBurr.removed = true;
          this.taskProgress += 1;
          playSound('pop');
          this.particles.spawnSparkles(paw.x + nextBurr.ox, paw.y + nextBurr.oy, 14, ['#98f596', '#ffffff']);
        }
      }
      if (this.burrs.every((b) => b.removed)) this.finishCurrentTask();
      return;
    }

    // Mecánica 2: ESTETOSCOPIO — escuchar 3 latidos en vivo en el monitor!
    if (task.tool === 'stethoscope') {
      this.taskProgress += 1;
      this.ecgPulseUntil = now + 520;
      playSound('latido');
      this.particles.spawnEmojiBurst('corazon', pos.x, pos.y - 10, 4, 130);
      if (this.taskProgress >= task.goal) this.finishCurrentTask();
      return;
    }

    // Mecánica 3: JARABE DE FRESA — dar 2 cucharaditas dulces!
    if (task.tool === 'syrup') {
      this.taskProgress += 1;
      playSound('comer');
      playMusicalNote(this.taskProgress * 2);
      this.particles.spawnSparkles(pos.x, pos.y, 16, ['#ff7aa8', '#ffe866', '#ffffff']);
      if (this.taskProgress >= task.goal) this.finishCurrentTask();
      return;
    }

    // Mecánica 4: RAYOS-X — también avanza tocando si no mantiene arrastrado!
    if (task.tool === 'xray') {
      this.xrayScan = Math.min(1, this.xrayScan + 0.45);
      playSound('arcade', { volumeScale: 0.72 });
      this.particles.spawnSparkles(pos.x, pos.y, 16, ['#7be0ff', '#ffffff']);
      if (this.xrayScan >= 1) this.finishCurrentTask();
      return;
    }

    // Termómetro, Curita o Galletita con animación corta de 800ms
    this.activeAnim = { tool: task.tool, x: pos.x, y: pos.y, start: now, duration: 820 };
    if (task.tool === 'thermometer') { playSound('termometro'); setTimeout(() => playSound('termometro', { rate: 1.15 }), 220); }
    else if (task.tool === 'bandaid') playSound('pegatina');
    else { playSound('comer'); playSound('celebracion', { variant: 0, volumeScale: 0.72 }); }
    this.particles.spawnSparkles(pos.x, pos.y, 18, ['#ff8ec8', '#ffe866', '#ffffff']);

    setTimeout(() => {
      if (!this.active) return;
      this.activeAnim = null;
      this.finishCurrentTask();
    }, 820);
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.resize();
    this.lastTime = performance.now();
    this.loadPatient(this.patientIdx);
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

    // Escaneo continuo de Rayos-X al pasar/mantener sobre el pechito!
    const curTask = this.getCurrentTask();
    if (curTask && curTask.tool === 'xray' && this.selectedTool === 'xray' && this.pointer.inside) {
      const chest = this.getZonePos('chest');
      if (Math.hypot(this.pointer.x - chest.x, this.pointer.y - chest.y) < 95) {
        this.xrayScan = Math.min(1, this.xrayScan + delta * 0.72);
        if (this.xrayScan >= 1) {
          this.finishCurrentTask();
        }
      }
    }

    this.particles.update(delta);
    this.render(time);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  drawInlineTool(ctx, tool, x, y, scale = 1, animProg = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (tool === 'thermometer') {
      ctx.rotate(-0.55);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#45658a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-8, -36, 16, 48, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff5c7c';
      ctx.beginPath(); ctx.arc(0, 14, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const mh = 12 + animProg * 28;
      ctx.fillRect(-3.5, 12 - mh, 7, mh);
    } else if (tool === 'stethoscope') {
      ctx.strokeStyle = '#ff6fa8'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, -14, 16, 0, Math.PI); ctx.stroke();
      ctx.fillStyle = '#7be0ff'; ctx.strokeStyle = '#3c6282'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 12, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (tool === 'syrup') {
      ctx.rotate(-0.4);
      ctx.strokeStyle = '#c8d8e8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-26, 8); ctx.lineTo(12, -4); ctx.stroke();
      ctx.fillStyle = '#ff6b98'; ctx.strokeStyle = '#c73c68'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(20, -6, 14, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (tool === 'tweezers') {
      ctx.strokeStyle = '#85a2bf'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-22, 20); ctx.lineTo(14, -14); ctx.moveTo(-14, 24); ctx.lineTo(18, -8); ctx.stroke();
    } else if (tool === 'bandaid') {
      ctx.rotate(-0.45);
      ctx.fillStyle = '#ff9cc2'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-26, -10, 52, 20, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe866'; ctx.fillRect(-9, -10, 18, 20);
    } else if (tool === 'treat') {
      const boneImg = this.getObjImg('hueso');
      if (boneImg.complete) ctx.drawImage(boneImg, -24, -24, 48, 48);
    }
    ctx.restore();
  }

  render(time) {
    const ctx = this.ctx;
    const now = performance.now();
    ctx.clearRect(0, 0, this.w, this.h);

    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const s = Math.max(this.w / this.bgImg.naturalWidth, this.h / this.bgImg.naturalHeight);
      ctx.drawImage(this.bgImg, (this.w - this.bgImg.naturalWidth * s) / 2, (this.h - this.bgImg.naturalHeight * s) / 2, this.bgImg.naturalWidth * s, this.bgImg.naturalHeight * s);
      ctx.fillStyle = 'rgba(255, 244, 250, 0.58)';
      ctx.fillRect(0, 0, this.w, this.h);
    }

    const tableY = this.h * 0.67;
    const px = this.w * 0.50;
    const pupH = Math.min(265, this.h * 0.38);
    const celebrating = now < this.celebratingUntil;

    // 1. Doctora Doozie a la izquierda
    if (this.doozieImg.complete && this.doozieImg.naturalWidth > 0) {
      const dh = Math.min(245, this.h * 0.36);
      const dw = (dh * this.doozieImg.naturalWidth) / this.doozieImg.naturalHeight;
      const bounce = celebrating ? Math.abs(Math.sin(time / 130)) * 20 : Math.sin(time / 540) * 5;
      ctx.drawImage(this.doozieImg, Math.max(85, this.w * 0.18) - dw / 2, tableY + 24 - dh - bounce, dw, dh);
    }

    // 2. MONITOR VETERINARIO EN VIVO a la derecha de la camilla (ECG + Temperatura + Salud!)
    const monW = Math.min(188, this.w * 0.22);
    const monH = 152;
    const monX = Math.min(this.w - monW - 18, px + 188);
    const monY = tableY - monH - 42;
    if (monX + monW < this.w - 4) {
      ctx.save();
      // Pedestal
      ctx.fillStyle = '#9bb8d4';
      ctx.fillRect(monX + monW * 0.44, monY + monH, 18, tableY - (monY + monH) + 32);
      // Pantalla del monitor
      ctx.fillStyle = '#1f334f';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(monX, monY, monW, monH, 20); ctx.fill(); ctx.stroke();

      // Onda de latidos ECG en vivo!
      const pulsing = now < this.ecgPulseUntil;
      ctx.strokeStyle = pulsing ? '#ff7ab8' : '#5ef2a8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let x = 12; x < monW - 12; x += 4) {
        const t = (x + time * 0.14) % 70;
        const spike = t > 26 && t < 34 ? -22 : t >= 34 && t < 40 ? 14 : 0;
        const vy = monY + 46 + spike * (pulsing ? 1.25 : 0.65);
        if (x === 12) ctx.moveTo(monX + x, vy);
        else ctx.lineTo(monX + x, vy);
      }
      ctx.stroke();

      // Barra de temperatura (rojo si fiebre, verde si curado!)
      ctx.fillStyle = '#334d70';
      ctx.beginPath(); ctx.roundRect(monX + 14, monY + 86, monW - 28, 18, 9); ctx.fill();
      ctx.fillStyle = this.feverLevel === 1 ? '#ff5c7c' : '#5ef2a8';
      const tempW = (monW - 28) * (this.feverLevel === 1 ? 0.88 : 0.46);
      ctx.beginPath(); ctx.roundRect(monX + 14, monY + 86, tempW, 18, 9); ctx.fill();

      // Barra de salud general del paciente
      const p = this.getPatient();
      const healthRatio = this.taskIdx / p.tasks.length;
      ctx.fillStyle = '#334d70';
      ctx.beginPath(); ctx.roundRect(monX + 14, monY + 116, monW - 28, 18, 9); ctx.fill();
      ctx.fillStyle = '#ffd44d';
      ctx.beginPath(); ctx.roundRect(monX + 14, monY + 116, Math.max(12, (monW - 28) * healthRatio), 18, 9); ctx.fill();
      ctx.restore();
    }

    // 3. Camilla con almohadón rosa
    ctx.fillStyle = '#e8f5ff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(px - 165, tableY, 330, 40, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b9daf5';
    ctx.fillRect(px - 130, tableY + 40, 22, this.h - tableY);
    ctx.fillRect(px + 108, tableY + 40, 22, this.h - tableY);

    const pilGrad = ctx.createLinearGradient(0, tableY - 24, 0, tableY + 18);
    pilGrad.addColorStop(0, '#ffc2e0');
    pilGrad.addColorStop(1, '#f07eb8');
    ctx.fillStyle = pilGrad;
    ctx.beginPath(); ctx.roundRect(px - 132, tableY - 20, 264, 32, 16); ctx.fill(); ctx.stroke();

    // 4. Paciente sobre el almohadón
    const p = this.getPatient();
    const pImg = this.getCharImg(p.charId);
    const hop = celebrating ? Math.abs(Math.sin(time / 120)) * 28 : Math.sin(time / 480) * 5;
    if (pImg && pImg.complete && pImg.naturalWidth > 0) {
      const pw = (pupH * pImg.naturalWidth) / pImg.naturalHeight;
      ctx.drawImage(pImg, px - pw / 2, tableY - 12 - pupH - hop, pw, pupH);
    }

    // Espinitas visibles del jardín para quitar con las pinzas!
    const paw = this.getZonePos('paw');
    for (const b of this.burrs) {
      if (b.removed) continue;
      ctx.save();
      ctx.translate(paw.x + b.ox, paw.y + b.oy - hop);
      ctx.fillStyle = '#5c8a38';
      ctx.strokeStyle = '#34541c';
      ctx.lineWidth = 2.5;
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Mejillas sonrojadas si tiene fiebre!
    const curTask = this.getCurrentTask();
    if (this.feverLevel === 1 || curTask?.tool === 'thermometer') {
      const head = this.getZonePos('head');
      ctx.fillStyle = 'rgba(255, 86, 122, 0.45)';
      ctx.beginPath();
      ctx.arc(head.x - 28, head.y + 22, 16, 0, Math.PI * 2);
      ctx.arc(head.x + 28, head.y + 22, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.appliedBandaid) {
      this.drawInlineTool(ctx, 'bandaid', paw.x, paw.y - hop, 0.8, 0);
    }

    // Círculo objetivo pulsante + barra de progreso de paso si requiere varios toques (ej. 3 latidos / 2 cucharadas)
    if (curTask && !this.activeAnim && !celebrating) {
      const z = this.getZonePos(curTask.zone);
      const r = 34 + Math.sin(time / 180) * 7;
      ctx.save();
      ctx.strokeStyle = '#ffe047'; ctx.lineWidth = 5; ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.arc(z.x, z.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      if (curTask.goal > 1) {
        for (let g = 0; g < curTask.goal; g++) {
          ctx.fillStyle = g < this.taskProgress ? '#46c462' : 'rgba(255,255,255,0.8)';
          ctx.strokeStyle = '#45658a'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(z.x - ((curTask.goal - 1) * 18) / 2 + g * 18, z.y - r - 14, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Animación activa de herramienta
    if (this.activeAnim) {
      const prog = Math.min(1, (now - this.activeAnim.start) / this.activeAnim.duration);
      this.drawInlineTool(ctx, this.activeAnim.tool, this.activeAnim.x + 18, this.activeAnim.y - 10, 1.25, prog);
    }

    // Estrellas ganadas arriba derecha
    const starImg = this.getObjImg('estrella-brillante');
    const shown = Math.min(8, this.stars);
    for (let i = 0; i < shown; i++) {
      if (starImg.complete) ctx.drawImage(starImg, this.w - 58 - i * 40, 18, 36, 36);
    }

    this.particles.drawForeground(ctx);

    // Visor de RAYOS-X MÁGICO siguiendo al cursor (¡revela huesos brillantes dentro del perrito!)
    if (this.pointer.inside && !this.activeAnim) {
      if (this.selectedTool === 'xray') {
        const rx = this.pointer.x;
        const ry = this.pointer.y;
        const chest = this.getZonePos('chest');
        const onChest = Math.hypot(rx - chest.x, ry - chest.y) < 100;
        ctx.save();
        ctx.fillStyle = 'rgba(24, 58, 122, 0.84)';
        ctx.strokeStyle = onChest ? '#7be8ff' : '#ffffff';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(rx, ry, 54, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (onChest) {
          // Huesito y corazoncito brillante de rayos-X!
          ctx.fillStyle = '#c8f8ff';
          ctx.beginPath();
          ctx.roundRect(rx - 26, ry - 8, 52, 16, 8);
          ctx.arc(rx - 24, ry - 8, 9, 0, Math.PI * 2);
          ctx.arc(rx - 24, ry + 8, 9, 0, Math.PI * 2);
          ctx.arc(rx + 24, ry - 8, 9, 0, Math.PI * 2);
          ctx.arc(rx + 24, ry + 8, 9, 0, Math.PI * 2);
          ctx.fill();
          // Arco de progreso del escaneo
          ctx.strokeStyle = '#ffe866'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(rx, ry, 54, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.xrayScan); ctx.stroke();
        }
        ctx.restore();
      } else {
        this.drawInlineTool(ctx, this.selectedTool, this.pointer.x + 14, this.pointer.y - 14, 1.05, 0);
      }
    }
  }
}
