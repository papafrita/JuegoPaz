// Taller de Arte y Colorear de Perricaja — Plantillas Profesionales de Libro para Colorear + Herramientas Claras!
// - 6 ilustraciones SVG de alta calidad (La Casita, Perrito, Mariposa, Pastelito, Perrito Sirena, Cohete) + Lienzo Libre
// - Herramientas con iconos SVG inconfundibles: Pincel (con color activo), Lápiz Arcoíris, Balde de Relleno (con color activo),
//   Borrador, Pegatinas, Grosor (S/M/L), Deshacer y Limpiar!

import { asset, playMusicalNote, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';

const PALETTE = [
  '#ff5c8a', '#ff924c', '#ffd93b', '#66d96e', '#4cc9f0',
  '#5a7cff', '#b072ff', '#ff9cd6', '#9e6b43', '#362c3d', '#ffffff',
];

const STICKERS = ['estrella', 'huellita', 'arcoiris', 'corazon', 'mariposa', 'flor', 'hueso', 'mono', 'helado'];

const TEMPLATES = [
  { id: 'amigos',           img: 'colorear/amigos.jpg',           label: 'La Casita y todos los amigos' },
  { id: 'doozie',           img: 'colorear/doozie.jpg',           label: 'Doozie' },
  { id: 'puggie',           img: 'colorear/puggie.jpg',           label: 'Puggie' },
  { id: 'doozie-puggie',    img: 'colorear/doozie-puggie.jpg',    label: 'Doozie y Puggie' },
  { id: 'cremita',          img: 'colorear/cremita.jpg',          label: 'Cremita en la cocina' },
  { id: 'pixelin',          img: 'colorear/pixelin.jpg',          label: 'Pixelín' },
  { id: 'cruton-perricaja', img: 'colorear/cruton-perricaja.jpg', label: 'Crutón y Perricaja' },
  { id: 'brillo-de-mar',    img: 'colorear/brillo-de-mar.jpg',    label: 'Brillo de mar' },
  { id: 'blank',            img: null,                            label: 'Lienzo libre' },
];

const BRUSH_SIZES = [14, 26, 42];
const CW = 960;
const CH = 640;

export class ColoringStudioGame {
  constructor(rootEl, { onClose }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.active = false;

    this.tool = 'brush'; // 'brush' | 'rainbow' | 'fill' | 'eraser' | 'sticker'
    this.sizeIdx = 1;
    this.color = PALETTE[0];
    this.selectedSticker = STICKERS[0];
    this.templateId = 'amigos';
    this.drawing = false;
    this.lastPt = null;
    this.rainbowHue = 0;
    this.undoStack = [];
    this.stickerImgs = new Map();
    this.templateImgs = new Map();

    this.buildDOM();
  }

  getStickerImg(name) {
    if (!this.stickerImgs.has(name)) {
      const img = new Image();
      img.src = asset(`objetos/${name}.png`);
      this.stickerImgs.set(name, img);
    }
    return this.stickerImgs.get(name);
  }

  getTemplateImg(svgPath) {
    if (!this.templateImgs.has(svgPath)) {
      const img = new Image();
      img.src = asset(svgPath);
      this.templateImgs.set(svgPath, img);
    }
    return this.templateImgs.get(svgPath);
  }

  buildDOM() {
    this.rootEl.innerHTML = `
      <div class="mg-stage coloring-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Volver a la casita">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <!-- Barra superior con miniaturas reales de cada hoja de colorear! -->
        <div class="mg-top-pills color-template-bar" role="group" aria-label="Elegir dibujo para colorear">
          ${TEMPLATES.map((t, i) => `
            <button class="mg-circle-pill color-tpl-btn" type="button" data-template="${t.id}" data-sound="pop" aria-pressed="${i === 0}" aria-label="${t.label}" title="${t.label}">
              ${t.img
                ? `<img class="color-tpl-thumb" src="${asset(t.img)}" alt="" aria-hidden="true" />`
                : `<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect x="6" y="8" width="28" height="24" rx="5" fill="#ffffff" stroke="#85a6cc" stroke-width="3" stroke-dasharray="4 3"/></svg>`}
            </button>
          `).join('')}
        </div>

        <!-- Barra izquierda con iconos SVG claros e inconfundibles! -->
        <div class="color-left-tools" role="group" aria-label="Herramientas de pintura">
          <!-- PINCEL (se tiñe del color activo!) -->
          <button class="mg-circle-pill color-tool-btn" type="button" data-tool="brush" data-sound="pop" aria-pressed="true" aria-label="Pincel para dibujar" title="Pincel">
            <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
              <path d="M32 7l9 9-16 16-9-9L32 7z" fill="#ffbe55" stroke="#5a3820" stroke-width="2.6" stroke-linejoin="round"/>
              <path d="M16 23l9 9-4 4-9-9 4-4z" fill="#cfdbe6" stroke="#5a3820" stroke-width="2.4"/>
              <path class="svg-active-color" d="M12 27c-4 3-5 8-5 12 5 0 11-1 14-5l-9-7z" fill="${this.color}" stroke="#5a3820" stroke-width="2.6" stroke-linejoin="round"/>
            </svg>
          </button>

          <!-- PINCEL ARCOÍRIS -->
          <button class="mg-circle-pill color-tool-btn" type="button" data-tool="rainbow" data-sound="pop" aria-pressed="false" aria-label="Pincel mágico arcoíris" title="Pincel arcoíris">
            <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
              <defs>
                <linearGradient id="rbToolGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#ff5c8a"/>
                  <stop offset="30%" stop-color="#ffd44d"/>
                  <stop offset="65%" stop-color="#56d2f5"/>
                  <stop offset="100%" stop-color="#b580ff"/>
                </linearGradient>
              </defs>
              <path d="M10 38L30 18" stroke="url(#rbToolGrad)" stroke-width="10" stroke-linecap="round"/>
              <path d="M33 7l2.5 5.5L41 15l-5.5 2.5L33 23l-2.5-5.5L25 15l5.5-2.5L33 7z" fill="#ffe047" stroke="#c97a16" stroke-width="2"/>
              <circle cx="15" cy="14" r="3" fill="#ff6f9c"/>
              <circle cx="38" cy="30" r="3" fill="#56d2f5"/>
            </svg>
          </button>

          <!-- BALDE DE PINTURA PARA RELLENAR (se tiñe del color activo!) -->
          <button class="mg-circle-pill color-tool-btn" type="button" data-tool="fill" data-sound="pop" aria-pressed="false" aria-label="Balde de pintura para rellenar" title="Rellenar con balde">
            <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
              <path d="M21 10l15 15-11 11a4 4 0 0 1-5.6 0L10 26.6a4 4 0 0 1 0-5.6L21 10z" fill="#e8f3ff" stroke="#3c5270" stroke-width="2.8" stroke-linejoin="round"/>
              <path d="M18 14c0-5 7-7 10-2" fill="none" stroke="#3c5270" stroke-width="2.8" stroke-linecap="round"/>
              <path class="svg-active-color" d="M35 24c4 3 7 8 7 12a5 5 0 0 1-10 0c0-3 1.5-8 3-12z" fill="${this.color}" stroke="#3c5270" stroke-width="2.4"/>
              <path class="svg-active-color" d="M12 24h19l-7 10-12-10z" fill="${this.color}" opacity="0.85"/>
            </svg>
          </button>

          <!-- BORRADOR -->
          <button class="mg-circle-pill color-tool-btn" type="button" data-tool="eraser" data-sound="pop" aria-pressed="false" aria-label="Borrador para borrar pintura" title="Borrador">
            <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
              <path d="M24 10l14 14-12 12H16L8 28 24 10z" fill="#ff9bc2" stroke="#5a384a" stroke-width="2.8" stroke-linejoin="round"/>
              <path d="M16 36l-8-8 8-8 10 10-6 6h-4z" fill="#7fd4ff" stroke="#5a384a" stroke-width="2.8" stroke-linejoin="round"/>
              <line x1="12" y1="39" x2="38" y2="39" stroke="#5a384a" stroke-width="3" stroke-linecap="round"/>
            </svg>
          </button>

          <!-- PEGATINAS -->
          <button class="mg-circle-pill color-tool-btn" type="button" data-tool="sticker" data-sound="pop" aria-pressed="false" aria-label="Pegatinas mágicas" title="Pegatinas">
            <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
              <circle cx="24" cy="24" r="17" fill="#fff6cc" stroke="#e09c2b" stroke-width="3"/>
              <path d="M24 11l3.6 7.5 8.2 1.2-6 5.8 1.4 8.2L24 29.8 16.8 33.7l1.4-8.2-6-5.8 8.2-1.2L24 11z" fill="#ffca38" stroke="#c97a16" stroke-width="2" stroke-linejoin="round"/>
            </svg>
          </button>

          <!-- TAMAÑO DEL PINCEL -->
          <button class="mg-circle-pill color-tool-btn" id="col-size-btn" type="button" data-action="size" data-sound="pop" aria-label="Cambiar tamaño del pincel" title="Tamaño del pincel">
            <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
              <circle id="col-size-dot" class="svg-active-color" cx="24" cy="24" r="11" fill="${this.color}" stroke="#485a70" stroke-width="3"/>
            </svg>
          </button>

          <!-- DESHACER -->
          <button class="mg-circle-pill color-tool-btn" type="button" data-action="undo" data-sound="pop" aria-label="Deshacer último trazo" title="Deshacer">
            <svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true"><path d="M13 11L6 18l7 7M7 18h14a8 8 0 1 1 0 16h-4" fill="none" stroke="#4878c9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>

          <!-- LIMPIAR HOJA -->
          <button class="mg-circle-pill color-tool-btn" type="button" data-action="clear" data-sound="pop" aria-label="Borrar todo y empezar de nuevo" title="Limpiar dibujo">
            <svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true">
              <path d="M9 12h18l-2 17a3 3 0 0 1-3 2.5h-8a3 3 0 0 1-3-2.5L9 12z" fill="#ffe0e8" stroke="#e04f70" stroke-width="3" stroke-linejoin="round"/>
              <path d="M6 12h24M14 12V8.5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2V12" fill="none" stroke="#e04f70" stroke-width="3" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <!-- Hoja central (capa pintura + capa líneas limpias SVG!) -->
        <div class="color-paper-wrap">
          <div class="color-paper-frame">
            <canvas id="col-paint-canvas" width="${CW}" height="${CH}"></canvas>
            <canvas id="col-line-canvas" width="${CW}" height="${CH}" aria-hidden="true"></canvas>
          </div>
        </div>

        <!-- Barra derecha de pegatinas -->
        <aside id="col-sticker-bar" class="color-sticker-bar" hidden aria-label="Elegir pegatina">
          ${STICKERS.map((s, i) => `
            <button class="color-sticker-btn" type="button" data-sticker="${s}" data-sound="pop" aria-pressed="${i === 0}" aria-label="Pegatina de ${s}">
              <img src="${asset(`objetos/${s}.png`)}" alt="" aria-hidden="true" />
            </button>
          `).join('')}
        </aside>

        <!-- Barra inferior de colores -->
        <div class="color-swatch-bar" role="group" aria-label="Colores para pintar">
          ${PALETTE.map((hex, i) => `
            <button class="color-swatch" type="button" data-color="${hex}" data-sound="pop" aria-pressed="${i === 0}" style="--swatch:${hex}" aria-label="Color ${i + 1}"></button>
          `).join('')}
        </div>
      </div>
    `;

    this.paintCanvas = this.rootEl.querySelector('#col-paint-canvas');
    this.pctx = this.paintCanvas.getContext('2d', { willReadFrequently: true });
    this.lineCanvas = this.rootEl.querySelector('#col-line-canvas');
    this.lctx = this.lineCanvas.getContext('2d', { willReadFrequently: true });
    this.stickerBar = this.rootEl.querySelector('#col-sticker-bar');
    this.sizeDot = this.rootEl.querySelector('#col-size-dot');

    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());
    this.rootEl.querySelector('[data-action="undo"]').addEventListener('click', () => this.undo());
    this.rootEl.querySelector('[data-action="clear"]').addEventListener('click', () => this.clearPaint(true));
    this.rootEl.querySelector('[data-action="size"]').addEventListener('click', () => {
      this.sizeIdx = (this.sizeIdx + 1) % BRUSH_SIZES.length;
      const radii = [7, 11, 16];
      if (this.sizeDot) this.sizeDot.setAttribute('r', String(radii[this.sizeIdx]));
      playMusicalNote(this.sizeIdx * 2);
    });

    this.rootEl.querySelectorAll('[data-template]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.templateId = btn.dataset.template;
        this.rootEl.querySelectorAll('[data-template]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.drawTemplate();
        this.clearPaint(false);
        playSparkleChime();
        const tpl = TEMPLATES.find((t) => t.id === this.templateId);
        if (tpl) say(`¡A colorear ${tpl.label}!`);
      });
    });

    this.rootEl.querySelectorAll('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.tool = btn.dataset.tool;
        this.rootEl.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.stickerBar.hidden = this.tool !== 'sticker';
        const hints = {
          brush: '¡Pincel listo para pintar!',
          rainbow: '¡Pincel mágico arcoíris!',
          fill: '¡Balde de pintura! Toca un espacio para rellenarlo de color.',
          eraser: '¡Borrador listo!',
          sticker: '¡Elige una pegatina a la derecha y pégala donde quieras!',
        };
        say(hints[this.tool] || '');
      });
    });

    this.rootEl.querySelectorAll('[data-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.color = btn.dataset.color;
        this.syncToolColorPreview();
        if (this.tool === 'sticker' || this.tool === 'rainbow' || this.tool === 'eraser') {
          this.tool = 'brush';
          this.rootEl.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === 'brush')));
          this.stickerBar.hidden = true;
        }
        this.rootEl.querySelectorAll('[data-color]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    this.rootEl.querySelectorAll('[data-sticker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedSticker = btn.dataset.sticker;
        this.rootEl.querySelectorAll('[data-sticker]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    this.paintCanvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.paintCanvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
    this.paintCanvas.addEventListener('pointerup', () => { this.drawing = false; this.lastPt = null; });
    this.paintCanvas.addEventListener('pointercancel', () => { this.drawing = false; this.lastPt = null; });
  }

  syncToolColorPreview() {
    const displayCol = this.color === '#ffffff' ? '#dce6f2' : this.color;
    this.rootEl.querySelectorAll('.svg-active-color').forEach((el) => el.setAttribute('fill', displayCol));
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.drawTemplate();
    if (this.undoStack.length === 0) this.clearPaint(false);
    say('¡Bienvenida al taller de colorear de Perricaja! Elige un dibujo arriba y pinta con pincel, balde de relleno o pegatinas.');
  }

  close() {
    this.active = false;
    this.rootEl.hidden = true;
    if (this.onClose) this.onClose();
  }

  pushUndo() {
    if (this.undoStack.length >= 14) this.undoStack.shift();
    this.undoStack.push(this.pctx.getImageData(0, 0, CW, CH));
  }

  undo() {
    const prev = this.undoStack.pop();
    if (prev) this.pctx.putImageData(prev, 0, 0);
  }

  clearPaint(saveUndo = true) {
    if (saveUndo) this.pushUndo();
    this.pctx.fillStyle = '#ffffff';
    this.pctx.fillRect(0, 0, CW, CH);
  }

  getCanvasPoint(e) {
    const rect = this.paintCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CW,
      y: ((e.clientY - rect.top) / rect.height) * CH,
    };
  }

  onPointerDown(e) {
    e.preventDefault();
    this.paintCanvas.setPointerCapture(e.pointerId);
    const pt = this.getCanvasPoint(e);
    this.pushUndo();

    if (this.tool === 'fill') {
      this.floodFill(Math.round(pt.x), Math.round(pt.y), this.color);
      playSound('agua-splash', { volumeScale: 0.68 });
      playMusicalNote(Math.floor(Math.random() * 6));
      return;
    }

    if (this.tool === 'sticker') {
      const img = this.getStickerImg(this.selectedSticker);
      const drawStamp = () => {
        this.pctx.drawImage(img, pt.x - 46, pt.y - 46, 92, 92);
      };
      if (img.complete && img.naturalWidth > 0) drawStamp();
      else img.onload = drawStamp;
      playSound('pegatina');
      return;
    }

    this.drawing = true;
    this.lastPt = pt;
    playSound('crayones');
    this.drawStroke(pt, pt);
  }

  onPointerMove(e) {
    if (!this.drawing) return;
    const pt = this.getCanvasPoint(e);
    this.drawStroke(this.lastPt || pt, pt);
    this.lastPt = pt;
  }

  drawStroke(a, b) {
    const ctx = this.pctx;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const baseWidth = BRUSH_SIZES[this.sizeIdx];
    ctx.lineWidth = this.tool === 'eraser' ? baseWidth * 1.4 : this.tool === 'rainbow' ? baseWidth * 1.15 : baseWidth;
    if (this.tool === 'rainbow') {
      this.rainbowHue = (this.rainbowHue + 4) % 360;
      ctx.strokeStyle = `hsl(${this.rainbowHue}, 92%, 64%)`;
    } else if (this.tool === 'eraser') {
      ctx.strokeStyle = '#ffffff';
    } else {
      ctx.strokeStyle = this.color;
    }
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.restore();
  }

  // Relleno rápido por líneas que respeta con precisión las líneas oscuras de la plantilla SVG!
  floodFill(startX, startY, hexColor) {
    if (startX < 0 || startX >= CW || startY < 0 || startY >= CH) return;
    const paintImg = this.pctx.getImageData(0, 0, CW, CH);
    const lineImg = this.lctx.getImageData(0, 0, CW, CH);
    const p = paintImg.data;
    const l = lineImg.data;

    const rNew = parseInt(hexColor.slice(1, 3), 16);
    const gNew = parseInt(hexColor.slice(3, 5), 16);
    const bNew = parseInt(hexColor.slice(5, 7), 16);

    const idx0 = (startY * CW + startX) * 4;
    if (l[idx0 + 3] > 90) return;
    const rT = p[idx0];
    const gT = p[idx0 + 1];
    const bT = p[idx0 + 2];
    if (Math.abs(rT - rNew) < 8 && Math.abs(gT - gNew) < 8 && Math.abs(bT - bNew) < 8) return;

    const visited = new Uint8Array(CW * CH);
    const match = (i) => {
      const o = i * 4;
      if (l[o + 3] > 70) return false;
      return Math.abs(p[o] - rT) < 36 && Math.abs(p[o + 1] - gT) < 36 && Math.abs(p[o + 2] - bT) < 36;
    };

    const stack = [[startX, startY]];
    while (stack.length) {
      const [sx, sy] = stack.pop();
      let x = sx;
      let i = sy * CW + x;
      if (visited[i] || !match(i)) continue;
      while (x > 0 && !visited[i - 1] && match(i - 1)) { x--; i--; }
      let spanUp = false;
      let spanDown = false;
      while (x < CW && !visited[i] && match(i)) {
        visited[i] = 1;
        const o = i * 4;
        p[o] = rNew; p[o + 1] = gNew; p[o + 2] = bNew; p[o + 3] = 255;

        if (sy > 0) {
          const up = i - CW;
          if (!spanUp && !visited[up] && match(up)) { stack.push([x, sy - 1]); spanUp = true; }
          else if (spanUp && (visited[up] || !match(up))) spanUp = false;
        }
        if (sy < CH - 1) {
          const dn = i + CW;
          if (!spanDown && !visited[dn] && match(dn)) { stack.push([x, sy + 1]); spanDown = true; }
          else if (spanDown && (visited[dn] || !match(dn))) spanDown = false;
        }
        x++; i++;
      }
    }
    this.pctx.putImageData(paintImg, 0, 0);
  }

  // Dibuja la lámina profesional centrada con proporción real y vuelve transparente el fondo blanco
  // para que la capa de pintura y el balde de relleno funcionen con precisión total!
  drawTemplate() {
    const ctx = this.lctx;
    ctx.clearRect(0, 0, CW, CH);
    const tpl = TEMPLATES.find((t) => t.id === this.templateId);
    if (!tpl || !tpl.img) return;

    const img = this.getTemplateImg(tpl.img);
    const renderLineArt = () => {
      if (this.templateId !== tpl.id) return;
      ctx.clearRect(0, 0, CW, CH);
      const pad = 16;
      const scale = Math.min((CW - pad * 2) / img.naturalWidth, (CH - pad * 2) / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (CW - dw) / 2;
      const dy = (CH - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);

      // Convertir el fondo blanco en transparente manteniendo solo los trazos oscuros nítidos!
      const imgData = ctx.getImageData(0, 0, CW, CH);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 10) continue;
        const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        if (lum > 205) {
          d[i + 3] = 0;
        } else {
          d[i] = 32;
          d[i + 1] = 24;
          d[i + 2] = 38;
          d[i + 3] = Math.min(255, Math.round((215 - lum) * 2.4));
        }
      }
      ctx.putImageData(imgData, 0, 0);
    };

    if (img.complete && img.naturalWidth > 0) renderLineArt();
    else img.onload = renderLineArt;
  }
}
