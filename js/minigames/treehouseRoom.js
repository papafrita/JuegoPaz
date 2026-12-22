// La Casita Secreta del Árbol — ¡Misión de la Polea Mágica y Construcción de tu Club Secreto!
// Mecánica activa y súper entretenida:
// 1. Tus amigos perritos llegan al jardín y cargan una sorpresa en la canasta con cuerda.
// 2. Toca/mantén la RUEDA DE LA POLEA (¡o la canasta!) para subir la canasta hasta la ventana con sonido de manivela musical.
// 3. Al llegar arriba, toca la caja sorpresa para abrirla y colócala en su lugar brillante dentro de la casita!
// 4. Cada mueble o juguete colocado queda VIVO e interactivo (mesa de té, telescopio, guirnalda, hamaca, radio, piñata, luces, cofre)
//    ¡y Crutón se esconde de sorpresa detrás de tus decoraciones!

import { asset, playGumballPop, playLullabyBell, playMusicalNote, playRainbowGlissando, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';
import { drawCharacterSprite, drawObj } from '../dollhouseRenderer.js?v=20261221-rig4';
import { ParticleSystem } from '../particles.js';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// 8 sorpresas reales que los amigos envían por la polea para construir la casita secreta!
const DELIVERIES = [
  { id: 'lights',    sender: 'hada-canina', senderName: 'Hada Canina', icon: 'estrella-brillante', label: 'luces de hadas',      spot: { nx: 0.45, ny: 0.16 } },
  { id: 'bunting',   sender: 'perricaja',   senderName: 'Perricaja',   icon: 'arcoiris',           label: 'banderines arcoíris', spot: { nx: 0.24, ny: 0.24 } },
  { id: 'telescope', sender: 'ensueno',     senderName: 'Ensueño',     icon: 'luna',               label: 'telescopio estelar',  spot: { nx: 0.56, ny: 0.48 } },
  { id: 'teatable',  sender: 'cremita',     senderName: 'Cremita',     icon: 'helado',             label: 'mesita de pastelitos', spot: { nx: 0.36, ny: 0.78 } },
  { id: 'radio',     sender: 'musican',     senderName: 'Musican',     icon: 'notas',              label: 'radio musical',       spot: { nx: 0.14, ny: 0.48 } },
  { id: 'swing',     sender: 'puggie',      senderName: 'Puggie',      icon: 'flor',               label: 'columpio de flores',  spot: { nx: 0.68, ny: 0.52 } },
  { id: 'chest',     sender: 'pixelin',     senderName: 'Pixelín',     icon: 'globo',              label: 'cofre de globos',     spot: { nx: 0.16, ny: 0.80 } },
  { id: 'plush',     sender: 'cruton',      senderName: 'Crutón',      icon: 'osito',              label: 'rincón de peluches',  spot: { nx: 0.62, ny: 0.81 } },
];

export class SecretTreehouseRoom {
  constructor(rootEl, { onClose }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.active = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.particles = new ParticleSystem();

    this.deliveryIdx = 0;
    this.placedIds = new Set();

    // Estado de la polea: 'hoisting' (subiendo) | 'ready-open' (llegó a ventana) | 'placing' (elegir lugar brillante) | 'complete' (¡todas instaladas!)
    this.phase = 'hoisting';
    this.ropeProgress = 0; // 0 = abajo en el jardín, 1 = arriba en la ventana!
    this.crankAngle = 0;
    this.cranking = false;
    this.crankSoundAccum = 0;
    this.crutonSpotIdx = -1; // Crutón se esconde de sorpresa detrás de objetos colocados!
    this.partyUntil = 0;
    this.swingAngle = 0;
    this.swingVel = 0;
    this.rainbowLights = false;
    this.telescopeUntil = 0;

    this.actors = [
      { id: 'doozie', character: 'doozie', name: 'Doozie', baseH: 235, x: 380, y: 560, vx: 0, vy: 0, speedRatio: 0, stridePhase: 0, facing: 1, visualFacing: 1, happyUntil: 0, floating: false },
      { id: 'puggie', character: 'puggie', name: 'Puggie', baseH: 165, x: 260, y: 572, vx: 0, vy: 0, speedRatio: 0, stridePhase: 0, facing: 1, visualFacing: 1, happyUntil: 0, floating: false },
    ];

    this.windowImg = new Image();
    this.windowImg.src = asset('habitaciones/puppy-patch.jpg');
    this.charImgs = new Map();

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

  buildDOM() {
    this.rootEl.innerHTML = `
      <div class="mg-stage treehouse-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Bajar al jardín de los cachorros">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <!-- Barra superior de progreso: las 8 sorpresas que construyen la casita del árbol! -->
        <div class="spa-steps-pill th-progress-pill" id="th-progress-pill" aria-label="Sorpresas instaladas en la casita del árbol"></div>

        <canvas class="mg-canvas" aria-label="La casita secreta del árbol con polea mágica y decoración"></canvas>
      </div>
    `;

    this.canvas = this.rootEl.querySelector('.mg-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.progressEl = this.rootEl.querySelector('#th-progress-pill');

    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());
    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.canvas.addEventListener('pointerup', () => { this.cranking = false; });
    this.canvas.addEventListener('pointercancel', () => { this.cranking = false; });
    window.addEventListener('resize', () => { if (this.active) this.resize(); });
  }

  syncProgressUI() {
    this.progressEl.innerHTML = DELIVERIES.map((d, idx) => `
      <span class="spa-step-dot th-dot" data-done="${this.placedIds.has(d.id)}" data-active="${this.phase !== 'complete' && idx === this.deliveryIdx}" title="${d.label}">
        <img src="${asset(`objetos/${d.icon}.png`)}" alt="" />
      </span>
    `).join('');
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(320, window.innerWidth);
    this.h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  getCurrentDelivery() {
    return DELIVERIES[this.deliveryIdx] || null;
  }

  getPulleyLayout() {
    const shaftX = this.w * 0.86;
    const crankX = this.w * 0.80;
    const crankY = this.h * 0.36;
    const basketBottomY = this.h * 0.84;
    const basketTopY = this.h * 0.44;
    const basketY = basketBottomY - (basketBottomY - basketTopY) * this.ropeProgress;
    return { shaftX, crankX, crankY, basketBottomY, basketTopY, basketY };
  }

  startNextDelivery() {
    const nextIdx = DELIVERIES.findIndex((d) => !this.placedIds.has(d.id));
    if (nextIdx < 0) {
      this.phase = 'complete';
      this.partyUntil = performance.now() + 4500;
      this.syncProgressUI();
      playRainbowGlissando();
      playSound('celebracion');
      this.particles.spawnConfetti(this.w * 0.45, this.h * 0.35, 55);
      say('¡Wuuuju! ¡Construiste toda la casita secreta del árbol! ¡Toca todos tus juguetes y busca a Crutón escondido!');
      this.pickCrutonHideout();
      return;
    }
    this.deliveryIdx = nextIdx;
    this.phase = 'hoisting';
    this.ropeProgress = 0;
    this.syncProgressUI();
    const d = this.getCurrentDelivery();
    say(`¡${d.senderName} trajo ${d.label} en la canasta! Gira la rueda de la polea para subir la sorpresa.`);
  }

  pickCrutonHideout() {
    const placed = DELIVERIES.filter((d) => this.placedIds.has(d.id));
    if (placed.length >= 2) {
      const pick = placed[Math.floor(Math.random() * placed.length)];
      this.crutonSpotIdx = DELIVERIES.indexOf(pick);
    }
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.resize();
    this.actors[0].x = this.w * 0.44;
    this.actors[0].y = this.h * 0.86;
    this.actors[1].x = this.w * 0.30;
    this.actors[1].y = this.h * 0.87;
    if (this.placedIds.size === 0) {
      this.startNextDelivery();
    } else {
      this.syncProgressUI();
      const d = this.getCurrentDelivery();
      say(this.phase === 'complete'
        ? '¡Bienvenida a tu casita secreta completa! Toca tus juguetes o busca a Crutón.'
        : `¡Toca la rueda de la polea para subir la sorpresa de ${d?.senderName || 'tu amigo'}!`);
    }
    this.lastTime = performance.now();
    this.loop(performance.now());
  }

  close() {
    if (!this.active) return;
    this.active = false;
    this.cranking = false;
    cancelAnimationFrame(this.rafId);
    this.rootEl.hidden = true;
    if (this.onClose) this.onClose();
  }

  onPointerDown(event) {
    if (!this.active) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const now = performance.now();
    const { shaftX, crankX, crankY, basketY } = this.getPulleyLayout();
    const d = this.getCurrentDelivery();

    // 1. Fase HOISTING: tocar o mantener presionada la rueda de la polea o la canasta para subirla!
    if (this.phase === 'hoisting') {
      if (Math.hypot(x - crankX, y - crankY) < 76 || Math.hypot(x - shaftX, y - basketY) < 84 || x > this.w * 0.72) {
        this.cranking = true;
        // También da un empujón inmediato por cada toque (ideal para 4 años que dan tap-tap-tap!)
        this.advanceRope(0.28);
        return;
      }
    }

    // 2. Fase READY-OPEN: la canasta llegó a la ventana -> tocarla para sacar el regalo!
    if (this.phase === 'ready-open' && d) {
      if (Math.hypot(x - shaftX, y - basketY) < 92 || Math.hypot(x - crankX, y - crankY) < 82) {
        this.phase = 'placing';
        playGumballPop();
        playSparkleChime();
        this.particles.spawnSparkles(shaftX, basketY, 24, ['#ffe866', '#ff8ec8', '#7ce8ff', '#ffffff']);
        say(`¡Qué genial! ¡Es ${d.label}! Ahora toca el círculo dorado brillante para ponerlo en la casita.`);
        return;
      }
    }

    // 3. Fase PLACING: tocar el punto brillante en la casita para instalar el objeto!
    if (this.phase === 'placing' && d) {
      const sx = this.w * d.spot.nx;
      const sy = this.h * d.spot.ny;
      if (Math.hypot(x - sx, y - sy) < 96) {
        this.placedIds.add(d.id);
        playRainbowGlissando();
        playSound('celebracion');
        this.particles.spawnConfetti(sx, sy, 32);
        this.particles.spawnSparkles(sx, sy, 22);
        this.actors.forEach((a) => { a.happyUntil = now + 1800; });
        if (this.placedIds.size % 2 === 0) this.pickCrutonHideout();
        this.startNextDelivery();
        return;
      }
    }

    // 4. ¿Encontró a Crutón escondido?
    if (this.crutonSpotIdx >= 0) {
      const cd = DELIVERIES[this.crutonSpotIdx];
      const cx = this.w * cd.spot.nx + 38;
      const cy = this.h * cd.spot.ny - 18;
      if (Math.hypot(x - cx, y - cy) < 62) {
        this.crutonSpotIdx = -1;
        playRainbowGlissando();
        playSound('logro');
        this.particles.spawnConfetti(cx, cy, 26);
        say('¡Ji, ji! ¡Encontraste a Crutón escondido en la casita del árbol!');
        setTimeout(() => { if (this.active) this.pickCrutonHideout(); }, 4500);
        return;
      }
    }

    // 5. Interactuar con cualquier objeto YA COLOCADO en la casita!
    for (const item of DELIVERIES) {
      if (!this.placedIds.has(item.id)) continue;
      const ix = this.w * item.spot.nx;
      const iy = this.h * item.spot.ny;
      if (Math.hypot(x - ix, y - iy) < 74) {
        if (item.id === 'lights') {
          this.rainbowLights = !this.rainbowLights;
          playSound('interruptor');
          playLullabyBell();
          say('¡Las luces de hadas cambiaron de color!');
        } else if (item.id === 'swing') {
          this.swingVel += 3.2;
          playSound('soplo');
        } else if (item.id === 'telescope') {
          this.telescopeUntil = now + 2600;
          playSound('mariposa');
          say('¡Mira por el telescopio! ¡Un arcoíris gigante sobre el jardín!');
        } else if (item.id === 'radio') {
          playSound('dj');
          this.particles.spawnEmojiBurst('notas', ix, iy - 16, 6, 160);
          this.actors.forEach((a) => { a.happyUntil = now + 2200; });
          say('¡A bailar con la radio de Musican!');
        } else if (item.id === 'chest') {
          playSound('cintas');
          this.particles.spawnEmojiBurst('globo', ix, iy - 24, 5, 180);
          say('¡Sorpresa del cofre de globos!');
        } else if (item.id === 'teatable') {
          playSound('comer');
          this.particles.spawnEmojiBurst('corazon', ix, iy - 20, 5, 160);
          say('¡Mmm! ¡Merienda de pastelitos en la casita del árbol!');
        } else {
          playSparkleChime();
          this.particles.spawnSparkles(ix, iy, 18);
        }
        return;
      }
    }

    // Si tocó cualquier otro lado en modo 'placing', recordar suavemente dónde va!
    if (this.phase === 'placing' && d) {
      playSound('toque');
      this.particles.spawnSparkles(this.w * d.spot.nx, this.h * d.spot.ny, 14, ['#ffe866', '#ffffff']);
    }
  }

  advanceRope(amount) {
    this.ropeProgress = Math.min(1, this.ropeProgress + amount);
    this.crankAngle += amount * Math.PI * 5;
    playSound('cuerda', { volumeScale: 0.65 });
    playMusicalNote(Math.floor(this.ropeProgress * 5));
    const { shaftX, basketY } = this.getPulleyLayout();
    this.particles.spawnSparkles(shaftX, basketY, 8, ['#ffe866', '#ffffff']);

    if (this.ropeProgress >= 1) {
      this.cranking = false;
      this.phase = 'ready-open';
      playSparkleChime();
      playSound('pop');
      const d = this.getCurrentDelivery();
      say(`¡Subió la canasta! Toca el regalo de ${d.senderName} para abrirlo.`);
    }
  }

  loop(time) {
    if (!this.active) return;
    const delta = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;

    if (this.cranking && this.phase === 'hoisting') {
      this.ropeProgress = Math.min(1, this.ropeProgress + delta * 0.65);
      this.crankAngle += delta * 9;
      this.crankSoundAccum += delta;
      if (this.crankSoundAccum >= 0.18) {
        this.crankSoundAccum = 0;
        playSound('cuerda', { volumeScale: 0.55 });
        playMusicalNote(Math.floor(this.ropeProgress * 5));
      }
      if (this.ropeProgress >= 1) {
        this.cranking = false;
        this.phase = 'ready-open';
        playSparkleChime();
        playSound('pop');
        const d = this.getCurrentDelivery();
        say(`¡Subió la canasta! Toca el regalo de ${d.senderName} para abrirlo.`);
      }
    }

    this.swingVel += (-9.5 * this.swingAngle - 2.0 * this.swingVel) * delta;
    this.swingAngle += this.swingVel * delta;

    this.particles.update(delta);
    this.render(time);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  render(time) {
    const ctx = this.ctx;
    const now = performance.now();
    ctx.clearRect(0, 0, this.w, this.h);

    const wallRight = this.w * 0.74;
    const floorY = this.h * 0.74;

    // 1. Exterior del jardín en la franja derecha (¡donde sube la polea desde el suelo!)
    const sky = ctx.createLinearGradient(wallRight, 0, this.w, this.h);
    sky.addColorStop(0, '#85d6ff');
    sky.addColorStop(0.68, '#d4f5ff');
    sky.addColorStop(0.70, '#78cf68');
    sky.addColorStop(1, '#52ab48');
    ctx.fillStyle = sky;
    ctx.fillRect(wallRight - 10, 0, this.w - wallRight + 10, this.h);

    // Ramas y hojas verdes del árbol afuera
    ctx.fillStyle = '#5ac458';
    ctx.beginPath();
    ctx.arc(this.w - 30, 60, 74, 0, Math.PI * 2);
    ctx.arc(wallRight + 30, 35, 62, 0, Math.PI * 2);
    ctx.fill();

    // 2. Interior acogedor de la casita de madera (74% izquierdo)
    const wallGrad = ctx.createRadialGradient(wallRight * 0.5, this.h * 0.42, 60, wallRight * 0.5, this.h * 0.45, wallRight * 0.85);
    wallGrad.addColorStop(0, '#fbe4be');
    wallGrad.addColorStop(0.65, '#dfa86e');
    wallGrad.addColorStop(1, '#a86b38');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, wallRight, this.h);

    // Piso de tablones de madera
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, this.h);
    floorGrad.addColorStop(0, '#c78a4e');
    floorGrad.addColorStop(1, '#8c5526');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, wallRight, this.h - floorY);

    // Alfombra de hoja tejida
    ctx.fillStyle = '#a2e384';
    ctx.strokeStyle = '#fff5cc';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(wallRight * 0.52, this.h * 0.85, wallRight * 0.34, this.h * 0.085, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pared derecha abierta con balcón de madera hacia la polea!
    ctx.fillStyle = '#995c2e';
    ctx.fillRect(wallRight - 16, 0, 22, this.h * 0.24);
    ctx.fillRect(wallRight - 16, floorY - 36, 22, this.h - floorY + 36);
    // Baranda del balcón
    ctx.fillStyle = '#c48347';
    ctx.fillRect(wallRight - 16, floorY - 36, 56, 14);

    // Ventana redonda central mirando al jardín
    const winX = wallRight * 0.54;
    const winY = this.h * 0.40;
    const winR = Math.min(132, this.h * 0.19);
    ctx.save();
    ctx.beginPath();
    ctx.arc(winX, winY, winR, 0, Math.PI * 2);
    ctx.clip();
    if (this.windowImg.complete && this.windowImg.naturalWidth > 0) {
      ctx.drawImage(this.windowImg, winX - winR * 1.4, winY - winR * 1.05, winR * 2.8, winR * 2.1);
    }
    ctx.restore();
    ctx.strokeStyle = '#9c6234';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(winX, winY, winR + 2, 0, Math.PI * 2); ctx.stroke();

    // 3. Dibujar todos los objetos YA INSTALADOS en la casita!
    if (this.placedIds.has('lights')) {
      ctx.strokeStyle = '#6e4c2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 74); ctx.quadraticCurveTo(wallRight * 0.5, 140, wallRight, 74);
      ctx.stroke();
      const cols = ['#ffe866', '#ff92be', '#7ee8ff', '#b994ff', '#8ef09a'];
      for (let i = 1; i <= 9; i++) {
        const t = i / 10;
        const lx = wallRight * t;
        const ly = 74 + Math.sin(t * Math.PI) * 34;
        const c = this.rainbowLights || now < this.partyUntil ? cols[(i + Math.floor(time / 180)) % cols.length] : '#ffe866';
        const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 24);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, `${c}ee`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(lx, ly, 24, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (this.placedIds.has('bunting')) {
      const fc = ['#ff6f9c', '#ffd44d', '#62d974', '#56d2f5', '#b580ff'];
      for (let i = 0; i < 6; i++) {
        const fx = this.w * (0.06 + i * 0.062);
        const fy = 128 + Math.sin((i / 5) * Math.PI) * 20;
        ctx.fillStyle = fc[i % fc.length];
        ctx.beginPath(); ctx.moveTo(fx - 15, fy); ctx.lineTo(fx + 15, fy); ctx.lineTo(fx, fy + 28); ctx.closePath(); ctx.fill();
      }
    }
    if (this.placedIds.has('radio')) {
      const rx = this.w * 0.14;
      const ry = this.h * 0.48;
      ctx.fillStyle = '#a86936';
      ctx.beginPath(); ctx.roundRect(rx - 52, ry + 26, 104, 14, 7); ctx.fill();
      ctx.fillStyle = '#b580ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(rx - 38, ry - 20, 76, 46, 14); ctx.fill(); ctx.stroke();
      drawObj(ctx, 'notas', rx, ry + 2, 34);
    }
    if (this.placedIds.has('telescope')) {
      const tx = this.w * 0.56;
      const ty = this.h * 0.48;
      ctx.save();
      ctx.strokeStyle = '#6e4522'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - 16, ty + 38); ctx.moveTo(tx, ty); ctx.lineTo(tx + 16, ty + 38); ctx.stroke();
      ctx.translate(tx, ty); ctx.rotate(-0.4);
      ctx.fillStyle = '#ffd44d'; ctx.strokeStyle = '#b57b18'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-30, -10, 60, 20, 8); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (this.placedIds.has('swing')) {
      ctx.save();
      ctx.translate(this.w * 0.68, 0);
      ctx.rotate(this.swingAngle + Math.sin(time / 900) * 0.03);
      const sl = this.h * 0.52;
      ctx.strokeStyle = '#d9b478'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-28, sl); ctx.moveTo(28, 0); ctx.lineTo(28, sl); ctx.stroke();
      ctx.fillStyle = '#ff9ec2'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-46, sl - 10, 92, 24, 12); ctx.fill(); ctx.stroke();
      drawObj(ctx, 'flor', 0, sl - 20, 38);
      ctx.restore();
    }
    if (this.placedIds.has('teatable')) {
      const tx = this.w * 0.36;
      const ty = this.h * 0.78;
      ctx.fillStyle = '#ff94b8'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(tx, ty, 58, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c47c44';
      ctx.fillRect(tx - 34, ty + 14, 10, 34); ctx.fillRect(tx + 24, ty + 14, 10, 34);
      drawObj(ctx, 'helado', tx - 18, ty - 16, 38);
      drawObj(ctx, 'fresa', tx + 20, ty - 14, 34);
    }
    if (this.placedIds.has('chest')) {
      const cx = this.w * 0.16;
      const cy = this.h * 0.80;
      ctx.fillStyle = '#c9783c'; ctx.strokeStyle = '#7a4218'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(cx - 46, cy - 20, 92, 54, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe052';
      ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
    }
    if (this.placedIds.has('plush')) {
      const px = this.w * 0.62;
      const py = this.h * 0.81;
      ctx.fillStyle = '#ff9ec2'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(px - 44, py - 12, 88, 36, 16); ctx.fill(); ctx.stroke();
      drawObj(ctx, 'osito', px, py - 24, 54);
    }

    // Crutón asomándose escondido detrás de una decoración!
    if (this.crutonSpotIdx >= 0) {
      const cd = DELIVERIES[this.crutonSpotIdx];
      const crImg = this.getCharImg('cruton');
      if (crImg.complete && crImg.naturalWidth > 0) {
        const cx = this.w * cd.spot.nx + 38;
        const cy = this.h * cd.spot.ny - 18 + Math.sin(time / 280) * 5;
        ctx.drawImage(crImg, cx - 32, cy - 38, 64, 72);
      }
    }

    // 4. Personajes Doozie & Puggie adentro (sin deformación!)
    const scaleH = clamp(this.h / 720, 0.72, 1.08);
    for (const a of this.actors) {
      drawCharacterSprite(ctx, a, a.baseH * scaleH, time, {});
    }

    // 5. SISTEMA DE POLEA Y CANASTA EN EL BALCÓN DERECHO!
    const { shaftX, crankX, crankY, basketY } = this.getPulleyLayout();
    const d = this.getCurrentDelivery();

    // Viga superior de la polea saliendo del árbol
    ctx.fillStyle = '#8c5324';
    ctx.beginPath();
    ctx.roundRect(wallRight - 10, 146, shaftX - wallRight + 46, 20, 8);
    ctx.fill();

    // Cuerda tensa desde la rueda hasta la polea superior y bajando a la canasta
    ctx.strokeStyle = '#d9b073';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(crankX, crankY);
    ctx.lineTo(shaftX, 166);
    ctx.lineTo(shaftX, basketY - 30);
    ctx.stroke();

    // Polea superior
    ctx.fillStyle = '#c48347';
    ctx.strokeStyle = '#6e3f18';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(shaftX, 166, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Amigo perrito enviando la sorpresa desde el jardín abajo!
    if (d && this.phase !== 'complete') {
      const sImg = this.getCharImg(d.sender);
      if (sImg.complete && sImg.naturalWidth > 0) {
        const sh = 115;
        const sw = (sh * sImg.naturalWidth) / sImg.naturalHeight;
        const hop = Math.abs(Math.sin(time / 240)) * 8;
        ctx.drawImage(sImg, shaftX - sw / 2 + 12, this.h - sh - 8 - hop, sw, sh);
      }
    }

    // Canasta colgante con caja de regalo adentro!
    if (d && (this.phase === 'hoisting' || this.phase === 'ready-open')) {
      ctx.save();
      ctx.translate(shaftX, basketY);
      // Cuerdas de la canasta
      ctx.strokeStyle = '#d9b073'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(-34, 0); ctx.moveTo(0, -30); ctx.lineTo(34, 0); ctx.stroke();
      // Halo pulsante si ya llegó arriba para abrir!
      if (this.phase === 'ready-open') {
        const rg = ctx.createRadialGradient(0, -4, 10, 0, -4, 68);
        rg.addColorStop(0, 'rgba(255, 245, 140, 0.92)');
        rg.addColorStop(1, 'rgba(255, 245, 140, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(0, -4, 68, 0, Math.PI * 2); ctx.fill();
      }
      // Regalo asomando dentro de la canasta
      drawObj(ctx, d.icon, 0, -14, 52);
      // Canasta tejida
      ctx.fillStyle = '#d99852';
      ctx.strokeStyle = '#8c5324';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-40, 0, 80, 42, [6, 6, 18, 18]);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // RUEDA / MANIVELA GRANDE DE LA POLEA (brilla y pulsa cuando hay que subir la canasta!)
    ctx.save();
    ctx.translate(crankX, crankY);
    if (this.phase === 'hoisting') {
      const pulse = 1 + Math.sin(time / 180) * 0.12;
      ctx.strokeStyle = '#ffe247';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, 48 * pulse, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.rotate(this.crankAngle);
    ctx.fillStyle = '#ff94b8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Rayos de la rueda
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
    for (let r = 0; r < 4; r++) {
      const a = (r * Math.PI) / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); ctx.stroke();
    }
    // Mango dorado de manivela
    ctx.fillStyle = '#ffe047';
    ctx.beginPath(); ctx.arc(28, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // 6. Círculo dorado objetivo donde se coloca el regalo abierto (Fase PLACING)!
    if (this.phase === 'placing' && d) {
      const sx = this.w * d.spot.nx;
      const sy = this.h * d.spot.ny;
      const pulse = 1 + Math.sin(time / 170) * 0.12;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(pulse, pulse);
      const gg = ctx.createRadialGradient(0, 0, 10, 0, 0, 68);
      gg.addColorStop(0, 'rgba(255, 245, 145, 0.92)');
      gg.addColorStop(1, 'rgba(255, 245, 145, 0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffe047';
      ctx.lineWidth = 5.5;
      ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      drawObj(ctx, d.icon, 0, 0, 56);
      ctx.restore();
    }

    // Lente del telescopio si se tocó
    if (now < this.telescopeUntil) {
      ctx.save();
      const lx = wallRight * 0.5;
      const ly = this.h * 0.44;
      const lr = 128;
      ctx.fillStyle = 'rgba(24, 18, 52, 0.42)';
      ctx.fillRect(0, 0, this.w, this.h);
      ctx.fillStyle = '#aee5ff';
      ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.fill();
      drawObj(ctx, 'arcoiris', lx, ly, 140);
      ctx.strokeStyle = '#ffd44d'; ctx.lineWidth = 12; ctx.stroke();
      ctx.restore();
    }

    this.particles.drawForeground(ctx);
  }
}
