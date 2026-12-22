// Batidos y Pedidos de Cremita — Cocina Real con Puerta, Piso de Baldosas y Mesa/Isla 3D con Patas!
// - Los personajes abren la puerta de la cocina a la derecha, entran caminando hasta la mesa y piden su batido.
// - Sobre la mesa de cocina real (con tablero, cajones y patas sobre piso a cuadros) están la juguera, el basurero para vaciar y las canastas/fruteras.
// - Si aciertas el pedido: ¡saltan felices con corazones y salen contentos por la puerta!
// - Si está equivocado: hacen carita triste/decepcionada y se van por la puerta sin estar felices.

import { asset, playCharacterReaction, playMusicalNote, playRainbowGlissando, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';
import { ParticleSystem } from '../particles.js';

const FRUITS = [
  { id: 'fresa',     name: 'fresa',     color: '#f55b7a', dish: 'basket', dishCol: '#d99b56' },
  { id: 'platano',   name: 'plátano',   color: '#f5cc42', dish: 'bowl',   dishCol: '#69c9f0' },
  { id: 'arandanos', name: 'arándanos', color: '#8264d4', dish: 'bowl',   dishCol: '#ff9ec2' },
  { id: 'melon',     name: 'melón',     color: '#8cd66d', dish: 'plate',  dishCol: '#fff3d1' },
  { id: 'sandia',    name: 'sandía',    color: '#f2576e', dish: 'plate',  dishCol: '#b8f0d4' },
  { id: 'kiwi',      name: 'kiwi',      color: '#7ec43b', dish: 'basket', dishCol: '#d49052' },
];

const CUSTOMERS = [
  { id: 'puggie',        name: 'Puggie',        order: ['fresa', 'platano'] },
  { id: 'doozie',        name: 'Doozie',        order: ['sandia', 'arandanos'] },
  { id: 'musican',       name: 'Musican',       order: ['platano', 'kiwi'] },
  { id: 'perricaja',     name: 'Perricaja',     order: ['melon', 'fresa'] },
  { id: 'brillo-de-mar', name: 'Brillo de mar', order: ['arandanos', 'melon', 'sandia'] },
  { id: 'hada-canina',   name: 'Hada Canina',   order: ['fresa', 'kiwi'] },
  { id: 'ensueno',       name: 'Ensueño',       order: ['arandanos', 'platano'] },
  { id: 'pixelin',       name: 'Pixelín',       order: ['kiwi', 'melon', 'fresa'] },
  { id: 'cruton',        name: 'Crutón',        order: ['platano', 'sandia'] },
];

function playSadBoing() {
  playSound('error-suave');
}

export class SmoothieOrdersGame {
  constructor(rootEl, { onClose, onServeCup }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.onServeCup = onServeCup;
    this.active = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.particles = new ParticleSystem();

    this.customerIdx = 0;
    this.stars = 0;

    // doorOpen: 0 (cerrada) .. 1 (abierta)
    this.doorOpen = 0;
    this.customer = {
      data: CUSTOMERS[0],
      phase: 'entering', // 'entering' | 'waiting' | 'happy-leave' | 'sad-leave'
      x: 1100,
      phaseTime: 0,
      servedColor: null,
    };

    this.ingredients = [];
    this.blendingUntil = 0;
    this.blended = false;
    this.blendedColor = '#ff94b8';
    this.flyingFruits = [];

    this.bgImg = new Image();
    this.bgImg.src = asset('habitaciones/yummy.jpg');
    this.cremitaImg = new Image();
    this.cremitaImg.src = asset('personajes/cremita.png');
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
      <div class="mg-stage smoothie-canvas-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Volver a la cocina">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <canvas class="mg-canvas" aria-label="Cocina de batidos de Cremita con puerta, mesa de cocina, fruteras y amigos"></canvas>
      </div>
    `;

    this.canvas = this.rootEl.querySelector('.mg-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());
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
    const floorLineY = this.h * 0.54;
    // Puerta real de la cocina en la pared derecha!
    const doorW = Math.min(132, this.w * 0.14);
    const doorH = Math.min(255, floorLineY * 0.68);
    const doorX = this.w - doorW - Math.max(24, this.w * 0.035);
    const doorY = floorLineY - doorH + 12;

    // Mesa/Isla real de cocina con patas, borde y sombra (centrada con margen visible del piso a los lados y abajo!)
    const tableW = Math.min(860, this.w * 0.86);
    const tableX = (this.w - tableW) * 0.5;
    const tableTopY = this.h * 0.58;
    const tableTopH = Math.min(175, this.h * 0.25);
    const tableBottomY = tableTopY + tableTopH;

    const blenderX = tableX + tableW * 0.17;
    const blenderY = tableTopY + 30;
    const serveX = tableX + tableW * 0.34;
    const serveY = tableTopY + 54;
    const trashX = Math.max(54, tableX - 42);
    const trashY = tableBottomY + 26;

    // 6 fruteras/canastas/platos ordenados sobre la mitad derecha de la mesa
    const fruitAreaX = tableX + tableW * 0.46;
    const fruitAreaW = tableW * 0.50;
    const cellW = fruitAreaW / 3;
    const row1Y = tableTopY + tableTopH * 0.34;
    const row2Y = tableTopY + tableTopH * 0.78;
    const dishes = FRUITS.map((fruit, i) => ({
      fruit,
      x: fruitAreaX + (i % 3) * cellW + cellW * 0.5,
      y: i < 3 ? row1Y : row2Y,
      r: Math.min(48, cellW * 0.42),
    }));

    const blendBtn = { x: blenderX, y: blenderY + 86, r: 38 };
    const waitX = tableX + tableW * 0.58;
    return { floorLineY, doorX, doorY, doorW, doorH, tableX, tableW, tableTopY, tableTopH, tableBottomY, blenderX, blenderY, serveX, serveY, trashX, trashY, dishes, blendBtn, waitX };
  }

  spawnCustomer(idx) {
    this.customerIdx = idx % CUSTOMERS.length;
    const data = CUSTOMERS[this.customerIdx];
    const { doorX, doorW } = this.getLayout();
    this.customer = {
      data,
      phase: 'entering',
      x: doorX + doorW * 0.5,
      phaseTime: 0,
      servedColor: null,
    };
    this.clearBlender(false);
    playSound('puerta');
    const names = data.order.map((fid) => FRUITS.find((f) => f.id === fid)?.name || fid).join(' y ');
    say(`¡Toc, toc! Entró ${data.name} a la cocina y quiere un batido de ${names}.`);
  }

  clearBlender(speak = false) {
    this.ingredients = [];
    this.blended = false;
    this.blendingUntil = 0;
    if (speak) {
      playSound('pop');
      say('¡Vaciamos la juguera! Ahora pon las frutas del pedido.');
    }
  }

  mixColors() {
    if (!this.ingredients.length) return '#fff1c4';
    let r = 0;
    let g = 0;
    let b = 0;
    for (const f of this.ingredients) {
      r += parseInt(f.color.slice(1, 3), 16);
      g += parseInt(f.color.slice(3, 5), 16);
      b += parseInt(f.color.slice(5, 7), 16);
    }
    const n = this.ingredients.length;
    return `rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`;
  }

  isExactMatch() {
    const order = [...this.customer.data.order].sort();
    const got = [...this.ingredients.map((f) => f.id)].sort();
    if (order.length !== got.length) return false;
    return order.every((id, i) => id === got[i]);
  }

  addFruit(fruit, fromX, fromY) {
    if (this.customer.phase !== 'waiting') return;
    if (performance.now() < this.blendingUntil) return;
    if (this.ingredients.length >= 4) {
      playMusicalNote(5);
      say('¡La juguera está llena! Mezcla el batido o vacíala en el basurero rojo.');
      return;
    }
    const { blenderX, blenderY } = this.getLayout();
    this.flyingFruits.push({
      fruit,
      sx: fromX,
      sy: fromY,
      ex: blenderX,
      ey: blenderY - 58,
      start: performance.now(),
      duration: 340,
    });
    this.ingredients.push(fruit);
    this.blended = false;
    this.blendedColor = this.mixColors();
    playSound('pop');
    playMusicalNote(this.ingredients.length);
  }

  startBlend() {
    if (this.customer.phase !== 'waiting') return;
    if (this.ingredients.length === 0) {
      playSound('pop');
      say('¡Pon primero las frutas de la mesa dentro de la juguera!');
      return;
    }
    const now = performance.now();
    this.blendingUntil = now + 880;
    playSound('mezclar');
    const { blenderX, blenderY } = this.getLayout();
    this.particles.spawnSparkles(blenderX, blenderY - 46, 18, [this.blendedColor, '#ffffff', '#ffe866']);

    setTimeout(() => {
      if (!this.active) return;
      this.blended = true;
      this.blendedColor = this.mixColors();
      playSparkleChime();
      say(`¡Batido listo! Toca el vaso para dárselo a ${this.customer.data.name}.`);
    }, 880);
  }

  serveCustomer() {
    if (!this.blended || this.customer.phase !== 'waiting') return;
    const c = this.customer.data;
    const exact = this.isExactMatch();
    this.customer.servedColor = this.blendedColor;
    this.blended = false;

    if (exact) {
      this.stars += 1;
      this.customer.phase = 'happy-leave';
      this.customer.phaseTime = 0;
      playSound('comer');
      playSound('celebracion');
      const spoke = playCharacterReaction(c.id, 'alegria');
      this.particles.spawnConfetti(this.customer.x, this.h * 0.28, 38);
      this.particles.spawnEmojiBurst('corazon', this.customer.x, this.h * 0.30, 6, 190);
      say(`¡Guau, perfecto! ¡${c.name} se va muy feliz por la puerta con su batido!`, { delayMs: spoke ? 850 : 250 });
      if (this.onServeCup) this.onServeCup();
    } else {
      this.customer.phase = 'sad-leave';
      this.customer.phaseTime = 0;
      playSadBoing();
      const needed = c.order.map((fid) => FRUITS.find((f) => f.id === fid)?.name || fid).join(' y ');
      say(`¡Ups! Ese batido estaba equivocado. ${c.name} quería ${needed} y se fue triste. ¡Fijémonos bien en el próximo pedido!`);
    }
  }

  handlePointer(event) {
    if (!this.active) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const { blenderX, blenderY, serveX, serveY, trashX, trashY, dishes, blendBtn, floorLineY } = this.getLayout();

    // 1. Servir vaso listo
    if (this.blended && (Math.hypot(x - serveX, y - serveY) < 66 || Math.hypot(x - this.customer.x, y - (floorLineY - 90)) < 110)) {
      this.serveCustomer();
      return;
    }

    // 2. Botón mezclar o tocar juguera
    if (Math.hypot(x - blendBtn.x, y - blendBtn.y) < 48 || (this.ingredients.length > 0 && !this.blended && Math.hypot(x - blenderX, y - (blenderY - 26)) < 64)) {
      this.startBlend();
      return;
    }

    // 3. Basurero claro para vaciar la juguera
    if (Math.hypot(x - trashX, y - trashY) < 52) {
      this.clearBlender(true);
      return;
    }

    // 4. Fruteras/canastas/platos en la mesa
    for (const d of dishes) {
      if (Math.hypot(x - d.x, y - d.y) < d.r + 16) {
        this.addFruit(d.fruit, d.x, d.y - 14);
        return;
      }
    }
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.resize();
    this.lastTime = performance.now();
    this.spawnCustomer(this.customerIdx);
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

    const { doorX, doorW, waitX } = this.getLayout();
    const doorCenterX = doorX + doorW * 0.5;
    this.customer.phaseTime += delta;

    // Abrir la puerta cuando el cliente está cerca entrando o saliendo!
    const nearDoor = Math.abs(this.customer.x - doorCenterX) < doorW * 1.15;
    const wantOpen = nearDoor && this.customer.phase !== 'waiting' ? 1 : 0;
    this.doorOpen += (wantOpen - this.doorOpen) * Math.min(1, delta * 9);

    if (this.customer.phase === 'entering') {
      this.customer.x += (waitX - this.customer.x) * Math.min(1, delta * 4.6);
      if (Math.abs(this.customer.x - waitX) < 8) {
        this.customer.x = waitX;
        this.customer.phase = 'waiting';
        this.customer.phaseTime = 0;
      }
    } else if (this.customer.phase === 'happy-leave') {
      if (this.customer.phaseTime > 1.05) {
        this.customer.x += 420 * delta;
      }
      if (this.customer.x >= doorCenterX) {
        this.spawnCustomer(this.customerIdx + 1);
      }
    } else if (this.customer.phase === 'sad-leave') {
      if (this.customer.phaseTime > 1.25) {
        this.customer.x += 270 * delta;
      }
      if (this.customer.x >= doorCenterX) {
        this.spawnCustomer(this.customerIdx + 1);
      }
    }

    this.flyingFruits = this.flyingFruits.filter((ff) => now - ff.start < ff.duration);
    this.particles.update(delta);
    this.render(time);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  drawFruitDish(ctx, dish) {
    const { fruit, x, y, r } = dish;
    ctx.save();
    ctx.fillStyle = 'rgba(105, 58, 28, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.4, r * 0.9, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();

    if (fruit.dish === 'basket') {
      ctx.fillStyle = fruit.dishCol;
      ctx.strokeStyle = '#9c6228';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x - r * 0.84, y - 4, r * 1.68, r * 0.54, [8, 8, 20, 20]);
      ctx.fill();
      ctx.stroke();
    } else if (fruit.dish === 'bowl') {
      ctx.fillStyle = fruit.dishCol;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(x, y - 4, r * 0.78, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = fruit.dishCol;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(x, y + r * 0.22, r * 0.92, r * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const img = this.getObjImg(fruit.id);
    if (img.complete && img.naturalWidth > 0) {
      const sz = r * 0.96;
      ctx.drawImage(img, x - sz * 0.82, y - sz * 0.74, sz * 0.84, sz * 0.84);
      ctx.drawImage(img, x - sz * 0.02, y - sz * 0.74, sz * 0.84, sz * 0.84);
      ctx.drawImage(img, x - sz * 0.48, y - sz * 0.98, sz * 0.94, sz * 0.94);
    }
    ctx.restore();
  }

  render(time) {
    const ctx = this.ctx;
    const now = performance.now();
    ctx.clearRect(0, 0, this.w, this.h);

    const { floorLineY, doorX, doorY, doorW, doorH, tableX, tableW, tableTopY, tableTopH, tableBottomY, blenderX, blenderY, serveX, serveY, trashX, trashY, dishes, blendBtn } = this.getLayout();

    // 1. Pared cálida de la cocina (arriba) + Piso real a cuadros pastel (abajo!)
    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, this.w, floorLineY);
      ctx.clip();
      const s = Math.max(this.w / this.bgImg.naturalWidth, floorLineY / this.bgImg.naturalHeight);
      const dw = this.bgImg.naturalWidth * s;
      const dh = this.bgImg.naturalHeight * s;
      ctx.drawImage(this.bgImg, (this.w - dw) / 2, (floorLineY - dh) / 2, dw, dh);
      ctx.fillStyle = 'rgba(255, 246, 236, 0.42)';
      ctx.fillRect(0, 0, this.w, floorLineY);
      ctx.restore();
    } else {
      ctx.fillStyle = '#ffeedb';
      ctx.fillRect(0, 0, this.w, floorLineY);
    }

    // Repisa de cocina pastel arriba a la izquierda con frasquitos y tazas
    ctx.fillStyle = '#f5c78e';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(this.w * 0.08, floorLineY * 0.34, this.w * 0.26, 14, 7);
    ctx.fill();
    ctx.stroke();
    const jarCols = ['#ff8fb8', '#78d8ff', '#ffe066', '#98e68a'];
    for (let j = 0; j < 4; j++) {
      const jx = this.w * (0.11 + j * 0.056);
      const jy = floorLineY * 0.34;
      ctx.fillStyle = jarCols[j];
      ctx.beginPath(); ctx.roundRect(jx - 13, jy - 32, 26, 32, 8); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.roundRect(jx - 11, jy - 38, 22, 7, 3); ctx.fill();
    }

    // Zócalo divisorio entre pared y piso
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, floorLineY - 8, this.w, 12);

    // Piso real de baldosas a cuadros crema y menta pastel!
    const tileSz = 64;
    for (let ry = 0; floorLineY + ry * tileSz < this.h + tileSz; ry++) {
      for (let cx = 0; cx * tileSz < this.w + tileSz; cx++) {
        ctx.fillStyle = (rxMod(cx + ry)) === 0 ? '#fff6e8' : '#e0f4ee';
        ctx.fillRect(cx * tileSz, floorLineY + ry * tileSz, tileSz, tileSz);
      }
    }

    // 2. PUERTA REAL DE LA COCINA (lado derecho, se abre cuando entra o sale un perrito!)
    ctx.save();
    // Marco exterior de puerta arqueada
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ff94b8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(doorX - 10, doorY - 10, doorW + 20, doorH + 10, [doorW * 0.5, doorW * 0.5, 0, 0]);
    ctx.fill();
    ctx.stroke();
    // Pasillo soleado detrás de la puerta abierta
    ctx.fillStyle = '#bfe8ff';
    ctx.beginPath();
    ctx.roundRect(doorX, doorY, doorW, doorH, [doorW * 0.48, doorW * 0.48, 0, 0]);
    ctx.fill();
    // Hoja de puerta turquesa girando según this.doorOpen!
    const leafW = doorW * (1 - this.doorOpen * 0.82);
    ctx.fillStyle = '#6bd0cc';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(doorX, doorY, Math.max(12, leafW), doorH, [doorW * 0.48, 6, 0, 0]);
    ctx.fill();
    ctx.stroke();
    // Ventanita redonda y manija dorada de la puerta
    if (leafW > 38) {
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath(); ctx.arc(doorX + leafW * 0.5, doorY + doorH * 0.34, Math.min(26, leafW * 0.25), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd238';
      ctx.beginPath(); ctx.arc(doorX + leafW - 14, doorY + doorH * 0.56, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 3. Cremita detrás de la mesa a la izquierda
    if (this.cremitaImg.complete && this.cremitaImg.naturalWidth > 0) {
      const ch = Math.min(210, this.h * 0.29);
      const cw = (ch * this.cremitaImg.naturalWidth) / this.cremitaImg.naturalHeight;
      const bounce = now < this.blendingUntil ? Math.abs(Math.sin(time / 90)) * 16 : Math.sin(time / 520) * 4;
      ctx.drawImage(this.cremitaImg, tableX + tableW * 0.17 - cw / 2, tableTopY + 12 - ch - bounce, cw, ch);
    }

    // 4. Cliente caminando desde la puerta hasta detrás de la mesa!
    const c = this.customer;
    const cImg = this.getCharImg(c.data.id);
    if (cImg.complete && cImg.naturalWidth > 0) {
      const ch = Math.min(230, this.h * 0.31);
      const cw = (ch * cImg.naturalWidth) / cImg.naturalHeight;
      const hop = c.phase === 'happy-leave' ? Math.abs(Math.sin(time / 110)) * 24
        : c.phase === 'entering' ? Math.abs(Math.sin(time / 130)) * 14
        : c.phase === 'sad-leave' ? Math.abs(Math.sin(time / 220)) * 5 : Math.sin(time / 480) * 4;
      const tilt = c.phase === 'sad-leave' ? -0.10 : c.phase === 'happy-leave' ? Math.sin(time / 120) * 0.12 : 0;

      ctx.save();
      ctx.translate(c.x, tableTopY + 16 - hop);
      ctx.rotate(tilt);
      if (c.phase === 'sad-leave') ctx.filter = 'saturate(0.62)';
      ctx.drawImage(cImg, -cw / 2, -ch, cw, ch);
      ctx.filter = 'none';
      ctx.restore();

      if (c.phase === 'sad-leave') {
        const rx = c.x;
        const ry = tableTopY - ch - 28;
        ctx.save();
        ctx.fillStyle = '#9aa8c4';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(rx - 22, ry, 19, 0, Math.PI * 2);
        ctx.arc(rx + 2, ry - 9, 24, 0, Math.PI * 2);
        ctx.arc(rx + 24, ry, 18, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#75b8ff';
        for (let d = -1; d <= 1; d++) {
          ctx.beginPath();
          ctx.ellipse(rx + d * 17, ry + 24 + ((time / 6 + d * 12) % 16), 4, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (c.phase === 'happy-leave') {
        const heart = this.getObjImg('corazon');
        if (heart.complete) ctx.drawImage(heart, c.x - 24, tableTopY - ch - 46, 48, 48);
        ctx.fillStyle = c.servedColor || '#ff88b2';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(c.x + cw * 0.22, tableTopY - 82 - hop, 32, 46, [6, 6, 12, 12]);
        ctx.fill(); ctx.stroke();
      } else if (c.phase === 'waiting') {
        // Burbuja de pedido clara sobre la cabeza/costado del cliente
        const order = c.data.order;
        const bx = Math.min(this.w - 135, c.x + cw * 0.34 + 86);
        const by = tableTopY - ch * 0.72;
        const bw = order.length * 60 + 32;
        const bh = 78;
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ff8bb5';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, 34);
        ctx.fill(); ctx.stroke();
        const pool = [...this.ingredients.map((f) => f.id)];
        order.forEach((fid, idx) => {
          const mIdx = pool.indexOf(fid);
          const matched = mIdx >= 0;
          if (matched) pool.splice(mIdx, 1);
          const fx = bx - ((order.length - 1) * 60) / 2 + idx * 60;
          ctx.fillStyle = matched ? '#e0fce4' : '#fff5e6';
          ctx.strokeStyle = matched ? '#47c963' : '#ffd2a3';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(fx, by, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          const img = this.getObjImg(fid);
          if (img.complete) ctx.drawImage(img, fx - 19, by - 19, 38, 38);
          if (matched) {
            ctx.fillStyle = '#47c963';
            ctx.beginPath(); ctx.arc(fx + 16, by + 16, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('✓', fx + 16, by + 16);
          }
        });
        ctx.restore();
      }
    }

    // 5. MESA / ISLA DE COCINA REAL EN PERSPECTIVA 3D (con sombra en el piso, patas, cajones y tablero!)
    ctx.save();
    // Sombra bajo la mesa sobre el piso de baldosas
    ctx.fillStyle = 'rgba(72, 54, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(tableX + tableW / 2, tableBottomY + 76, tableW * 0.48, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Patas de madera reales de la mesa
    const legH = Math.min(82, this.h - tableBottomY - 12);
    ctx.fillStyle = '#b57840';
    ctx.strokeStyle = '#855226';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(tableX + 26, tableBottomY - 6, 30, legH, 8);
    ctx.roundRect(tableX + tableW - 56, tableBottomY - 6, 30, legH, 8);
    ctx.fill();
    ctx.stroke();

    // Frente del mueble / cajones pastel debajo del tablero
    ctx.fillStyle = '#ffeef4';
    ctx.strokeStyle = '#f2b8cc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(tableX + 12, tableBottomY - 4, tableW - 24, 44, [0, 0, 18, 18]);
    ctx.fill();
    ctx.stroke();
    // 3 cajoncitos con tiradores dorados
    for (let dr = 0; dr < 3; dr++) {
      const dx = tableX + 36 + dr * ((tableW - 72) / 3);
      const dw = (tableW - 108) / 3;
      ctx.strokeStyle = '#f7c8d8';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(dx, tableBottomY + 4, dw, 28);
      ctx.fillStyle = '#ffd242';
      ctx.beginPath(); ctx.arc(dx + dw / 2, tableBottomY + 18, 6, 0, Math.PI * 2); ctx.fill();
    }

    // Tablero superior de madera clara de la mesa (trapezoide suave 3D!)
    const boardGrad = ctx.createLinearGradient(0, tableTopY, 0, tableBottomY);
    boardGrad.addColorStop(0, '#fff4df');
    boardGrad.addColorStop(0.5, '#f2cfa0');
    boardGrad.addColorStop(1, '#dfa96d');
    ctx.fillStyle = boardGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tableX + 18, tableTopY);
    ctx.lineTo(tableX + tableW - 18, tableTopY);
    ctx.lineTo(tableX + tableW, tableBottomY);
    ctx.lineTo(tableX, tableBottomY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 6. BASURERO CLARO DE COCINA (a la izquierda de la mesa, para vaciar la juguera sin confusiones!)
    ctx.save();
    ctx.translate(trashX, trashY);
    ctx.fillStyle = '#ff7288';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-30, -28, 60, 64, [8, 8, 16, 16]);
    ctx.fill(); ctx.stroke();
    // Tapa del basurero
    ctx.fillStyle = '#e8516b';
    ctx.beginPath();
    ctx.roundRect(-35, -38, 70, 14, 7);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-12, -46, 24, 10, 5);
    ctx.fill(); ctx.stroke();
    // Rayitas blancas de basurero
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -12); ctx.lineTo(-10, 20);
    ctx.moveTo(0, -12);   ctx.lineTo(0, 20);
    ctx.moveTo(12, -12);  ctx.lineTo(10, 20);
    ctx.stroke();
    ctx.restore();

    // 7. Juguera sonriente sobre la mesa!
    const blending = now < this.blendingUntil;
    const shakeX = blending ? Math.sin(time / 22) * 7 : 0;
    ctx.save();
    ctx.translate(blenderX + shakeX, blenderY);

    ctx.fillStyle = 'rgba(105, 58, 28, 0.22)';
    ctx.beginPath(); ctx.ellipse(0, 56, 62, 16, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.strokeStyle = '#73d0ce';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-48, -88); ctx.lineTo(48, -88); ctx.lineTo(38, 14); ctx.lineTo(-38, 14); ctx.closePath();
    ctx.fill(); ctx.stroke();

    if (this.ingredients.length > 0) {
      const fillRatio = Math.min(0.88, 0.24 + this.ingredients.length * 0.18);
      const fillH = 96 * fillRatio;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-45, -86); ctx.lineTo(45, -86); ctx.lineTo(35, 11); ctx.lineTo(-35, 11); ctx.closePath();
      ctx.clip();
      ctx.fillStyle = this.blended || blending ? this.blendedColor : this.ingredients[this.ingredients.length - 1].color;
      ctx.fillRect(-52, 12 - fillH, 104, fillH + 4);
      if (!this.blended) {
        this.ingredients.forEach((f, idx) => {
          const fImg = this.getObjImg(f.id);
          if (fImg.complete) {
            const ang = blending ? time / 55 + idx * 1.6 : idx * 1.2;
            ctx.drawImage(fImg, Math.sin(ang) * 16 - 16, -2 - idx * 20 - 16, 32, 32);
          }
        });
      }
      ctx.restore();
    }

    ctx.fillStyle = '#ff94b8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-36, -94, 15, 10, -0.4, 0, Math.PI * 2);
    ctx.ellipse(36, -94, 15, 10, 0.4, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6ad0ce';
    ctx.beginPath(); ctx.roundRect(-52, -100, 104, 16, 8); ctx.fill(); ctx.stroke();

    const baseGrad = ctx.createLinearGradient(0, 14, 0, 58);
    baseGrad.addColorStop(0, '#78dad7');
    baseGrad.addColorStop(1, '#43aeb0');
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-52, 12, 104, 44, [8, 8, 18, 18]); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Botón redondo ¡MEZCLAR!
    const canBlend = this.ingredients.length > 0 && !this.blended && !blending;
    const bpulse = canBlend ? 1 + Math.sin(time / 180) * 0.09 : 1;
    ctx.save();
    ctx.translate(blendBtn.x, blendBtn.y);
    ctx.scale(bpulse, bpulse);
    ctx.fillStyle = canBlend ? '#ff6f7d' : '#d6c6c0';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const brImg = this.getObjImg('brillos');
    if (brImg.complete) ctx.drawImage(brImg, -19, -19, 38, 38);
    ctx.restore();

    // 8. Posavasos y Vaso listo para entregar
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.strokeStyle = this.blended ? '#5ce075' : 'rgba(255,255,255,0.85)';
    ctx.lineWidth = this.blended ? 4.5 : 3;
    ctx.beginPath(); ctx.ellipse(serveX, serveY + 38, 46, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    if (this.blended) {
      const sp = 1 + Math.sin(time / 170) * 0.08;
      ctx.translate(serveX, serveY);
      ctx.scale(sp, sp);
      const sg = ctx.createRadialGradient(0, -10, 8, 0, -10, 64);
      sg.addColorStop(0, 'rgba(255, 245, 150, 0.88)');
      sg.addColorStop(1, 'rgba(255, 245, 150, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(0, -10, 64, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ff6f9c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(7, -38); ctx.lineTo(15, -68); ctx.lineTo(30, -72); ctx.stroke();
      ctx.fillStyle = this.blendedColor; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-30, -38); ctx.lineTo(30, -38); ctx.lineTo(22, 36); ctx.lineTo(-22, 36); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-14, -38, 14, 0, Math.PI * 2); ctx.arc(0, -44, 16, 0, Math.PI * 2); ctx.arc(14, -38, 14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 9. Fruteras, canastas y platos sobre la mesa
    for (const d of dishes) this.drawFruitDish(ctx, d);

    // 10. Frutas volando hacia la juguera
    for (const ff of this.flyingFruits) {
      const t = Math.min(1, (now - ff.start) / ff.duration);
      const fx = ff.sx + (ff.ex - ff.sx) * t;
      const fy = ff.sy + (ff.ey - ff.sy) * t - Math.sin(t * Math.PI) * 135;
      const img = this.getObjImg(ff.fruit.id);
      if (img.complete) ctx.drawImage(img, fx - 26, fy - 26, 52, 52);
    }

    // Estrellas ganadas arriba derecha
    const starImg = this.getObjImg('estrella-brillante');
    const shown = Math.min(8, this.stars);
    for (let s = 0; s < shown; s++) {
      if (starImg.complete) ctx.drawImage(starImg, this.w - 58 - s * 42, 18, 38, 38);
    }

    this.particles.drawForeground(ctx);
  }
}

function rxMod(n) {
  return ((n % 2) + 2) % 2;
}
