// Rompecabezas Tradicional y Memoria de Pixelín!
// - Piezas de rompecabezas reales con protuberancias (tabs) y aperturas (blanks) que encajan perfectamente
// - Lista visual (galería) para elegir entre 10 fotos oficiales de la serie
// - 4 piezas (2x2), 6 piezas (3x2), 9 piezas (3x3) + Memoria (6 y 8 cartas)

import { asset, playCharacterReaction, playMusicalNote, playRainbowGlissando, playRetroArcade, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';
import { ParticleSystem } from '../particles.js';

const PUZZLE_STILLS = [
  { file: 'doozie-gallery1.jpg',      label: 'Doozie y sus amigos' },
  { file: 'gamepup-gallery1.jpg',     label: 'Pixelín en la Zona de juegos' },
  { file: 'puggie-gallery1.jpg',      label: 'Puggie feliz' },
  { file: 'creampup-gallery1.jpg',    label: 'Cremita en la cocina' },
  { file: 'swaggywaggy-gallery1.jpg', label: 'Musican bailando' },
  { file: 'seaquin-gallery1.jpg',     label: 'Brillo de mar' },
  { file: 'pixiepup-gallery1.jpg',    label: 'Hada Canina en el jardín' },
  { file: 'dreampup-gallery1.jpg',    label: 'Ensueño entre nubes' },
  { file: 'boxpup-gallery1.jpg',      label: 'Perricaja creando' },
  { file: 'crouton-gallery1.jpg',     label: 'Crutón sonriendo' },
];

const MEMORY_CHARS = [
  { id: 'doozie',        name: 'Doozie' },
  { id: 'puggie',        name: 'Puggie' },
  { id: 'pixelin',       name: 'Pixelín' },
  { id: 'cremita',       name: 'Cremita' },
  { id: 'musican',       name: 'Musican' },
  { id: 'brillo-de-mar', name: 'Brillo de mar' },
  { id: 'hada-canina',   name: 'Hada Canina' },
  { id: 'ensueno',       name: 'Ensueño' },
  { id: 'perricaja',     name: 'Perricaja' },
  { id: 'cruton',        name: 'Crutón' },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Dibuja un lado individual de pieza de rompecabezas tradicional (0=plano, +1=protuberancia afuera, -1=apertura adentro)
function traceJigsawEdge(ctx, x1, y1, x2, y2, dir) {
  if (dir === 0) {
    ctx.lineTo(x2, y2);
    return;
  }
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  // Vector unitario a lo largo del borde (ux, uy) y normal hacia afuera (nx, ny) en recorrido horario
  const ux = dx / len;
  const uy = dy / len;
  const nx = uy * dir;
  const ny = -ux * dir;

  const tabDepth = len * 0.21;
  const p = (t, n) => [x1 + ux * (len * t) + nx * (tabDepth * n), y1 + uy * (len * t) + ny * (tabDepth * n)];

  const [a1x, a1y] = p(0.36, 0);
  const [c1x, c1y] = p(0.41, -0.14);
  const [c2x, c2y] = p(0.30, 0.95);
  const [midx, midy] = p(0.50, 1.0);
  const [c3x, c3y] = p(0.70, 0.95);
  const [c4x, c4y] = p(0.59, -0.14);
  const [a2x, a2y] = p(0.64, 0);

  ctx.lineTo(a1x, a1y);
  ctx.bezierCurveTo(c1x, c1y, c2x, c2y, midx, midy);
  ctx.bezierCurveTo(c3x, c3y, c4x, c4y, a2x, a2y);
  ctx.lineTo(x2, y2);
}

// Traza el contorno completo de una pieza de rompecabezas en (x, y, w, h) con sus 4 bordes { top, right, bottom, left }
function traceJigsawPiece(ctx, x, y, w, h, edges) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  traceJigsawEdge(ctx, x, y, x + w, y, edges.top);
  traceJigsawEdge(ctx, x + w, y, x + w, y + h, edges.right);
  traceJigsawEdge(ctx, x + w, y + h, x, y + h, edges.bottom);
  traceJigsawEdge(ctx, x, y + h, x, y, edges.left);
  ctx.closePath();
}

export class PixelinGames {
  constructor(rootEl, { onClose }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.active = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.particles = new ParticleSystem();

    // Estándar único: Rompecabezas de 16 piezas (4x4) y Memoria de 16 tarjetas (4x4, 8 parejas)
    this.mode = 'puzzle16';
    this.stillIdx = 0;
    this.solvedSet = new Set();
    this.stillImgs = new Map();
    this.pixelinImg = new Image();
    this.pixelinImg.src = asset('personajes/pixelin.png');

    // Puzzle state
    this.pieces = [];
    this.draggingPiece = null;
    this.selectedPiece = null;
    this.puzzleSolved = false;
    this.solvedAt = 0;
    this.boardRect = { x: 80, y: 120, w: 500, h: 320, cols: 2, rows: 2 };

    // Memory state
    this.cards = [];
    this.flippedIndices = [];
    this.lockFlip = false;
    this.memoryWon = false;

    this.buildDOM();
  }

  getStillImg(file) {
    if (!this.stillImgs.has(file)) {
      const img = new Image();
      img.src = asset(`galeria/${file}`);
      this.stillImgs.set(file, img);
    }
    return this.stillImgs.get(file);
  }

  buildDOM() {
    this.rootEl.innerHTML = `
      <div class="mg-stage pixelin-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Volver a la Zona de juegos">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <div class="mg-top-pills" role="group" aria-label="Elegir rompecabezas de 16 piezas o memoria de 16 tarjetas">
          <!-- Galería / Lista de Rompecabezas -->
          <button class="mg-circle-pill" type="button" data-action="gallery" data-sound="pop" aria-label="Elegir foto del rompecabezas" title="Lista de rompecabezas">
            <svg viewBox="0 0 42 42" width="38" height="38" aria-hidden="true">
              <rect x="4" y="6" width="15" height="13" rx="3.5" fill="#ff82ad" stroke="#ffffff" stroke-width="2"/>
              <rect x="23" y="6" width="15" height="13" rx="3.5" fill="#ffd44d" stroke="#ffffff" stroke-width="2"/>
              <rect x="4" y="23" width="15" height="13" rx="3.5" fill="#56d2f5" stroke="#ffffff" stroke-width="2"/>
              <rect x="23" y="23" width="15" height="13" rx="3.5" fill="#78e080" stroke="#ffffff" stroke-width="2"/>
            </svg>
          </button>
          <span class="mg-pill-sep" aria-hidden="true"></span>
          <button class="mg-circle-pill" type="button" data-pmode="puzzle16" data-sound="pop" aria-pressed="true" aria-label="Rompecabezas de 16 piezas" title="Rompecabezas (16 piezas)">
            <span class="px-num-badge">16</span>
          </button>
          <button class="mg-circle-pill" type="button" data-pmode="memory16" data-sound="pop" aria-pressed="false" aria-label="Juego de memoria de 16 tarjetas" title="Memoria (16 tarjetas)">
            <img src="${asset('objetos/huellita.png')}" alt="" aria-hidden="true" />
          </button>
        </div>

        <canvas class="mg-canvas" id="px-puzzle-canvas" aria-label="Rompecabezas tradicional con piezas encajables de Pixelín"></canvas>

        <!-- Lista visual de todos los rompecabezas disponibles -->
        <div class="px-gallery-modal" id="px-gallery-modal" role="dialog" aria-modal="true" aria-label="Lista de rompecabezas" hidden>
          <div class="px-gallery-panel">
            <div class="px-gallery-head">
              <h2>¡Elige tu rompecabezas!</h2>
              <button type="button" class="hud-circle-btn hud-btn-close" id="px-gallery-close" aria-label="Cerrar lista">✕</button>
            </div>
            <div class="px-gallery-grid" id="px-gallery-grid"></div>
          </div>
        </div>

        <div class="px-memory-wrap" id="px-memory-wrap" hidden>
          <div class="px-memory-grid" id="px-memory-grid" aria-label="Cartas de memoria de perritos"></div>
          <img class="px-mascot-corner" src="${asset('personajes/pixelin.png')}" alt="Pixelín" />
        </div>
      </div>
    `;

    this.canvas = this.rootEl.querySelector('#px-puzzle-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.memoryWrap = this.rootEl.querySelector('#px-memory-wrap');
    this.memoryGrid = this.rootEl.querySelector('#px-memory-grid');
    this.galleryModal = this.rootEl.querySelector('#px-gallery-modal');
    this.galleryGrid = this.rootEl.querySelector('#px-gallery-grid');

    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());
    this.rootEl.querySelector('[data-action="gallery"]').addEventListener('click', () => this.openGallery());
    this.rootEl.querySelector('#px-gallery-close').addEventListener('click', () => this.closeGallery());
    this.galleryModal.addEventListener('click', (e) => {
      if (e.target === this.galleryModal) this.closeGallery();
    });

    this.rootEl.querySelectorAll('[data-pmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.mode = btn.dataset.pmode;
        this.rootEl.querySelectorAll('[data-pmode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.closeGallery();
        this.startMode();
      });
    });

    this.canvas.addEventListener('pointerdown', (e) => this.onPuzzleDown(e));
    this.canvas.addEventListener('pointermove', (e) => this.onPuzzleMove(e));
    this.canvas.addEventListener('pointerup', (e) => this.onPuzzleUp(e));
    this.canvas.addEventListener('pointercancel', () => { this.draggingPiece = null; });
    window.addEventListener('resize', () => { if (this.active) this.resize(); });
  }

  openGallery() {
    this.galleryGrid.replaceChildren(
      ...PUZZLE_STILLS.map((still, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'px-gallery-card';
        btn.dataset.selected = String(idx === this.stillIdx);
        btn.dataset.solved = String(this.solvedSet.has(idx));
        btn.setAttribute('aria-label', `Armar rompecabezas: ${still.label}`);
        btn.innerHTML = `
          <img src="${asset(`galeria/${still.file}`)}" alt="${still.label}" loading="lazy" />
          <span>${still.label}</span>
          ${this.solvedSet.has(idx) ? '<b class="px-solved-star" aria-hidden="true">★</b>' : ''}
        `;
        btn.addEventListener('click', () => {
          this.stillIdx = idx;
          if (!this.mode.startsWith('puzzle')) {
            this.mode = 'puzzle16';
            this.rootEl.querySelectorAll('[data-pmode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pmode === 'puzzle16')));
          }
          this.closeGallery();
          this.startMode();
          playSparkleChime();
          say(`¡Vamos a armar ${still.label}!`);
        });
        return btn;
      }),
    );
    this.galleryModal.hidden = false;
    say('¡Elige la foto que más te guste para armar el rompecabezas!');
  }

  closeGallery() {
    this.galleryModal.hidden = true;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(320, window.innerWidth);
    this.h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.mode.startsWith('puzzle')) this.layoutPuzzleGeometry();
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.closeGallery();
    this.resize();
    this.startMode();
    this.lastTime = performance.now();
    this.loop(performance.now());
  }

  close() {
    if (!this.active) return;
    this.active = false;
    cancelAnimationFrame(this.rafId);
    this.closeGallery();
    this.rootEl.hidden = true;
    if (this.onClose) this.onClose();
  }

  startMode() {
    const isPuzzle = this.mode.startsWith('puzzle');
    this.canvas.hidden = !isPuzzle;
    this.memoryWrap.hidden = isPuzzle;
    if (isPuzzle) {
      this.setupPuzzle();
      say(`¡Rompecabezas de ${PUZZLE_STILLS[this.stillIdx].label}! Arrastra cada pieza hasta donde encaja.`);
    } else {
      this.setupMemory();
      say('¡Memoria de Pixelín! Toca dos cartas para encontrar los perritos iguales.');
    }
  }

  getGridDims() {
    return { cols: 4, rows: 4 };
  }

  layoutPuzzleGeometry() {
    const { cols, rows } = this.getGridDims();
    const topPad = 108;
    const isLandscape = this.w >= this.h * 1.05;

    let bw;
    let bh;
    let bx;
    let by;
    if (isLandscape) {
      bw = Math.min(this.w * 0.52, (this.h - topPad - 52) * (16 / 9));
      bh = bw * (9 / 16);
      bx = Math.max(36, this.w * 0.055);
      by = topPad + (this.h - topPad - bh) * 0.5;
    } else {
      bw = Math.min(this.w * 0.86, (this.h - topPad) * 0.42 * (16 / 9));
      bh = bw * (9 / 16);
      bx = (this.w - bw) / 2;
      by = topPad + 16;
    }

    this.boardRect = { x: bx, y: by, w: bw, h: bh, cols, rows };
    const pw = bw / cols;
    const ph = bh / rows;

    const unplaced = this.pieces.filter((p) => !p.placed);
    this.pieces.forEach((p) => {
      p.w = pw;
      p.h = ph;
      p.targetX = bx + p.col * pw;
      p.targetY = by + p.row * ph;
      if (p.placed) {
        p.x = p.targetX;
        p.y = p.targetY;
      }
    });

    // Bandeja ordenada en 4x4 para las 16 piezas con espacio para las protuberancias!
    if (isLandscape) {
      const trayLeft = bx + bw + 34;
      const trayW = Math.max(pw * 2.2, this.w - trayLeft - 18);
      const trayCols = 4;
      const cellW = trayW / trayCols;
      const trayRows = Math.ceil(unplaced.length / trayCols);
      const cellH = Math.min(ph * 1.4, (this.h - topPad - 26) / Math.max(1, trayRows));
      const scale = Math.min(0.74, (cellW * 0.72) / pw, (cellH * 0.72) / ph);
      unplaced.forEach((p, i) => {
        const tc = i % trayCols;
        const tr = Math.floor(i / trayCols);
        p.trayScale = scale;
        p.homeX = trayLeft + tc * cellW + (cellW - pw * scale) * 0.5;
        p.homeY = topPad + 16 + tr * cellH + (cellH - ph * scale) * 0.5;
        if (this.draggingPiece !== p) {
          p.x = p.homeX;
          p.y = p.homeY;
        }
      });
    } else {
      const trayTop = by + bh + 28;
      const trayCols = 4;
      const cellW = (this.w - 30) / trayCols;
      const trayRows = Math.ceil(unplaced.length / trayCols);
      const cellH = Math.min(ph * 1.35, (this.h - trayTop - 18) / Math.max(1, trayRows));
      const scale = Math.min(0.72, (cellW * 0.70) / pw, (cellH * 0.70) / ph);
      unplaced.forEach((p, i) => {
        const tc = i % trayCols;
        const tr = Math.floor(i / trayCols);
        p.trayScale = scale;
        p.homeX = 15 + tc * cellW + (cellW - pw * scale) * 0.5;
        p.homeY = trayTop + tr * cellH + (cellH - ph * scale) * 0.5;
        if (this.draggingPiece !== p) {
          p.x = p.homeX;
          p.y = p.homeY;
        }
      });
    }
  }

  setupPuzzle() {
    const still = PUZZLE_STILLS[this.stillIdx];
    this.getStillImg(still.file);
    const { cols, rows } = this.getGridDims();

    // Generar bordes encajables consistentes entre piezas vecinas (+1 protuberancia, -1 apertura)
    const hEdges = Array.from({ length: rows - 1 }, () =>
      Array.from({ length: cols }, () => (Math.random() < 0.5 ? 1 : -1)),
    );
    const vEdges = Array.from({ length: rows }, () =>
      Array.from({ length: cols - 1 }, () => (Math.random() < 0.5 ? 1 : -1)),
    );

    const list = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        list.push({
          id: `${r}-${c}`,
          row: r,
          col: c,
          edges: {
            top: r === 0 ? 0 : -hEdges[r - 1][c],
            bottom: r === rows - 1 ? 0 : hEdges[r][c],
            left: c === 0 ? 0 : -vEdges[r][c - 1],
            right: c === cols - 1 ? 0 : vEdges[r][c],
          },
          placed: false,
          x: 0,
          y: 0,
          homeX: 0,
          homeY: 0,
          targetX: 0,
          targetY: 0,
          w: 100,
          h: 100,
          trayScale: 0.72,
          popScale: 1,
        });
      }
    }
    this.pieces = shuffle(list);
    this.draggingPiece = null;
    this.selectedPiece = null;
    this.puzzleSolved = false;
    this.layoutPuzzleGeometry();
  }

  placePiece(p) {
    p.placed = true;
    p.x = p.targetX;
    p.y = p.targetY;
    p.popScale = 1.15;
    this.selectedPiece = null;
    this.draggingPiece = null;
    playMusicalNote((p.row * 3 + p.col) % 6);
    playSparkleChime();
    this.particles.spawnSparkles(p.targetX + p.w / 2, p.targetY + p.h / 2, 22);

    if (this.pieces.every((item) => item.placed)) {
      this.puzzleSolved = true;
      this.solvedSet.add(this.stillIdx);
      this.solvedAt = performance.now();
      playRainbowGlissando();
      playSound('celebracion');
      this.particles.spawnConfetti(this.boardRect.x + this.boardRect.w / 2, this.boardRect.y + this.boardRect.h / 2, 48);
      say(`¡Súper campeona! ¡Armaste el rompecabezas de ${PUZZLE_STILLS[this.stillIdx].label}! Toca la foto para armar otro.`);
    }
  }

  onPuzzleDown(event) {
    if (!this.active || !this.mode.startsWith('puzzle')) return;
    if (this.puzzleSolved) {
      this.stillIdx = (this.stillIdx + 1) % PUZZLE_STILLS.length;
      this.setupPuzzle();
      playSparkleChime();
      say(`¡Nuevo rompecabezas de ${PUZZLE_STILLS[this.stillIdx].label}!`);
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    for (let i = this.pieces.length - 1; i >= 0; i--) {
      const p = this.pieces[i];
      if (p.placed) continue;
      const sc = this.selectedPiece === p ? 0.88 : p.trayScale;
      const pad = Math.min(p.w, p.h) * 0.22;
      if (x >= p.x - pad && x <= p.x + p.w * sc + pad && y >= p.y - pad && y <= p.y + p.h * sc + pad) {
        this.canvas.setPointerCapture(event.pointerId);
        this.draggingPiece = p;
        this.selectedPiece = p;
        p.moved = false;
        this.pieces.splice(i, 1);
        this.pieces.push(p);
        playSound('pop');
        return;
      }
    }

    // Toque amigable para encajar si ya hay una pieza seleccionada
    if (this.selectedPiece && !this.selectedPiece.placed) {
      const p = this.selectedPiece;
      const cx = p.targetX + p.w / 2;
      const cy = p.targetY + p.h / 2;
      if (Math.hypot(x - cx, y - cy) < Math.max(p.w, p.h) * 0.72) {
        this.placePiece(p);
      }
    }
  }

  onPuzzleMove(event) {
    if (!this.draggingPiece) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const p = this.draggingPiece;
    p.moved = true;
    p.x = x - p.w * 0.5;
    p.y = y - p.h * 0.5;
  }

  onPuzzleUp() {
    if (!this.draggingPiece) return;
    const p = this.draggingPiece;
    this.draggingPiece = null;

    const dist = Math.hypot((p.x + p.w / 2) - (p.targetX + p.w / 2), (p.y + p.h / 2) - (p.targetY + p.h / 2));
    if (dist < Math.max(p.w, p.h) * 0.56) {
      this.placePiece(p);
    } else if (p.moved) {
      p.x = p.homeX;
      p.y = p.homeY;
      playSound('toque');
    }
  }

  // ===== MEMORY CARD LOGIC (Estándar único de 16 tarjetas = 8 parejas en grilla 4x4!) =====
  setupMemory() {
    const pairCount = 8;
    const chosen = shuffle(MEMORY_CHARS).slice(0, pairCount);
    this.cards = shuffle([...chosen, ...chosen]).map((c, idx) => ({
      idx,
      charId: c.id,
      name: c.name,
      flipped: false,
      matched: false,
    }));
    this.flippedIndices = [];
    this.lockFlip = false;
    this.memoryWon = false;

    this.memoryGrid.dataset.cols = '4';
    this.memoryGrid.replaceChildren(
      ...this.cards.map((card) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'px-mem-card';
        btn.dataset.idx = String(card.idx);
        btn.dataset.flipped = 'false';
        btn.dataset.matched = 'false';
        btn.setAttribute('aria-label', 'Carta de perrito boca abajo');
        btn.innerHTML = `
          <span class="px-card-inner">
            <span class="px-card-back">
              <img src="${asset('objetos/huellita.png')}" alt="" aria-hidden="true" />
            </span>
            <span class="px-card-front">
              <img src="${asset(`personajes/${card.charId}.png`)}" alt="${card.name}" />
            </span>
          </span>
        `;
        btn.addEventListener('click', () => this.flipCard(card.idx, btn));
        return btn;
      }),
    );
  }

  flipCard(idx, btnEl) {
    if (this.lockFlip || this.memoryWon) return;
    const card = this.cards[idx];
    if (!card || card.flipped || card.matched) return;

    card.flipped = true;
    btnEl.dataset.flipped = 'true';
    btnEl.setAttribute('aria-label', card.name);
    playRetroArcade();
    this.flippedIndices.push(idx);

    if (this.flippedIndices.length === 2) {
      const [i1, i2] = this.flippedIndices;
      const c1 = this.cards[i1];
      const c2 = this.cards[i2];
      const b1 = this.memoryGrid.querySelector(`[data-idx="${i1}"]`);
      const b2 = this.memoryGrid.querySelector(`[data-idx="${i2}"]`);

      if (c1.charId === c2.charId) {
        c1.matched = true;
        c2.matched = true;
        b1.dataset.matched = 'true';
        b2.dataset.matched = 'true';
        this.flippedIndices = [];
        playSound('logro');
        const spoke = playCharacterReaction(c1.charId, 'alegria');

        if (this.cards.every((c) => c.matched)) {
          this.memoryWon = true;
          playSound('celebracion');
          say('¡Hurra! ¡Encontraste a todos los perritos gemelos! ¡Qué gran memoria!', { delayMs: spoke ? 800 : 250 });
          setTimeout(() => {
            if (this.active && this.mode.startsWith('memory')) this.setupMemory();
          }, 2600);
        } else {
          say(`¡Sí! ¡Encontraste a ${c1.name}!`, { delayMs: spoke ? 800 : 200 });
        }
      } else {
        this.lockFlip = true;
        setTimeout(() => {
          c1.flipped = false;
          c2.flipped = false;
          if (b1) { b1.dataset.flipped = 'false'; b1.setAttribute('aria-label', 'Carta de perrito boca abajo'); }
          if (b2) { b2.dataset.flipped = 'false'; b2.setAttribute('aria-label', 'Carta de perrito boca abajo'); }
          this.flippedIndices = [];
          this.lockFlip = false;
        }, 950);
      }
    }
  }

  // ===== PUZZLE RENDER LOOP =====
  renderPuzzle(time) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    ctx.clearRect(0, 0, w, h);

    // Fondo arcade-pastel de Pixelín
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#362c6e');
    bg.addColorStop(0.5, '#5942a8');
    bg.addColorStop(1, '#3085b8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 16; i++) {
      const sx = ((i * 197 + time * 0.015) % (w + 40)) - 20;
      const sy = (i * 113) % h;
      ctx.fillStyle = `rgba(255, 240, 170, ${0.18 + Math.sin(time / 400 + i) * 0.14})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    const { x: bx, y: by, w: bw, h: bh, cols, rows } = this.boardRect;
    const still = PUZZLE_STILLS[this.stillIdx];
    const img = this.getStillImg(still.file);
    const imgOk = img && img.complete && img.naturalWidth > 0;

    // Marco brillante de tablero
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.shadowColor = 'rgba(20, 12, 54, 0.38)';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.roundRect(bx - 16, by - 16, bw + 32, bh + 32, 26);
    ctx.fill();
    ctx.restore();

    // Imagen guía suave dentro del tablero
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.clip();
    ctx.fillStyle = '#e7ecff';
    ctx.fillRect(bx, by, bw, bh);
    if (imgOk) {
      ctx.globalAlpha = this.puzzleSolved ? 1 : 0.25;
      ctx.drawImage(img, bx, by, bw, bh);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Siluetas encajables reales de cada pieza sobre el tablero!
    if (!this.puzzleSolved) {
      ctx.save();
      ctx.strokeStyle = 'rgba(92, 72, 168, 0.42)';
      ctx.lineWidth = 2.5;
      for (const p of this.pieces) {
        if (p.placed) continue;
        traceJigsawPiece(ctx, p.targetX, p.targetY, p.w, p.h, p.edges);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Resaltado dorado pulsante en la silueta exacta de la pieza arrastrada/seleccionada!
    const activePiece = this.draggingPiece || (this.selectedPiece && !this.selectedPiece.placed ? this.selectedPiece : null);
    if (activePiece && !this.puzzleSolved) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 88, ${0.72 + Math.sin(time / 170) * 0.28})`;
      ctx.lineWidth = 6;
      traceJigsawPiece(ctx, activePiece.targetX, activePiece.targetY, activePiece.w, activePiece.h, activePiece.edges);
      ctx.stroke();
      ctx.restore();
    }

    // Dibujar piezas con forma de rompecabezas real (protuberancias + aperturas!)
    const drawPiece = (p) => {
      const isDrag = this.draggingPiece === p;
      const isSel = this.selectedPiece === p && !p.placed;
      const sc = p.placed ? p.popScale : isDrag ? 1.03 : isSel ? 0.88 : p.trayScale;
      const dw = p.w * sc;
      const dh = p.h * sc;
      const dx = p.placed ? p.targetX - (dw - p.w) / 2 : p.x;
      const dy = p.placed ? p.targetY - (dh - p.h) / 2 : p.y;

      // Sombra proyectada antes de recortar
      if (!p.placed) {
        ctx.save();
        ctx.shadowColor = isDrag || isSel ? 'rgba(255, 214, 70, 0.72)' : 'rgba(20, 12, 54, 0.44)';
        ctx.shadowBlur = isDrag ? 22 : 12;
        ctx.shadowOffsetY = isDrag ? 10 : 5;
        ctx.fillStyle = '#ffffff';
        traceJigsawPiece(ctx, dx, dy, dw, dh, p.edges);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      traceJigsawPiece(ctx, dx, dy, dw, dh, p.edges);
      ctx.clip();

      if (imgOk) {
        // Mapear la imagen completa en el espacio de la pieza para que las protuberancias muestren la foto exacta!
        ctx.drawImage(img, dx - p.col * dw, dy - p.row * dh, dw * cols, dh * rows);
      } else {
        ctx.fillStyle = '#9acbff';
        ctx.fillRect(dx - dw * 0.3, dy - dh * 0.3, dw * 1.6, dh * 1.6);
      }
      ctx.restore();

      // Contorno nítido de pieza (desaparece al completar para ver la foto entera limpia!)
      if (!p.placed || !this.puzzleSolved) {
        ctx.save();
        ctx.strokeStyle = isDrag || isSel ? '#ffe259' : 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = isDrag || isSel ? 4.5 : 2.8;
        traceJigsawPiece(ctx, dx, dy, dw, dh, p.edges);
        ctx.stroke();
        ctx.restore();
      }
    };

    this.pieces.filter((p) => p.placed).forEach(drawPiece);
    this.pieces.filter((p) => !p.placed).forEach(drawPiece);

    // Mascota Pixelín celebrando en la esquina inferior izquierda
    if (this.pixelinImg.complete && this.pixelinImg.naturalWidth > 0) {
      const bounce = this.puzzleSolved ? Math.abs(Math.sin(time / 150)) * 22 : Math.sin(time / 550) * 5;
      const ph = Math.min(126, h * 0.21);
      const pw = (ph * this.pixelinImg.naturalWidth) / this.pixelinImg.naturalHeight;
      ctx.drawImage(this.pixelinImg, 16, h - ph - 12 - bounce, pw, ph);
    }

    this.particles.drawForeground(ctx);
  }

  loop(time) {
    if (!this.active) return;
    const delta = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;

    this.pieces.forEach((p) => {
      p.popScale += (1 - p.popScale) * Math.min(1, delta * 10);
    });
    this.particles.update(delta);
    if (this.mode.startsWith('puzzle')) this.renderPuzzle(time);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }
}
