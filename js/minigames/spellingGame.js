// ¡A Deletrear con Doozie! — Juego Interactivo de Letras y Palabras para 4+ años!
// 1. Muestra la imagen grande de un personaje, animal u objeto (¡toca la foto para escuchar la palabra!)
// 2. Muestra los espacios en blanco para colocar cada letra (con opción de pista suave para 4 años)
// 3. Muestra abajo las letras desordenadas para arrastrar (drag & drop) o tocar hasta su lugar!

import { asset, playMusicalNote, playRainbowGlissando, playSound, playSparkleChime, say } from '../audio.js?v=20261221-sfx3';
import { ParticleSystem } from '../particles.js';
import { getSettings, onSettingsChange, updateSettings } from '../settings.js';

const LETTER_COLORS = [
  { bg: '#ff6f9c', lip: '#c93c6c' },
  { bg: '#ff9c5c', lip: '#cc6828' },
  { bg: '#ffd242', lip: '#c99814' },
  { bg: '#62d974', lip: '#35a346' },
  { bg: '#4cc9f0', lip: '#2194ba' },
  { bg: '#9f7bff', lip: '#6c47cc' },
];

// Ilustraciones SVG locales súper tiernas para animales extra (100% offline!)
function makeAnimalSvgDataUrl(kind) {
  const shapes = {
    gato: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <polygon points="36,78 44,24 80,54" fill="#ffb36b" stroke="#6e4220" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="144,78 136,24 100,54" fill="#ffb36b" stroke="#6e4220" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="46,70 50,38 72,56" fill="#ff9cc2"/>
      <polygon points="134,70 130,38 108,56" fill="#ff9cc2"/>
      <ellipse cx="90" cy="102" rx="62" ry="54" fill="#ffc27a" stroke="#6e4220" stroke-width="5"/>
      <circle cx="66" cy="94" r="9" fill="#3a2416"/><circle cx="114" cy="94" r="9" fill="#3a2416"/>
      <circle cx="63" cy="90" r="3" fill="#fff"/><circle cx="111" cy="90" r="3" fill="#fff"/>
      <polygon points="82,108 98,108 90,118" fill="#ff6f9c"/>
      <path d="M74 124 Q82 132 90 120 Q98 132 106 124" fill="none" stroke="#6e4220" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="24" y1="106" x2="54" y2="110" stroke="#6e4220" stroke-width="4" stroke-linecap="round"/>
      <line x1="24" y1="120" x2="54" y2="118" stroke="#6e4220" stroke-width="4" stroke-linecap="round"/>
      <line x1="156" y1="106" x2="126" y2="110" stroke="#6e4220" stroke-width="4" stroke-linecap="round"/>
      <line x1="156" y1="120" x2="126" y2="118" stroke="#6e4220" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
    pato: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <ellipse cx="92" cy="126" rx="58" ry="38" fill="#ffe156" stroke="#9c7212" stroke-width="5"/>
      <circle cx="90" cy="72" r="44" fill="#ffe86b" stroke="#9c7212" stroke-width="5"/>
      <ellipse cx="90" cy="86" rx="22" ry="11" fill="#ff9438" stroke="#9c7212" stroke-width="4"/>
      <circle cx="72" cy="64" r="7.5" fill="#3a2810"/><circle cx="108" cy="64" r="7.5" fill="#3a2810"/>
      <circle cx="70" cy="61" r="2.5" fill="#fff"/><circle cx="106" cy="61" r="2.5" fill="#fff"/>
      <path d="M52 122 Q74 106 94 126 Q74 146 52 122Z" fill="#ffd238" stroke="#9c7212" stroke-width="4"/>
    </svg>`,
    pez: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <polygon points="128,90 166,52 166,128" fill="#56d2f5" stroke="#226e94" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="84" cy="90" rx="58" ry="44" fill="#6be0ff" stroke="#226e94" stroke-width="5"/>
      <path d="M74 48 Q92 90 74 132" fill="none" stroke="#ff8cc2" stroke-width="10" stroke-linecap="round"/>
      <path d="M98 52 Q114 90 98 128" fill="none" stroke="#ffe156" stroke-width="9" stroke-linecap="round"/>
      <circle cx="52" cy="80" r="9" fill="#1e3547"/><circle cx="49" cy="77" r="3" fill="#fff"/>
      <path d="M36 98 Q48 110 60 100" fill="none" stroke="#226e94" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
    rana: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <circle cx="56" cy="54" r="24" fill="#7be06c" stroke="#2d7a36" stroke-width="5"/>
      <circle cx="124" cy="54" r="24" fill="#7be06c" stroke="#2d7a36" stroke-width="5"/>
      <circle cx="56" cy="54" r="13" fill="#fff"/><circle cx="124" cy="54" r="13" fill="#fff"/>
      <circle cx="56" cy="54" r="7" fill="#22361e"/><circle cx="124" cy="54" r="7" fill="#22361e"/>
      <ellipse cx="90" cy="106" rx="66" ry="50" fill="#7be06c" stroke="#2d7a36" stroke-width="5"/>
      <ellipse cx="90" cy="124" rx="44" ry="26" fill="#d8fab8"/>
      <circle cx="48" cy="104" r="10" fill="#ff9cc2" opacity="0.75"/>
      <circle cx="132" cy="104" r="10" fill="#ff9cc2" opacity="0.75"/>
      <path d="M62 104 Q90 128 118 104" fill="none" stroke="#2d7a36" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
    leon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <circle cx="90" cy="92" r="68" fill="#f58a38" stroke="#8c4412" stroke-width="5"/>
      <circle cx="48" cy="48" r="18" fill="#ffd25a" stroke="#8c4412" stroke-width="4.5"/>
      <circle cx="132" cy="48" r="18" fill="#ffd25a" stroke="#8c4412" stroke-width="4.5"/>
      <circle cx="90" cy="96" r="46" fill="#ffda6b" stroke="#8c4412" stroke-width="4.5"/>
      <circle cx="72" cy="88" r="7.5" fill="#3a2210"/><circle cx="108" cy="88" r="7.5" fill="#3a2210"/>
      <polygon points="82,102 98,102 90,112" fill="#8c4412"/>
      <path d="M74 118 Q82 126 90 116 Q98 126 106 118" fill="none" stroke="#8c4412" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
    vaca: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <ellipse cx="42" cy="64" rx="22" ry="12" transform="rotate(-24 42 64)" fill="#ffffff" stroke="#453a42" stroke-width="5"/>
      <ellipse cx="138" cy="64" rx="22" ry="12" transform="rotate(24 138 64)" fill="#ffffff" stroke="#453a42" stroke-width="5"/>
      <path d="M56 42 Q50 22 64 26" fill="none" stroke="#e0b566" stroke-width="9" stroke-linecap="round"/>
      <path d="M124 42 Q130 22 116 26" fill="none" stroke="#e0b566" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="90" cy="92" rx="58" ry="52" fill="#ffffff" stroke="#453a42" stroke-width="5"/>
      <ellipse cx="64" cy="68" rx="18" ry="14" fill="#453a42"/>
      <circle cx="68" cy="84" r="7.5" fill="#2e242c"/><circle cx="112" cy="84" r="7.5" fill="#2e242c"/>
      <ellipse cx="90" cy="120" rx="44" ry="28" fill="#ffb8cf" stroke="#453a42" stroke-width="4.5"/>
      <circle cx="74" cy="116" r="5" fill="#8a4c62"/><circle cx="106" cy="116" r="5" fill="#8a4c62"/>
    </svg>`,
    cerdo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <polygon points="40,72 48,28 80,52" fill="#ff9cc2" stroke="#9c4266" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="140,72 132,28 100,52" fill="#ff9cc2" stroke="#9c4266" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="90" cy="96" r="60" fill="#ffb3d1" stroke="#9c4266" stroke-width="5"/>
      <circle cx="66" cy="84" r="8" fill="#3a1c28"/><circle cx="114" cy="84" r="8" fill="#3a1c28"/>
      <ellipse cx="90" cy="110" rx="28" ry="19" fill="#ff85b5" stroke="#9c4266" stroke-width="4.5"/>
      <ellipse cx="80" cy="110" rx="4.5" ry="7" fill="#7d2c4c"/><ellipse cx="100" cy="110" rx="4.5" ry="7" fill="#7d2c4c"/>
    </svg>`,
    conejo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <ellipse cx="64" cy="48" rx="18" ry="42" transform="rotate(-10 64 48)" fill="#ffffff" stroke="#7a6885" stroke-width="5"/>
      <ellipse cx="116" cy="48" rx="18" ry="42" transform="rotate(10 116 48)" fill="#ffffff" stroke="#7a6885" stroke-width="5"/>
      <ellipse cx="64" cy="50" rx="9" ry="26" transform="rotate(-10 64 50)" fill="#ffb8d6"/>
      <ellipse cx="116" cy="50" rx="9" ry="26" transform="rotate(10 116 50)" fill="#ffb8d6"/>
      <ellipse cx="90" cy="112" rx="56" ry="48" fill="#ffffff" stroke="#7a6885" stroke-width="5"/>
      <circle cx="68" cy="106" r="8" fill="#362840"/><circle cx="112" cy="106" r="8" fill="#362840"/>
      <polygon points="82,118 98,118 90,127" fill="#ff7aa8"/>
      <path d="M76 134 Q83 142 90 132 Q97 142 104 134" fill="none" stroke="#7a6885" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
    pulpo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <path d="M44 126 Q34 156 54 156 Q68 156 70 132 M78 134 Q76 160 90 160 Q104 160 102 134 M110 132 Q112 156 126 156 Q146 156 136 126" fill="none" stroke="#c37aff" stroke-width="14" stroke-linecap="round"/>
      <circle cx="90" cy="84" r="54" fill="#c37aff" stroke="#6c38a8" stroke-width="5"/>
      <circle cx="68" cy="86" r="9" fill="#2c1645"/><circle cx="112" cy="86" r="9" fill="#2c1645"/>
      <circle cx="65" cy="82" r="3" fill="#fff"/><circle cx="109" cy="82" r="3" fill="#fff"/>
      <path d="M78 106 Q90 118 102 106" fill="none" stroke="#2c1645" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
    buho: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <ellipse cx="90" cy="98" rx="58" ry="62" fill="#a87654" stroke="#5c3a22" stroke-width="5"/>
      <ellipse cx="90" cy="126" rx="34" ry="26" fill="#f5deb8"/>
      <circle cx="66" cy="78" r="24" fill="#ffffff" stroke="#5c3a22" stroke-width="4.5"/>
      <circle cx="114" cy="78" r="24" fill="#ffffff" stroke="#5c3a22" stroke-width="4.5"/>
      <circle cx="68" cy="78" r="10" fill="#2e1e14"/><circle cx="112" cy="78" r="10" fill="#2e1e14"/>
      <polygon points="82,94 98,94 90,108" fill="#ffb838" stroke="#5c3a22" stroke-width="3.5" stroke-linejoin="round"/>
    </svg>`,
    tortuga: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <circle cx="144" cy="100" r="24" fill="#7be074" stroke="#2d7a36" stroke-width="5"/>
      <circle cx="152" cy="94" r="4.5" fill="#1e381e"/>
      <rect x="46" y="122" width="22" height="24" rx="10" fill="#7be074" stroke="#2d7a36" stroke-width="4.5"/>
      <rect x="104" y="122" width="22" height="24" rx="10" fill="#7be074" stroke="#2d7a36" stroke-width="4.5"/>
      <path d="M26 122 C26 56 134 56 134 122 Z" fill="#4eb85c" stroke="#2d7a36" stroke-width="5"/>
      <circle cx="80" cy="94" r="18" fill="#ffe066" opacity="0.75"/>
    </svg>`,
  };
  return `data:image/svg+xml;utf8,${encodeURIComponent(shapes[kind] || shapes.gato)}`;
}

const CATEGORIES = [
  {
    id: 'personajes',
    icon: 'personajes/doozie.png',
    label: 'Personajes',
    words: [
      { word: 'DOOZIE',    img: () => asset('personajes/doozie.png') },
      { word: 'PUGGIE',    img: () => asset('personajes/puggie.png') },
      { word: 'HADA',      img: () => asset('personajes/hada-canina.png') },
      { word: 'BRILLO',    img: () => asset('personajes/brillo-de-mar.png') },
      { word: 'CRUTÓN',    img: () => asset('personajes/cruton.png') },
      { word: 'CREMITA',   img: () => asset('personajes/cremita.png') },
      { word: 'MUSICAN',   img: () => asset('personajes/musican.png') },
      { word: 'ENSUEÑO',   img: () => asset('personajes/ensueno.png') },
      { word: 'PIXELÍN',   img: () => asset('personajes/pixelin.png') },
      { word: 'PERRICAJA', img: () => asset('personajes/perricaja.png') },
    ],
  },
  {
    id: 'animales',
    icon: 'objetos/perrito.png',
    label: 'Animales',
    words: [
      { word: 'OSO',      img: () => asset('objetos/osito.png') },
      { word: 'PEZ',      img: () => makeAnimalSvgDataUrl('pez') },
      { word: 'GATO',     img: () => makeAnimalSvgDataUrl('gato') },
      { word: 'PATO',     img: () => makeAnimalSvgDataUrl('pato') },
      { word: 'RANA',     img: () => makeAnimalSvgDataUrl('rana') },
      { word: 'VACA',     img: () => makeAnimalSvgDataUrl('vaca') },
      { word: 'BÚHO',     img: () => makeAnimalSvgDataUrl('buho') },
      { word: 'LEÓN',     img: () => makeAnimalSvgDataUrl('leon') },
      { word: 'PERRO',    img: () => asset('objetos/perrito.png') },
      { word: 'CERDO',    img: () => makeAnimalSvgDataUrl('cerdo') },
      { word: 'PULPO',    img: () => makeAnimalSvgDataUrl('pulpo') },
      { word: 'ABEJA',    img: () => asset('objetos/props3d/puppy-bee.png') },
      { word: 'CONEJO',   img: () => makeAnimalSvgDataUrl('conejo') },
      { word: 'TORTUGA',  img: () => makeAnimalSvgDataUrl('tortuga') },
      { word: 'MARIPOSA', img: () => asset('objetos/mariposa.png') },
    ],
  },
  {
    id: 'frutas',
    icon: 'objetos/fresa.png',
    label: 'Frutas y dulces',
    words: [
      { word: 'KIWI',    img: () => asset('objetos/kiwi.png') },
      { word: 'UVAS',    img: () => asset('objetos/uvas.png') },
      { word: 'VASO',    img: () => asset('objetos/vaso.png') },
      { word: 'FRESA',   img: () => asset('objetos/fresa.png') },
      { word: 'HUESO',   img: () => asset('objetos/hueso.png') },
      { word: 'MELÓN',   img: () => asset('objetos/melon.png') },
      { word: 'HELADO',  img: () => asset('objetos/helado.png') },
      { word: 'PALETA',  img: () => asset('objetos/paleta.png') },
      { word: 'SANDÍA',  img: () => asset('objetos/sandia.png') },
      { word: 'MANZANA', img: () => asset('objetos/manzana.png') },
      { word: 'PLÁTANO', img: () => asset('objetos/platano.png') },
    ],
  },
  {
    id: 'objetos',
    icon: 'objetos/sol.png',
    label: 'Objetos y mundo',
    words: [
      { word: 'SOL',      img: () => asset('objetos/sol.png') },
      { word: 'LUNA',     img: () => asset('objetos/luna.png') },
      { word: 'CASA',     img: () => asset('objetos/casa.png') },
      { word: 'FLOR',     img: () => asset('objetos/flor.png') },
      { word: 'NUBE',     img: () => asset('objetos/nube.png') },
      { word: 'MOÑO',     img: () => asset('objetos/mono.png') },
      { word: 'GOTA',     img: () => asset('objetos/gota.png') },
      { word: 'GLOBO',    img: () => asset('objetos/globo.png') },
      { word: 'LIBRO',    img: () => asset('objetos/libros.png') },
      { word: 'MANDO',    img: () => asset('objetos/mando.png') },
      { word: 'PIANO',    img: () => asset('objetos/props3d/hamster-piano.png') },
      { word: 'CONCHA',   img: () => asset('objetos/concha.png') },
      { word: 'COHETE',   img: () => asset('objetos/cohete.png') },
      { word: 'VESTIDO',  img: () => asset('objetos/vestido.png') },
      { word: 'TULIPÁN',  img: () => asset('objetos/tulipan.png') },
      { word: 'CORAZÓN',  img: () => asset('objetos/corazon.png') },
      { word: 'ESTRELLA', img: () => asset('objetos/estrella-brillante.png') },
      { word: 'ARCOÍRIS', img: () => asset('objetos/arcoiris.png') },
    ],
  },
];

function scrambleLetters(letters) {
  const items = letters.map((ch, i) => ({
    uid: i,
    char: ch,
    color: LETTER_COLORS[i % LETTER_COLORS.length],
    placedSlot: -1,
    x: 0,
    y: 0,
    homeX: 0,
    homeY: 0,
    popScale: 1,
  }));
  // Desordenar garantizando que no quede igual a la palabra original (si tiene >= 2 letras distintas)
  const allSame = letters.every((l) => l === letters[0]);
  for (let tries = 0; tries < 10; tries++) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    if (allSame || items.some((it, idx) => it.char !== letters[idx])) break;
  }
  return items;
}

export class SpellingGame {
  constructor(rootEl, { onClose }) {
    this.rootEl = rootEl;
    this.onClose = onClose;
    this.active = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.particles = new ParticleSystem();

    this.catIdx = 0;
    this.wordIdx = 0;
    this.showHints = getSettings().spellingHints;
    this.stars = 0;

    this.wordObj = null;
    this.letters = [];
    this.slots = []; // { idx, expected, filledByUid, x, y, size, shakeUntil, glowUntil }
    this.tiles = [];
    this.draggingTile = null;
    this.selectedTile = null;
    this.wordSolved = false;
    this.solvedAt = 0;

    this.cardImg = new Image();
    this.doozieImg = new Image();
    this.doozieImg.src = asset('personajes/doozie.png');
    this.starImg = new Image();
    this.starImg.src = asset('objetos/estrella-brillante.png');
    this.speakerImg = new Image();
    this.speakerImg.src = asset('objetos/altavoz.png');

    this.buildDOM();
  }

  buildDOM() {
    this.rootEl.innerHTML = `
      <div class="mg-stage spelling-stage">
        <button class="hud-circle-btn hud-btn-sky minigame-back-btn" type="button" data-action="close" data-sound="puerta" aria-label="Volver a la casita">
          <svg class="hud-svg-back" viewBox="0 0 36 36" aria-hidden="true"><path d="M22 7L11 18l11 11" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <div class="mg-top-pills" role="group" aria-label="Categorías del juego de deletreo">
          ${CATEGORIES.map((cat, idx) => `
            <button class="mg-circle-pill" type="button" data-spcat="${idx}" data-sound="pop" aria-pressed="${idx === 0}" aria-label="Categoría: ${cat.label}" title="${cat.label}">
              <img src="${asset(cat.icon)}" alt="" aria-hidden="true" />
            </button>
          `).join('')}
          <span class="mg-pill-sep" aria-hidden="true"></span>
          <button class="mg-circle-pill" type="button" data-action="hint" data-sound="pop" aria-pressed="true" aria-label="Mostrar u ocultar pistas de letras" title="Pistas de letras">
            <svg viewBox="0 0 42 42" width="36" height="36" aria-hidden="true">
              <path d="M6 21s6-11 15-11 15 11 15 11-6 11-15 11S6 21 6 21z" fill="#fff6cc" stroke="#536895" stroke-width="3"/>
              <circle cx="21" cy="21" r="6" fill="#53a9f5" stroke="#536895" stroke-width="2.5"/>
              <circle cx="19" cy="19" r="2" fill="#ffffff"/>
            </svg>
          </button>
          <button class="mg-circle-pill" type="button" data-action="next" data-sound="pop" aria-label="Siguiente palabra" title="Siguiente palabra">
            <svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true"><path d="M12 8l12 10-12 10" fill="none" stroke="#ff6f9c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>

        <canvas class="mg-canvas" aria-label="Juego de deletreo: arrastra las letras a su lugar"></canvas>
      </div>
    `;

    this.canvas = this.rootEl.querySelector('.mg-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.rootEl.querySelector('[data-action="close"]').addEventListener('click', () => this.close());

    this.rootEl.querySelectorAll('[data-spcat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.catIdx = Number(btn.dataset.spcat);
        this.wordIdx = 0;
        this.rootEl.querySelectorAll('[data-spcat]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.loadWord();
      });
    });

    const hintBtn = this.rootEl.querySelector('[data-action="hint"]');
    hintBtn.setAttribute('aria-pressed', String(this.showHints));
    hintBtn.addEventListener('click', () => {
      this.showHints = !this.showHints;
      hintBtn.setAttribute('aria-pressed', String(this.showHints));
      updateSettings({ spellingHints: this.showHints });
      say(this.showHints ? '¡Pistas de letras encendidas!' : '¡Modo sin pistas! ¡Tú puedes!');
    });
    onSettingsChange((s) => {
      this.showHints = Boolean(s.spellingHints);
      hintBtn.setAttribute('aria-pressed', String(this.showHints));
    });

    this.rootEl.querySelector('[data-action="next"]').addEventListener('click', () => {
      this.nextWord();
    });

    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
    this.canvas.addEventListener('pointerup', () => this.onPointerUp());
    this.canvas.addEventListener('pointercancel', () => this.onPointerUp());
    window.addEventListener('resize', () => { if (this.active) this.resize(); });
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(320, window.innerWidth);
    this.h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.layoutBoard();
  }

  getLayout() {
    const cardSize = Math.min(220, Math.max(145, this.h * 0.28));
    const cardX = this.w / 2;
    const cardY = Math.max(104, this.h * 0.14) + cardSize / 2;

    const n = Math.max(1, this.letters.length);
    const maxRowW = Math.min(860, this.w - 44);
    const gap = n >= 8 ? 8 : 14;
    const slotSize = Math.min(92, Math.max(58, (maxRowW - gap * (n - 1)) / n));
    const rowW = n * slotSize + (n - 1) * gap;
    const startX = (this.w - rowW) / 2;
    const slotsY = cardY + cardSize / 2 + Math.max(36, this.h * 0.055);
    const trayY = Math.min(this.h - slotSize - 26, slotsY + slotSize + Math.max(46, this.h * 0.085));

    return { cardX, cardY, cardSize, slotSize, gap, startX, slotsY, trayY };
  }

  layoutBoard() {
    if (!this.letters.length) return;
    const { slotSize, gap, startX, slotsY, trayY } = this.getLayout();

    this.slots.forEach((slot, i) => {
      slot.size = slotSize;
      slot.x = startX + i * (slotSize + gap);
      slot.y = slotsY;
    });

    this.tiles.forEach((tile, i) => {
      tile.size = slotSize;
      tile.homeX = startX + i * (slotSize + gap);
      tile.homeY = trayY;
      if (tile.placedSlot >= 0) {
        const s = this.slots[tile.placedSlot];
        tile.x = s.x;
        tile.y = s.y;
      } else if (this.draggingTile !== tile) {
        tile.x = tile.homeX;
        tile.y = tile.homeY;
      }
    });
  }

  loadWord() {
    const cat = CATEGORIES[this.catIdx];
    this.wordObj = cat.words[this.wordIdx % cat.words.length];
    this.letters = Array.from(this.wordObj.word);
    this.wordSolved = false;
    this.draggingTile = null;
    this.selectedTile = null;

    this.cardImg = new Image();
    this.cardImg.src = this.wordObj.img();

    this.slots = this.letters.map((ch, i) => ({
      idx: i,
      expected: ch,
      filledByUid: -1,
      x: 0,
      y: 0,
      size: 76,
      shakeUntil: 0,
      glowUntil: 0,
    }));
    this.tiles = scrambleLetters(this.letters);
    this.layoutBoard();
    this.speakCurrentWord();
  }

  nextWord() {
    const cat = CATEGORIES[this.catIdx];
    this.wordIdx = (this.wordIdx + 1) % cat.words.length;
    this.loadWord();
  }

  speakCurrentWord() {
    if (!this.wordObj) return;
    const spelled = this.letters.join(', ');
    say(`¡Vamos a escribir ${this.wordObj.word}! ${spelled}.`);
  }

  snapTileIntoSlot(tile, slot) {
    tile.placedSlot = slot.idx;
    tile.x = slot.x;
    tile.y = slot.y;
    tile.popScale = 1.24;
    slot.filledByUid = tile.uid;
    slot.glowUntil = performance.now() + 500;
    this.selectedTile = null;
    this.draggingTile = null;

    playMusicalNote(slot.idx % 6);
    playSparkleChime();
    this.particles.spawnSparkles(slot.x + slot.size / 2, slot.y + slot.size / 2, 18, [tile.color.bg, '#ffe866', '#ffffff']);

    // ¿Completó toda la palabra?
    if (this.slots.every((s) => s.filledByUid >= 0)) {
      this.wordSolved = true;
      this.solvedAt = performance.now();
      this.stars += 1;
      playRainbowGlissando();
      playSound('celebracion');
      playSound('logro');
      this.particles.spawnConfetti(this.w / 2, this.h * 0.36, 48);
      say(`¡Muy bien! ¡${this.letters.join(', ')}... ${this.wordObj.word}! ¡Eres genial!`);
      setTimeout(() => {
        if (this.active && this.wordSolved) this.nextWord();
      }, 3000);
    }
  }

  onPointerDown(event) {
    if (!this.active) return;
    if (this.wordSolved) {
      this.nextWord();
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // 1. Tocar la tarjeta con la imagen para volver a escuchar la palabra!
    const { cardX, cardY, cardSize } = this.getLayout();
    if (Math.abs(x - cardX) <= cardSize * 0.6 && Math.abs(y - cardY) <= cardSize * 0.56) {
      playSound('pop');
      this.particles.spawnSparkles(cardX, cardY, 12, ['#ffe866', '#ff8ec8', '#ffffff']);
      this.speakCurrentWord();
      return;
    }

    // 2. Revisar fichas de letras disponibles abajo (arrastrar o seleccionar)
    for (let i = this.tiles.length - 1; i >= 0; i--) {
      const t = this.tiles[i];
      if (t.placedSlot >= 0) continue;
      if (x >= t.x - 8 && x <= t.x + t.size + 8 && y >= t.y - 8 && y <= t.y + t.size + 8) {
        this.canvas.setPointerCapture(event.pointerId);
        this.draggingTile = t;
        this.selectedTile = t;
        t.moved = false;
        this.tiles.splice(i, 1);
        this.tiles.push(t);
        playSound('pop');
        say(t.char);
        return;
      }
    }

    // 3. Toque amigable: si hay una ficha seleccionada y toca un espacio de destino!
    if (this.selectedTile && this.selectedTile.placedSlot < 0) {
      for (const slot of this.slots) {
        if (slot.filledByUid >= 0) continue;
        if (x >= slot.x - 10 && x <= slot.x + slot.size + 10 && y >= slot.y - 10 && y <= slot.y + slot.size + 10) {
          this.tryPlaceTile(this.selectedTile, slot);
          return;
        }
      }
    }
  }

  onPointerMove(event) {
    if (!this.draggingTile) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const t = this.draggingTile;
    t.moved = true;
    t.x = x - t.size * 0.5;
    t.y = y - t.size * 0.5;
  }

  tryPlaceTile(tile, slot) {
    if (slot.expected === tile.char) {
      this.snapTileIntoSlot(tile, slot);
    } else {
      // No coincide: suave rebote y pista brillante en el espacio donde sí va esta letra!
      slot.shakeUntil = performance.now() + 380;
      const rightSlot = this.slots.find((s) => s.filledByUid < 0 && s.expected === tile.char);
      if (rightSlot) rightSlot.glowUntil = performance.now() + 900;
      tile.x = tile.homeX;
      tile.y = tile.homeY;
      playSound('toque');
    }
  }

  onPointerUp() {
    if (!this.draggingTile) return;
    const t = this.draggingTile;
    this.draggingTile = null;

    const tcx = t.x + t.size / 2;
    const tcy = t.y + t.size / 2;

    // Buscar el espacio vacío más cercano
    let bestSlot = null;
    let bestDist = t.size * 0.92;
    for (const slot of this.slots) {
      if (slot.filledByUid >= 0) continue;
      const scx = slot.x + slot.size / 2;
      const scy = slot.y + slot.size / 2;
      const d = Math.hypot(tcx - scx, tcy - scy);
      if (d < bestDist) {
        bestDist = d;
        bestSlot = slot;
      }
    }

    if (bestSlot) {
      this.tryPlaceTile(t, bestSlot);
    } else if (t.moved) {
      t.x = t.homeX;
      t.y = t.homeY;
      playSound('toque');
    }
  }

  open() {
    this.active = true;
    this.rootEl.hidden = false;
    this.resize();
    this.loadWord();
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

  loop(time) {
    if (!this.active) return;
    const delta = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;

    for (const t of this.tiles) {
      t.popScale += (1 - t.popScale) * Math.min(1, delta * 10);
    }
    this.particles.update(delta);
    this.render(time);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  render(time) {
    const ctx = this.ctx;
    const now = performance.now();
    ctx.clearRect(0, 0, this.w, this.h);

    // 1. Fondo alegre de salón de letras y arcoíris pastel
    const bg = ctx.createLinearGradient(0, 0, 0, this.h);
    bg.addColorStop(0, '#c8ecff');
    bg.addColorStop(0.55, '#eef8ff');
    bg.addColorStop(1, '#fff1dc');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.w, this.h);

    // Nubes suaves decorativas
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 340 + time * 0.012) % (this.w + 180)) - 90;
      const cy = 95 + (i % 2) * 58;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.arc(cx + 28, cy - 10, 40, 0, Math.PI * 2);
      ctx.arc(cx + 58, cy, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    const { cardX, cardY, cardSize, slotSize } = this.getLayout();

    // 2. Tarjeta grande con la imagen de la palabra (arriba al centro)
    ctx.save();
    ctx.shadowColor = 'rgba(54, 96, 152, 0.22)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = this.wordSolved ? '#5ce075' : '#ff94b8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(cardX - cardSize * 0.62, cardY - cardSize * 0.52, cardSize * 1.24, cardSize * 1.04, 32);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (this.cardImg.complete && this.cardImg.naturalWidth > 0) {
      const pad = 20;
      const maxW = cardSize * 1.1 - pad * 2;
      const maxH = cardSize * 0.92 - pad * 2;
      const ratio = Math.min(maxW / this.cardImg.naturalWidth, maxH / this.cardImg.naturalHeight);
      const dw = this.cardImg.naturalWidth * ratio;
      const dh = this.cardImg.naturalHeight * ratio;
      const hop = this.wordSolved ? Math.abs(Math.sin(time / 130)) * 14 : Math.sin(time / 620) * 3;
      ctx.drawImage(this.cardImg, cardX - dw / 2, cardY - dh / 2 - hop, dw, dh);
    }

    // Botoncito visual de altavoz en la esquina de la tarjeta para repetir la palabra!
    if (this.speakerImg.complete) {
      ctx.fillStyle = '#ffe875';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cardX + cardSize * 0.56, cardY - cardSize * 0.44, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.drawImage(this.speakerImg, cardX + cardSize * 0.56 - 15, cardY - cardSize * 0.44 - 15, 30, 30);
    }

    // 3. Espacios donde van las letras (centro)
    for (const slot of this.slots) {
      const shake = now < slot.shakeUntil ? Math.sin(time / 24) * 6 : 0;
      const glow = now < slot.glowUntil;
      const filled = slot.filledByUid >= 0;

      ctx.save();
      ctx.translate(slot.x + shake, slot.y);
      ctx.fillStyle = filled ? '#e6fce9' : glow ? '#fff9cc' : 'rgba(255, 255, 255, 0.88)';
      ctx.strokeStyle = filled ? '#4ec965' : glow ? '#ffc929' : '#7cb8e8';
      ctx.lineWidth = glow ? 6 : 4.5;
      if (!filled && !glow) ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.roundRect(0, 0, slot.size, slot.size, 20);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Letra fantasma suave de pista para ayudar a una niña de 4 años!
      if (!filled && this.showHints) {
        ctx.fillStyle = 'rgba(116, 152, 198, 0.34)';
        ctx.font = `900 ${Math.round(slot.size * 0.58)}px 'Doozie', ui-rounded, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(slot.expected, slot.size / 2, slot.size / 2 + 3);
      }
      ctx.restore();
    }

    // 4. Fichas de letras desordenadas (y colocadas) con arrastre suave!
    const drawTile = (t) => {
      const isDrag = this.draggingTile === t;
      const isSel = this.selectedTile === t && t.placedSlot < 0;
      const wave = this.wordSolved ? Math.abs(Math.sin(time / 160 - t.placedSlot * 0.5)) * 16 : 0;
      const sc = isDrag ? 1.12 : isSel ? 1.07 : t.popScale;
      const cx = t.x + t.size / 2;
      const cy = t.y + t.size / 2 - wave;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);

      // Sombra 3D
      ctx.fillStyle = t.color.lip;
      ctx.beginPath();
      ctx.roundRect(-t.size / 2, -t.size / 2 + 6, t.size, t.size, 20);
      ctx.fill();

      // Ficha principal brillante
      ctx.fillStyle = t.placedSlot >= 0 ? '#5ad472' : t.color.bg;
      ctx.strokeStyle = isDrag || isSel ? '#ffe852' : '#ffffff';
      ctx.lineWidth = isDrag || isSel ? 5.5 : 4;
      ctx.beginPath();
      ctx.roundRect(-t.size / 2, -t.size / 2, t.size, t.size, 20);
      ctx.fill();
      ctx.stroke();

      // Brillo superior
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.roundRect(-t.size / 2 + 7, -t.size / 2 + 6, t.size - 14, t.size * 0.28, 12);
      ctx.fill();

      // Letra grande y clarísima
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.round(t.size * 0.58)}px 'Doozie', ui-rounded, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.char, 0, 3);
      ctx.restore();
    };

    this.tiles.filter((t) => t !== this.draggingTile).forEach(drawTile);
    if (this.draggingTile) drawTile(this.draggingTile);

    // 5. Doozie animando en la esquina inferior izquierda
    if (this.doozieImg.complete && this.doozieImg.naturalWidth > 0) {
      const dh = Math.min(140, this.h * 0.22);
      const dw = (dh * this.doozieImg.naturalWidth) / this.doozieImg.naturalHeight;
      const bounce = this.wordSolved ? Math.abs(Math.sin(time / 130)) * 20 : Math.sin(time / 550) * 4;
      ctx.drawImage(this.doozieImg, 14, this.h - dh - 10 - bounce, dw, dh);
    }

    // 6. Estrellas ganadas arriba a la derecha
    const shown = Math.min(8, this.stars);
    for (let i = 0; i < shown; i++) {
      if (this.starImg.complete) ctx.drawImage(this.starImg, this.w - 58 - i * 40, 18, 36, 36);
    }

    this.particles.drawForeground(ctx);
  }
}
