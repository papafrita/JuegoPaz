import {
  asset,
  getLastSpoken,
  initVoice,
  playBeeBuzz,
  playCharacterReaction,
  playDinoHonk,
  playDoorbellBark,
  playDrumBeat,
  playElevatorDing,
  playGumballPop,
  playHamsterSqueak,
  playLullabyBell,
  playMusicalNote,
  playPopcornPop,
  playRainbowGlissando,
  playRetroArcade,
  playSound,
  playSparkleChime,
  playSpringBoing,
  say,
} from './js/audio.js?v=20261221-sfx3';
import {
  createCritters,
  HAMSTER_PUPS_META,
  hitTestCritters,
  updateCritters,
} from './js/critters.js';
import {
  getDollhouseCameraTransform,
  renderDollhouseWorld,
} from './js/dollhouseRenderer.js?v=20261221-rig4';
import { getMinigameBadgePosition } from './js/propRenderer.js';
import {
  ALL_PROPS,
  CRUTON_GREETINGS,
  CRUTON_SPOTS,
  ELEVATOR_SHAFT,
  ELEVATOR_X,
  EXTERIOR_PROPS,
  FLOORS,
  GARDEN_MUSHROOMS,
  getCurrentRoomForPlayer,
  getFloorFromY,
  getRoomAtPoint,
  getRoomById,
  GIANT_FLOWER_TARGETS,
  HOUSE_ROOMS,
  WALL_PROPS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './js/dollhouseWorld.js';
import { BubbleSpaGame } from './js/minigames/bubbleSpaGame.js';
import { ColoringStudioGame } from './js/minigames/coloringGame.js';
import { DanceMinigame } from './js/minigames/danceGame.js';
import { GreenhouseMinigame } from './js/minigames/greenhouseGame.js';
import { PianoMinigame } from './js/minigames/pianoGame.js';
import { PixelinGames } from './js/minigames/pixelinGames.js';
import { SmoothieOrdersGame } from './js/minigames/smoothieOrdersGame.js';
import { StarCatcherGame } from './js/minigames/starCatcherGame.js';
import { SecretTreehouseRoom } from './js/minigames/treehouseRoom.js';
import { SpellingGame } from './js/minigames/spellingGame.js';
import { VetClinicGame } from './js/minigames/vetClinicGame.js';
import {
  createNpcActors,
  relocateCrutonNpc,
  triggerNpcExpression,
  updateNpcs,
} from './js/npcBehavior.js';
import { ParticleSystem } from './js/particles.js';
import {
  getSettings,
  markWelcomeSeen,
  onSettingsChange,
  resetWelcomeFirstTime,
  shouldAutoPlayWelcome,
  updateSettings,
} from './js/settings.js';
import { WelcomeCutsceneController } from './js/welcomeCutscene.js?v=20261221-rig3';
import {
  createWorldPhysics,
  popGumballAt,
  updateWorldPhysics,
} from './js/worldPhysics.js';
import {
  createInteractionsState,
  hitTestInteractiveEffects,
  triggerExteriorInteraction,
  triggerGiantFlowerInteraction,
  triggerMushroomInteraction,
  triggerPropInteraction,
  triggerWallInteraction,
  updateHouseInteractions,
} from './js/houseInteractions.js';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// ===== DOM REFERENCES =====
const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const titleOverlay = document.querySelector('#title-overlay');
const playButton = document.querySelector('#play-button');
const titleWelcomeBtn = document.querySelector('#title-welcome-button');
const titleSettingsBtn = document.querySelector('#title-settings-button');
const settingsOverlay = document.querySelector('#settings-overlay');
const closeSettingsBtn = document.querySelector('#close-settings');
const setWelcomeEnabled = document.querySelector('#set-welcome-enabled');
const setChristmasTheme = document.querySelector('#set-christmas-theme');
const setWelcomeAlways = document.querySelector('#set-welcome-always');
const setChildName = document.querySelector('#set-child-name');
const setVoiceEnabled = document.querySelector('#set-voice-enabled');
const setSfxEnabled = document.querySelector('#set-sfx-enabled');
const setSpellingHints = document.querySelector('#set-spelling-hints');
const setWelcomeStatus = document.querySelector('#set-welcome-status');
const setPreviewWelcomeBtn = document.querySelector('#set-preview-welcome');
const setResetFirstTimeBtn = document.querySelector('#set-reset-first-time');
const gameHud = document.querySelector('#game-hud');
const hudHomeBtn = document.querySelector('#hud-home-btn');
const repeatButton = document.querySelector('#repeat-button');
const hudZoomBtn = document.querySelector('#hud-zoom-btn');
const hudZoomIcon = document.querySelector('#hud-zoom-icon');
const hudElevatorBtn = document.querySelector('#hud-elevator-btn');
const gameMessage = document.querySelector('#game-message');
const hudCharBtn = document.querySelector('#hud-char-btn');
const hudCharIcon = document.querySelector('#hud-char-icon');
const characterDrawer = document.querySelector('#character-drawer');
const characterTrayList = document.querySelector('#character-tray-list');
const propDrawerShell = document.querySelector('#prop-drawer-shell');
const hudPropTab = document.querySelector('#hud-prop-tab');
const propDrawerList = document.querySelector('#prop-drawer-list');
const propClearBtn = document.querySelector('#prop-clear-btn');
const dragGhost = document.querySelector('#drag-ghost');
const dragGhostImg = document.querySelector('#drag-ghost-img');
const elevatorOverlay = document.querySelector('#elevator-overlay');
const elevatorRoomGrid = document.querySelector('#elevator-room-grid');
const smoothieScreen = document.querySelector('#smoothie-screen');
const coloringScreen = document.querySelector('#coloring-screen');
const pianoScreen = document.querySelector('#piano-screen');
const danceScreen = document.querySelector('#dance-screen');
const greenhouseScreen = document.querySelector('#greenhouse-screen');
const treehouseScreen = document.querySelector('#treehouse-screen');
const pixelinScreen = document.querySelector('#pixelin-screen');
const spaScreen = document.querySelector('#spa-screen');
const starsScreen = document.querySelector('#stars-screen');
const vetScreen = document.querySelector('#vet-screen');
const spellingScreen = document.querySelector('#spelling-screen');

// ===== FULLSCREEN HIDPI CANVAS SETUP =====
let viewW = window.innerWidth;
let viewH = window.innerHeight;

function setupCanvasResolution() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = Math.max(320, window.innerWidth);
  viewH = Math.max(240, window.innerHeight);
  const targetW = Math.round(viewW * dpr);
  const targetH = Math.round(viewH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
}
setupCanvasResolution();
window.addEventListener('resize', setupCanvasResolution);

// ===== VOICE, SOUNDS & AUTO-FADING CAPTION TOAST =====
let toastTimer = null;
initVoice((ready) => {
  repeatButton.hidden = !ready;
});
repeatButton.addEventListener('click', () => {
  const spoken = getLastSpoken() || gameMessage.textContent;
  if (spoken) {
    showToast(spoken);
    say(spoken);
  }
});

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const sound = button.dataset.sound ?? 'toque';
  if (sound !== 'none') playSound(sound);
});

function showToast(text) {
  if (!text) return;
  gameMessage.textContent = text;
  gameMessage.dataset.visible = 'true';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    gameMessage.dataset.visible = 'false';
  }, 3600);
}

function setMessage(text, { speak = true, silentToast = false, speakDelayMs = 0 } = {}) {
  if (!silentToast) showToast(text);
  else gameMessage.textContent = text;
  if (speak) say(text, { delayMs: speakDelayMs });
}

// ===== ROOM-THEMED PROP DRAWER CATALOG (100% LOCAL ASSETS) =====
const DRAWER_ITEM_DEFS = {
  fresa: { icon: 'fresa', name: 'fresa', role: 'food' },
  platano: { icon: 'platano', name: 'plátano', role: 'food' },
  arandanos: { icon: 'arandanos', name: 'arándanos', role: 'food' },
  melon: { icon: 'melon', name: 'melón', role: 'food' },
  sandia: { icon: 'sandia', name: 'sandía', role: 'food' },
  kiwi: { icon: 'kiwi', name: 'kiwi', role: 'food' },
  manzana: { icon: 'manzana', name: 'manzana', role: 'food' },
  uvas: { icon: 'uvas', name: 'uvas', role: 'food' },
  helado: { icon: 'helado', name: 'helado', role: 'food' },
  paleta: { icon: 'paleta', name: 'paleta', role: 'food' },
  vaso: { icon: 'vaso', name: 'batido', role: 'food' },
  hueso: { icon: 'hueso', name: 'huesito', role: 'food' },
  mono: { icon: 'mono', name: 'moño', role: 'wear' },
  flor: { icon: 'flor', name: 'flor', role: 'wear' },
  tulipan: { icon: 'tulipan', name: 'tulipán', role: 'wear' },
  estrella: { icon: 'estrella', name: 'estrella', role: 'wear' },
  'estrella-brillante': { icon: 'estrella-brillante', name: 'estrellita', role: 'wear' },
  corazon: { icon: 'corazon', name: 'corazón', role: 'wear' },
  vestido: { icon: 'vestido', name: 'vestido', role: 'wear' },
  concha: { icon: 'concha', name: 'concha marina', role: 'wear' },
  globo: { icon: 'globo', name: 'globo', role: 'balloon' },
  burbujas: { icon: 'burbujas', name: 'burbujas', role: 'bubbles' },
  notas: { icon: 'notas', name: 'música', role: 'music' },
  osito: { icon: 'osito', name: 'osito', role: 'toy' },
  cohete: { icon: 'cohete', name: 'cohete', role: 'toy' },
  mando: { icon: 'mando', name: 'mando', role: 'toy' },
  'paleta-pintor': { icon: 'paleta-pintor', name: 'pinturas', role: 'toy' },
  libros: { icon: 'libros', name: 'cuento', role: 'toy' },
  mariposa: { icon: 'mariposa', name: 'mariposa', role: 'toy' },
  arcoiris: { icon: 'arcoiris', name: 'arcoíris', role: 'toy' },
  luna: { icon: 'luna', name: 'luna', role: 'toy' },
  nube: { icon: 'nube', name: 'nube', role: 'toy' },
  sol: { icon: 'sol', name: 'sol', role: 'toy' },
  gota: { icon: 'gota', name: 'agüita', role: 'toy' },
  ovillo: { icon: 'ovillo', name: 'estambre', role: 'toy' },
  huellita: { icon: 'huellita', name: 'huellita', role: 'toy' },
};

const ROOM_DRAWER_KEYS = {
  yummy: ['fresa', 'platano', 'sandia', 'helado', 'vaso', 'paleta', 'manzana', 'uvas', 'hueso', 'corazon'],
  'puppy-patch': ['flor', 'tulipan', 'mariposa', 'globo', 'gota', 'arcoiris', 'sol', 'osito', 'hueso', 'estrella-brillante'],
  bubble: ['burbujas', 'concha', 'mono', 'vestido', 'estrella-brillante', 'globo', 'corazon', 'flor', 'helado'],
  craft: ['paleta-pintor', 'arcoiris', 'mono', 'ovillo', 'estrella', 'corazon', 'globo', 'mariposa', 'flor'],
  boogie: ['globo', 'notas', 'estrella-brillante', 'corazon', 'helado', 'paleta', 'mono', 'osito', 'arcoiris'],
  'doozie-bedroom': ['osito', 'vestido', 'mono', 'hueso', 'globo', 'corazon', 'libros', 'fresa', 'estrella-brillante'],
  'sweet-dream': ['osito', 'luna', 'nube', 'libros', 'estrella-brillante', 'corazon', 'globo', 'helado', 'mono'],
  game: ['mando', 'cohete', 'globo', 'estrella-brillante', 'huellita', 'hueso', 'paleta', 'osito', 'arcoiris'],
  'elevator-hall': ['globo', 'hueso', 'fresa', 'mono', 'estrella-brillante', 'osito', 'burbujas', 'corazon', 'helado'],
};

// ===== COMPANION & ZOOM CONFIG =====
const COMPANION_META = {
  both: { id: 'both', label: '¡Juntos!', img: 'personajes/doozie-despedida.png', speak: '¡Doozie y Puggie recorren la casita juntos!' },
  doozie: { id: 'doozie', label: 'Doozie', img: 'personajes/doozie.png', speak: '¡Vamos a recorrer la casita con Doozie!' },
  puggie: { id: 'puggie', label: 'Puggie', img: 'personajes/puggie.png', speak: '¡Vamos a recorrer la casita con Puggie!' },
};

const ZOOM_LEVELS = {
  room: { zoom: 3.25, label: 'Vista: De cerca', next: 'floor', icon: 'objetos/estrella-brillante.png', msg: '¡Acercamos la cámara para ver cada habitación bien grande!' },
  floor: { zoom: 2.15, label: 'Vista: Piso', next: 'full', icon: 'objetos/arcoiris.png', msg: '¡Mira varias habitaciones conectadas con el Perriascensor!' },
  full: { zoom: 1.0, label: 'Toda la casa', next: 'room', icon: 'objetos/casa.png', msg: '¡Mira toda la casita gigante de Doozie a la vez!' },
};

// ===== CORE WALKABLE DOLLHOUSE STATE =====
const keys = new Set();
const particles = new ParticleSystem();

let mode = 'title'; // 'title' | 'explore' | 'smoothie' | 'stickers'
let charDrawerOpen = false;
let propDrawerOpen = false;
let activeDrawerRoomId = '';
let previousFrame = 0;
let dustTimer = 0;
let noteIndex = 0;
let greetingIndex = 0;
let upDownCooldown = 0;
let navPlan = null;
let dragState = null; // { type: 'pan' | 'toy' | 'drawer-toy', ... }
let toyUid = 1;

const initialCruton = CRUTON_SPOTS[0];

const state = {
  companion: 'both',
  zoomMode: 'full', // starts at full house behind Title, zooms to 'floor' when Play tapped!
  camera: { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2, zoom: 1.0, manualPan: false },
  player: {
    x: ELEVATOR_X,
    y: FLOORS[1].y,
    floor: 1,
    vx: 0,
    vy: 0,
    maxSpeed: 760,
    speedRatio: 0,
    stridePhase: 0,
    facing: 1,
    visualFacing: 1,
    wornIcon: null,
    heldIcon: null,
  },
  buddy: {
    x: ELEVATOR_X - 145,
    y: FLOORS[1].y + 18,
    floor: 1,
    vx: 0,
    vy: 0,
    maxSpeed: 740,
    speedRatio: 0,
    stridePhase: 0,
    facing: 1,
    visualFacing: 1,
    wornIcon: null,
    heldIcon: null,
  },
  elevator: { floor: 1, y: FLOORS[1].y, targetFloor: 1, riding: false, speed: 840 },
  cruton: { ...initialCruton },
  npcs: createNpcActors(initialCruton),
  critters: createCritters(),
  physics: createWorldPhysics(),
  ix: createInteractionsState(),
  worldToys: [],
  isWalking: false,
  buddyWalking: false,
  nearestProp: null,
  gardenBlooms: 0,
  bubbleCount: 0,
  danceUntil: 0,
  restingUntil: 0,
  bigJumpUntil: 0,
  celebrateUntil: 0,
  ideaIndex: 0,
  doctorMode: false,
  shirtDesign: 0,
  woofleStyle: 0,
  dinoVehicle: 0,
  gameWorld: 0,
  kitchenWindowMode: 0,
  glowCruiseUntil: 0,
  hamsterPopUntil: 0,
  skateAnimUntil: 0,
  storyIndex: 0,
  propAnimations: new Map(),
  wallAnimations: new Map(),
  wallToggles: new Map(),
  exteriorAnimations: new Map(),
};

function pickNewCrutonSpot(avoidRoomId = '') {
  const candidates = CRUTON_SPOTS.filter((s) => s.roomId !== avoidRoomId);
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? CRUTON_SPOTS[0];
  state.cruton = { ...chosen };
  relocateCrutonNpc(state.npcs.cruton, chosen);
}

// ===== WELCOME CUTSCENE & PARENT SETTINGS =====
const welcomeCutscene = new WelcomeCutsceneController({
  overlay: document.querySelector('#welcome-cutscene-overlay'),
  canvas: document.querySelector('#cutscene-canvas'),
  videoEl: document.querySelector('#cutscene-video'),
  captionImg: document.querySelector('#cutscene-caption-img'),
  captionSpeaker: document.querySelector('#cutscene-caption-speaker'),
  captionText: document.querySelector('#cutscene-caption-text'),
  replayBtn: document.querySelector('#cutscene-replay'),
  skipBtn: document.querySelector('#cutscene-skip'),
  onFinish: () => {
    markWelcomeSeen();
    syncSettingsUI();
    if (mode === 'title') startPlayingHouse();
  },
});

titleWelcomeBtn.addEventListener('click', () => welcomeCutscene.start());

function syncSettingsUI() {
  const s = getSettings();
  if (setWelcomeEnabled) setWelcomeEnabled.checked = s.welcomeEnabled;
  if (setChristmasTheme) setChristmasTheme.checked = s.christmasTheme;
  if (setWelcomeAlways) setWelcomeAlways.checked = s.welcomeAlways;
  if (setChildName && document.activeElement !== setChildName) setChildName.value = s.childName || '';
  if (setVoiceEnabled) setVoiceEnabled.checked = s.voiceEnabled;
  if (setSfxEnabled) setSfxEnabled.checked = s.sfxEnabled;
  if (setSpellingHints) setSpellingHints.checked = s.spellingHints;
  if (titleWelcomeBtn) titleWelcomeBtn.hidden = !s.welcomeEnabled;

  if (setWelcomeStatus) {
    if (!s.welcomeEnabled) {
      setWelcomeStatus.textContent = 'Bienvenida desactivada: al tocar Jugar entrará directo a la casita.';
    } else if (s.welcomeAlways) {
      setWelcomeStatus.textContent = 'Se mostrará cada vez que se toque Jugar.';
    } else if (!s.welcomeSeen) {
      setWelcomeStatus.textContent = '¡Lista! Se reproducirá automáticamente la próxima vez que toque Jugar.';
    } else {
      setWelcomeStatus.textContent = 'Ya se mostró la primera vez. Pulsa "Dejar lista para 1.ª vez" si quieres repetir el estreno.';
    }
  }
}

function openSettings() {
  syncSettingsUI();
  settingsOverlay.hidden = false;
}
function closeSettings() {
  settingsOverlay.hidden = true;
}

titleSettingsBtn?.addEventListener('click', openSettings);
closeSettingsBtn?.addEventListener('click', closeSettings);
settingsOverlay?.addEventListener('click', (e) => {
  if (e.target === settingsOverlay) closeSettings();
});
setWelcomeEnabled?.addEventListener('change', () => updateSettings({ welcomeEnabled: setWelcomeEnabled.checked }));
setChristmasTheme?.addEventListener('change', () => updateSettings({ christmasTheme: setChristmasTheme.checked }));
setWelcomeAlways?.addEventListener('change', () => updateSettings({ welcomeAlways: setWelcomeAlways.checked }));
setChildName?.addEventListener('input', () => updateSettings({ childName: setChildName.value }));
setVoiceEnabled?.addEventListener('change', () => updateSettings({ voiceEnabled: setVoiceEnabled.checked }));
setSfxEnabled?.addEventListener('change', () => updateSettings({ sfxEnabled: setSfxEnabled.checked }));
setSpellingHints?.addEventListener('change', () => updateSettings({ spellingHints: setSpellingHints.checked }));
setPreviewWelcomeBtn?.addEventListener('click', () => {
  closeSettings();
  welcomeCutscene.start();
});
setResetFirstTimeBtn?.addEventListener('click', () => {
  resetWelcomeFirstTime();
  syncSettingsUI();
  playSparkleChime();
});
onSettingsChange(syncSettingsUI);
syncSettingsUI();

// ===== HUD & MODE MANAGEMENT =====
function setCharDrawer(open) {
  charDrawerOpen = Boolean(open);
  characterDrawer.dataset.open = String(charDrawerOpen);
  hudCharBtn.setAttribute('aria-expanded', String(charDrawerOpen));
  if (charDrawerOpen) refreshCharacterDrawer();
}

function setPropDrawer(open) {
  propDrawerOpen = Boolean(open);
  propDrawerShell.dataset.open = String(propDrawerOpen);
  hudPropTab.setAttribute('aria-expanded', String(propDrawerOpen));
  document.body.dataset.propDrawer = propDrawerOpen ? 'open' : 'closed';
}

function updateZoomUI() {
  const cfg = ZOOM_LEVELS[state.zoomMode];
  hudZoomIcon.src = asset(cfg.icon);
  hudZoomBtn.setAttribute('aria-label', `Cambiar acercamiento de la casita. Actual: ${cfg.label}`);
  hudZoomBtn.title = cfg.label;
  hudHomeBtn.setAttribute('aria-label', state.zoomMode === 'full' ? 'Volver al inicio' : 'Ver toda la casita');
}

function updateCompanionUI(speakChange = false) {
  const meta = COMPANION_META[state.companion];
  hudCharIcon.src = asset(meta.img);
  if (charDrawerOpen) refreshCharacterDrawer();
  if (speakChange) setMessage(meta.speak);
}

function setMode(nextMode) {
  mode = nextMode;
  document.body.dataset.screen = mode;
  titleOverlay.hidden = mode !== 'title';
  gameHud.hidden = mode !== 'explore';
  keys.clear();
  closeElevator();

  if (mode !== 'explore') {
    setCharDrawer(false);
    setPropDrawer(false);
  }
  if (mode === 'title') {
    state.zoomMode = 'full';
    state.camera.manualPan = false;
    updateZoomUI();
  }
}

// ===== MODULAR MINIGAME & SECRET ROOM CONTROLLERS =====
function returnToDollhouse() {
  setMode('explore');
}

const minigames = {
  smoothie: new SmoothieOrdersGame(smoothieScreen, {
    onClose: returnToDollhouse,
    onServeCup: () => {
      state.worldToys.push(makeWorldToy({ icon: 'vaso', name: 'batido de frutas', role: 'food' }, 3620, FLOORS[1].y, 1));
      updatePropClearBtn();
    },
  }),
  coloring: new ColoringStudioGame(coloringScreen, { onClose: returnToDollhouse }),
  piano: new PianoMinigame(pianoScreen, { onClose: returnToDollhouse }),
  dance: new DanceMinigame(danceScreen, { onClose: returnToDollhouse }),
  greenhouse: new GreenhouseMinigame(greenhouseScreen, { onClose: returnToDollhouse }),
  treehouse: new SecretTreehouseRoom(treehouseScreen, { onClose: returnToDollhouse }),
  pixelin: new PixelinGames(pixelinScreen, { onClose: returnToDollhouse }),
  spa: new BubbleSpaGame(spaScreen, { onClose: returnToDollhouse }),
  stars: new StarCatcherGame(starsScreen, { onClose: returnToDollhouse }),
  vet: new VetClinicGame(vetScreen, { onClose: returnToDollhouse }),
  spelling: new SpellingGame(spellingScreen, { onClose: returnToDollhouse }),
};

const MINIGAME_QUICK_LINKS = [
  { key: 'piano',      icon: 'objetos/props3d/hamster-piano.png', host: 'musican',       label: 'Piano mágico de Musican' },
  { key: 'dance',      icon: 'objetos/props3d/dance-pad.png',     host: 'musican',       label: '¡A bailar con Musican!' },
  { key: 'greenhouse', icon: 'objetos/props3d/garden.png',        host: 'hada-canina',   label: 'Invernadero mágico' },
  { key: 'treehouse',  icon: 'objetos/casa.png',                  host: 'hada-canina',   label: 'La casita secreta del árbol' },
  { key: 'smoothie',   icon: 'objetos/props3d/blender.png',       host: 'cremita',       label: 'Batidos y pedidos de Cremita' },
  { key: 'coloring',   icon: 'objetos/paleta-pintor.png',         host: 'perricaja',     label: 'Taller de colorear de Perricaja' },
  { key: 'pixelin',    icon: 'objetos/mando.png',                 host: 'pixelin',       label: 'Rompecabezas y memoria de Pixelín' },
  { key: 'spa',        icon: 'objetos/props3d/shell-tub.png',     host: 'brillo-de-mar', label: 'Spa de burbujas de Brillo de mar' },
  { key: 'stars',      icon: 'objetos/estrella-brillante.png',    host: 'ensueno',       label: 'Cazador de estrellas de Ensueño' },
  { key: 'vet',        icon: 'objetos/props3d/doctor-kit.png',    host: 'doozie',        label: 'Clínica de doctora perruna' },
  { key: 'spelling',   icon: 'objetos/libros.png',                host: 'doozie',        label: '¡A deletrear con Doozie!' },
];

function launchMinigameWithPosition(key) {
  const prop = ALL_PROPS.find((p) => p.minigame === key);
  if (prop) {
    const propFloor = FLOORS[prop.floor];
    const destX = clamp(prop.standX ?? prop.x, propFloor.minX, propFloor.maxX);
    const standY = clamp(prop.standY ?? (prop.y + 26), propFloor.yBack, propFloor.yFront);
    navPlan = null;
    state.elevator.riding = false;
    state.player.floor = prop.floor;
    state.player.x = destX;
    state.player.y = standY;
    state.player.vx = 0;
    state.player.vy = 0;
    state.buddy.floor = prop.floor;
    state.buddy.x = clamp(destX - 110, propFloor.minX, propFloor.maxX);
    state.buddy.y = clamp(standY + 10, propFloor.yBack, propFloor.yFront);
    state.zoomMode = 'room';
    state.camera.manualPan = false;
    updateZoomUI();
  }
  playSparkleChime();
  openMinigameByKey(key);
}

function openMinigameByKey(key) {
  const mg = minigames[key];
  if (!mg) return;
  setMode(key);
  mg.open();
}

function closeActiveMinigame() {
  const mg = minigames[mode];
  if (mg) {
    mg.close();
    return true;
  }
  return false;
}

function startPlayingHouse() {
  state.zoomMode = 'floor';
  state.camera.manualPan = false;
  updateZoomUI();
  setMode('explore');
  syncPropDrawerForCurrentRoom(true);
  particles.spawnSparkles(state.player.x, state.player.y - 110, 18);
  setMessage('¡Toca cualquier habitación, juguete, perrito o el Perriascensor para explorar!');
}

playButton.addEventListener('click', () => {
  playSparkleChime();
  if (shouldAutoPlayWelcome()) {
    welcomeCutscene.start();
  } else {
    startPlayingHouse();
  }
});

hudHomeBtn.addEventListener('click', () => {
  if (state.zoomMode !== 'full') {
    state.zoomMode = 'full';
    state.camera.manualPan = false;
    updateZoomUI();
    setMessage('¡Mira toda la casita gigante de Doozie!');
  } else {
    setMode('title');
  }
});

hudZoomBtn.addEventListener('click', () => {
  state.zoomMode = ZOOM_LEVELS[state.zoomMode].next;
  state.camera.manualPan = false;
  updateZoomUI();
  setMessage(ZOOM_LEVELS[state.zoomMode].msg, { speak: false });
});

document.querySelectorAll('[data-back="room"]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setMode('explore');
    setMessage('¡De vuelta en la casita de Doozie!', { speak: false });
  });
});

// ===== MULTI-FLOOR 2.5D PATHFINDER + PERRIASCENSOR DISPATCHER =====
function navigateTo(destFloor, destX, destY = null, onArrive = null, { announce = null, autoZoomRoom = false } = {}) {
  const floorDef = FLOORS[destFloor];
  if (!floorDef) return;
  const clampedX = clamp(destX, floorDef.minX, floorDef.maxX);
  const clampedY = destY == null ? floorDef.y : clamp(destY, floorDef.yBack, floorDef.yFront);
  keys.clear();
  state.camera.manualPan = false;

  if (autoZoomRoom && state.zoomMode === 'full') {
    state.zoomMode = 'room';
    updateZoomUI();
  }

  if (state.elevator.riding) {
    state.elevator.targetFloor = destFloor;
    navPlan = { phase: 'ride-elevator', destFloor, destX: clampedX, destY: clampedY, onArrive };
    return;
  }

  if (destFloor === state.player.floor) {
    navPlan = { phase: 'walk-to-dest', destFloor, destX: clampedX, destY: clampedY, onArrive };
  } else {
    navPlan = { phase: 'walk-to-elevator', destFloor, destX: clampedX, destY: clampedY, onArrive };
  }
  if (announce) setMessage(announce, { speak: false });
}

function goToRoom(roomId, { zoomMode = 'room' } = {}) {
  const room = getRoomById(roomId);
  if (!room) return;
  if (zoomMode) {
    state.zoomMode = zoomMode;
    updateZoomUI();
  }
  const sameFloor = room.floor === state.player.floor;
  navigateTo(
    room.floor,
    room.centerX,
    FLOORS[room.floor].y,
    () => {
      particles.spawnSparkles(state.player.x, state.player.y - 90, 16);
      if (room.id === 'bubble') particles.spawnInteractiveBubbles(3360, 2060, 7);
      setMessage(`¡Llegamos a ${room.name} con ${room.characterName}!`);
    },
    {
      announce: sameFloor
        ? `¡Caminando hacia ${room.name}!`
        : `¡Vamos en el Perriascensor hacia ${room.name}!`,
    },
  );
}

// ===== PERRIASCENSOR PORTRAIT QUICK-RIDE GRID =====
function buildElevatorGrid() {
  elevatorRoomGrid.replaceChildren(
    ...HOUSE_ROOMS.map((room) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'elevator-room-btn';
      btn.dataset.sound = 'puerta';
      btn.dataset.jumpRoom = room.id;
      btn.setAttribute('aria-label', `${room.name} con ${room.characterName}`);

      const img = document.createElement('img');
      img.src = asset(`personajes/${room.character}.png`);
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');

      const label = document.createElement('b');
      label.textContent = room.shortName;

      btn.append(img, label);
      btn.addEventListener('click', () => {
        closeElevator();
        playElevatorDing();
        goToRoom(room.id, { zoomMode: 'room' });
      });
      return btn;
    }),
  );
}
buildElevatorGrid();

function openElevator() {
  const current = getCurrentRoomForPlayer(state.player.x, state.player.floor);
  elevatorRoomGrid.querySelectorAll('[data-jump-room]').forEach((btn) => {
    btn.setAttribute('aria-current', btn.dataset.jumpRoom === current.id ? 'true' : 'false');
  });
  elevatorOverlay.hidden = false;
  playElevatorDing();
  setMessage('¡Perriascensor listo! Toca el perrito que quieres visitar.');
}

function closeElevator() {
  elevatorOverlay.hidden = true;
}

hudElevatorBtn.addEventListener('click', openElevator);
document.querySelector('#close-elevator').addEventListener('click', closeElevator);
elevatorOverlay.addEventListener('click', (event) => {
  if (event.target === elevatorOverlay) closeElevator();
});

// ===== BOTTOM CHARACTER & FRIENDS DRAWER =====
hudCharBtn.addEventListener('click', () => setCharDrawer(!charDrawerOpen));

function refreshCharacterDrawer() {
  const nodes = [];

  // 1. Companion switcher: ¡Juntos!, Doozie, Puggie
  for (const key of ['both', 'doozie', 'puggie']) {
    const meta = COMPANION_META[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'char-tray-tile';
    btn.dataset.sound = 'pop';
    btn.dataset.present = String(state.companion === key);
    btn.setAttribute('aria-label', `Explorar con ${meta.label}`);
    btn.title = meta.label;
    const img = document.createElement('img');
    img.src = asset(meta.img);
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    btn.append(img);
    btn.addEventListener('click', () => {
      state.companion = key;
      state.bigJumpUntil = performance.now() + 700;
      state.celebrateUntil = performance.now() + 1800;
      updateCompanionUI(true);
      playCharacterReaction(key === 'both' ? 'juntos' : key, 'saludo');
      particles.spawnConfetti(state.player.x, state.player.y - 120, 18);
      particles.spawnSparkles(state.player.x, state.player.y - 95, 18);
    });
    nodes.push(btn);
  }

  // Subtle vertical white pill divider
  const divider = document.createElement('span');
  divider.className = 'char-tray-divider';
  divider.setAttribute('aria-hidden', 'true');
  nodes.push(divider);

  // 2. Quick-visit any room host (walks & rides Perriascensor directly to them + zooms in!)
  for (const room of HOUSE_ROOMS) {
    if (room.character === 'doozie') continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'char-tray-tile';
    btn.dataset.sound = 'puerta';
    btn.dataset.present = 'false';
    btn.setAttribute('aria-label', `Visitar a ${room.characterName} en ${room.name}`);
    btn.title = room.characterName;
    const img = document.createElement('img');
    img.src = asset(`personajes/${room.character}.png`);
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    btn.append(img);
    btn.addEventListener('click', () => {
      setCharDrawer(false);
      playSparkleChime();
      particles.spawnSparkles(state.player.x, state.player.y - 110, 16);
      goToRoom(room.id, { zoomMode: 'room' });
    });
    nodes.push(btn);
  }

  // 3. Find Crutón hide-and-seek button!
  const crutonBtn = document.createElement('button');
  crutonBtn.type = 'button';
  crutonBtn.className = 'char-tray-tile';
  crutonBtn.dataset.sound = 'celebracion';
  crutonBtn.dataset.present = 'false';
  crutonBtn.setAttribute('aria-label', 'Buscar a Crutón en la casita');
  crutonBtn.title = 'Crutón';
  const crutonImg = document.createElement('img');
  crutonImg.src = asset('personajes/cruton.png');
  crutonImg.alt = '';
  crutonImg.setAttribute('aria-hidden', 'true');
  crutonBtn.append(crutonImg);
  crutonBtn.addEventListener('click', () => {
    setCharDrawer(false);
    pickNewCrutonSpot(state.cruton.roomId);
    const crutonNpc = state.npcs.cruton;
    state.zoomMode = 'room';
    updateZoomUI();
    navigateTo(crutonNpc.floor, crutonNpc.x + 88, crutonNpc.y + 16, () => greetCruton(), {
      announce: '¡Vamos a buscar a Crutón por la casita!',
    });
  });
  nodes.push(crutonBtn);

  characterTrayList.replaceChildren(...nodes);
}
refreshCharacterDrawer();

// ===== RIGHT-EDGE COLLAPSIBLE PROP DRAWER (DRAG OR TAP TOYS STRAIGHT INTO THE WALKABLE HOUSE!) =====
hudPropTab.addEventListener('click', () => setPropDrawer(!propDrawerOpen));

propClearBtn.addEventListener('click', () => {
  state.worldToys.forEach((t) => particles.spawnSparkles(t.x, t.y - 40, 8));
  state.worldToys = [];
  state.player.wornIcon = null;
  state.player.heldIcon = null;
  state.buddy.wornIcon = null;
  state.buddy.heldIcon = null;
  Object.values(state.npcs).forEach((n) => {
    n.wornIcon = null;
    n.heldIcon = null;
  });
  playSparkleChime();
  updatePropClearBtn();
  setMessage('¡Todo guardadito y reluciente!');
});

function updatePropClearBtn() {
  propClearBtn.hidden = true;
}

function makeWorldToy(itemDef, worldX, worldY, floor) {
  const f = FLOORS[floor] || FLOORS[1];
  return {
    uid: `wtoy-${toyUid++}`,
    icon: itemDef.icon,
    name: itemDef.name,
    role: itemDef.role,
    floor,
    x: clamp(worldX, f.minX + 40, f.maxX - 40),
    y: clamp(worldY, f.yBack, f.yFront),
    vx: 0,
    airY: itemDef.role === 'balloon' ? 120 : 48,
    airVy: itemDef.role === 'balloon' ? -45 : -110,
    size: itemDef.role === 'balloon' ? 86 : 68,
    rot: 0,
    popScale: 0.4,
  };
}

function showDragGhost(src, x, y) {
  dragGhostImg.src = src;
  dragGhost.style.left = `${x}px`;
  dragGhost.style.top = `${y}px`;
  dragGhost.hidden = false;
}
function moveDragGhost(x, y) {
  dragGhost.style.left = `${x}px`;
  dragGhost.style.top = `${y}px`;
}
function hideDragGhost() {
  dragGhost.hidden = true;
}

function syncPropDrawerForCurrentRoom(force = false) {
  if (!force && activeDrawerRoomId === 'minigames-sidebar') return;
  activeDrawerRoomId = 'minigames-sidebar';

  propDrawerList.replaceChildren(
    ...MINIGAME_QUICK_LINKS.map((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'prop-drawer-item mg-sidebar-item';
      btn.dataset.sound = 'puerta';
      btn.dataset.minigame = item.key;
      btn.setAttribute('aria-label', `Jugar: ${item.label}`);
      btn.title = item.label;

      const iconImg = document.createElement('img');
      iconImg.className = 'mg-sidebar-icon';
      iconImg.src = asset(item.icon);
      iconImg.alt = '';
      iconImg.setAttribute('aria-hidden', 'true');

      const hostBadge = document.createElement('img');
      hostBadge.className = 'mg-sidebar-host';
      hostBadge.src = asset(`personajes/${item.host}.png`);
      hostBadge.alt = '';
      hostBadge.setAttribute('aria-hidden', 'true');

      btn.append(iconImg, hostBadge);
      btn.addEventListener('click', () => {
        launchMinigameWithPosition(item.key);
      });
      return btn;
    }),
  );
  propClearBtn.hidden = true;
}

function handleToyDroppedOnCharacter(toy) {
  const now = performance.now();
  const candidates = [];
  if (state.companion === 'doozie' || state.companion === 'both') {
    candidates.push({ actor: state.player, name: 'Doozie', h: 232, isNpc: false });
  }
  if (state.companion === 'both') {
    candidates.push({ actor: state.buddy, name: 'Puggie', h: 162, isNpc: false });
  } else if (state.companion === 'puggie') {
    candidates.push({ actor: state.player, name: 'Puggie', h: 184, isNpc: false });
  }
  for (const npc of Object.values(state.npcs)) {
    if (npc.character === 'doozie' && (state.companion === 'doozie' || state.companion === 'both')) continue;
    candidates.push({ actor: npc, name: npc.characterName, h: 195, isNpc: true });
  }

  let target = null;
  let best = Infinity;
  for (const c of candidates) {
    const d = Math.hypot(toy.x - c.actor.x, toy.y - (c.actor.y - c.h * 0.4));
    if (d < 145 && d < best) {
      target = c;
      best = d;
    }
  }
  if (!target) return false;

  if (target.isNpc) {
    target.actor.happyUntil = now + 2600;
    triggerNpcExpression(target.actor, toy.role === 'food' ? 'corazon' : toy.icon, 'happy', 2600);
  } else {
    state.celebrateUntil = now + 2200;
    state.bigJumpUntil = now + 700;
  }

  if (toy.role === 'food') {
    playSound('comer');
    const charId = target.actor.character || (target.name === 'Puggie' ? 'puggie' : 'doozie');
    const spoke = playCharacterReaction(charId, 'alegria');
    particles.spawnEmojiBurst('corazon', target.actor.x, target.actor.y - target.h * 0.75, 6, 170);
    particles.spawnSparkles(target.actor.x, target.actor.y - target.h * 0.6, 14);
    setMessage(`¡Mmm, qué rico! ¡A ${target.name} le encantó comer ${toy.name}!`, { speakDelayMs: spoke ? 850 : 0 });
    return true;
  }
  if (toy.role === 'wear') {
    target.actor.wornIcon = toy.icon;
    playSound('ropa');
    playSound('magia', { volumeScale: 0.75 });
    particles.spawnConfetti(target.actor.x, target.actor.y - target.h * 0.85, 22);
    setMessage(`¡Qué bonito! ¡${target.name} se puso ${toy.name}!`);
    return true;
  }
  target.actor.heldIcon = toy.icon;
  playSound('pop');
  playSound('risa', { volumeScale: 0.75 });
  particles.spawnSparkles(target.actor.x, target.actor.y - target.h * 0.55, 16);
  setMessage(`¡Hurra! ¡${target.name} está jugando con ${toy.name}!`);
  return true;
}

function findWorldToyAt(x, y) {
  for (let i = state.worldToys.length - 1; i >= 0; i--) {
    const t = state.worldToys[i];
    const ty = t.y - t.airY - t.size * 0.42;
    if (Math.hypot(x - t.x, y - ty) < t.size * 0.78) return t;
  }
  return null;
}

// ===== CAMERA & COORDINATE CONVERSION =====
function screenToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const lx = ((clientX - rect.left) / rect.width) * viewW;
  const ly = ((clientY - rect.top) / rect.height) * viewH;
  const t = getDollhouseCameraTransform(viewW, viewH, state.camera);
  return { x: (lx - t.tx) / t.scale, y: (ly - t.ty) / t.scale };
}

function clampCamera() {
  const { scale } = getDollhouseCameraTransform(viewW, viewH, state.camera);
  const halfVisW = viewW / (2 * scale);
  const halfVisH = viewH / (2 * scale);
  if (halfVisW >= WORLD_WIDTH / 2) state.camera.x = WORLD_WIDTH / 2;
  else state.camera.x = clamp(state.camera.x, halfVisW, WORLD_WIDTH - halfVisW);
  if (halfVisH >= WORLD_HEIGHT / 2) state.camera.y = WORLD_HEIGHT / 2;
  else state.camera.y = clamp(state.camera.y, halfVisH, WORLD_HEIGHT - halfVisH);
}

function isHostVisible(room) {
  return !(room.character === 'doozie' && (state.companion === 'doozie' || state.companion === 'both'));
}

// ===== POINTER INPUT: DRAG TOYS, DRAG-PAN CAMERA, OR TAP TO WALK & PLAY! =====
canvas.addEventListener('pointerdown', (event) => {
  if (mode !== 'explore' || !elevatorOverlay.hidden) return;
  canvas.setPointerCapture(event.pointerId);
  const pt = screenToWorld(event.clientX, event.clientY);

  // Check if grabbing an existing loose toy placed from the Right Prop Drawer
  const hitToy = findWorldToyAt(pt.x, pt.y);
  if (hitToy) {
    dragState = {
      type: 'toy',
      toy: hitToy,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    return;
  }

  dragState = {
    type: 'pan',
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    camStartX: state.camera.x,
    camStartY: state.camera.y,
    moved: false,
  };
});

canvas.addEventListener('pointermove', (event) => {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const dx = event.clientX - dragState.startX;
  const dy = event.clientY - dragState.startY;
  if (!dragState.moved && Math.hypot(dx, dy) > 12) {
    dragState.moved = true;
    if (dragState.type === 'toy') playSound('toque');
  }

  if (!dragState.moved) return;

  if (dragState.type === 'toy') {
    const pt = screenToWorld(event.clientX, event.clientY);
    const roomAt = getRoomAtPoint(pt.x, pt.y);
    const fl = roomAt ? roomAt.floor : getFloorFromY(pt.y);
    const f = FLOORS[fl] || FLOORS[1];
    dragState.toy.floor = fl;
    dragState.toy.x = clamp(pt.x, f.minX + 30, f.maxX - 30);
    dragState.toy.y = clamp(pt.y + 30, f.yBack, f.yFront);
    dragState.toy.airY = 24;
  } else if (dragState.type === 'pan' && state.camera.zoom > 1.04) {
    const { scale } = getDollhouseCameraTransform(viewW, viewH, state.camera);
    state.camera.manualPan = true;
    state.camera.x = dragState.camStartX - dx / scale;
    state.camera.y = dragState.camStartY - dy / scale;
    clampCamera();
  }
});

canvas.addEventListener('pointerup', (event) => {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const ctxNow = dragState;
  dragState = null;

  if (ctxNow.type === 'toy') {
    const toy = ctxNow.toy;
    if (ctxNow.moved) {
      const drawerRect = propDrawerShell.getBoundingClientRect();
      if (propDrawerOpen && event.clientX > drawerRect.left + 54) {
        state.worldToys = state.worldToys.filter((t) => t !== toy);
        playSound('pop');
        updatePropClearBtn();
        return;
      }
      if (handleToyDroppedOnCharacter(toy)) {
        state.worldToys = state.worldToys.filter((t) => t !== toy);
        updatePropClearBtn();
      } else {
        playSound('toque');
        toy.airVy = 110;
      }
    } else if (toy.role === 'balloon') {
      toy.airVy = 390;
      toy.vx = (Math.random() - 0.5) * 280;
      playSpringBoing();
      playMusicalNote(noteIndex++);
      particles.spawnSparkles(toy.x, toy.y - toy.airY - 35, 12);
      setMessage('¡Boing! ¡Que no caiga el globo!', { speak: false });
    } else if (toy.role === 'bubbles') {
      playSound('pop');
      particles.spawnInteractiveBubbles(toy.x, toy.y - 50, 7);
    } else if (toy.role === 'music') {
      playMusicalNote(noteIndex++);
      particles.spawnEmojiBurst('notas', toy.x, toy.y - 55, 4, 150);
    } else {
      toy.airVy = 260;
      playSound('pop');
      particles.spawnSparkles(toy.x, toy.y - 40, 10);
    }
    return;
  }

  if (ctxNow.type === 'pan' && !ctxNow.moved) {
    handleCanvasTap(event.clientX, event.clientY);
  }
});

canvas.addEventListener('pointercancel', () => {
  dragState = null;
});

// Gentle mouse wheel zoom on desktop
canvas.addEventListener('wheel', (event) => {
  if (mode !== 'explore' || !elevatorOverlay.hidden) return;
  event.preventDefault();
  const order = ['full', 'floor', 'room'];
  const idx = order.indexOf(state.zoomMode);
  const nextIdx = clamp(idx + (event.deltaY < 0 ? 1 : -1), 0, order.length - 1);
  if (nextIdx !== idx) {
    state.zoomMode = order[nextIdx];
    state.camera.manualPan = false;
    updateZoomUI();
  }
}, { passive: false });

// ===== FULL WALKABLE DOLLHOUSE TAP INTERACTION HANDLER =====
function handleCanvasTap(clientX, clientY) {
  const { x, y } = screenToWorld(clientX, clientY);

  // 1. Pop any floating bubble directly!
  if (particles.popBubbleAt(x, y)) {
    playSound('pop');
    playMusicalNote(noteIndex++);
    setMessage('¡Plop! ¡Explotaste una burbuja brillante!', { speak: false });
    return;
  }

  // 1a. Pop any rolling/bouncing rooftop gumball directly!
  const poppedBall = popGumballAt(state.physics, x, y);
  if (poppedBall) {
    playGumballPop();
    particles.addRipple(poppedBall.x, poppedBall.y, poppedBall.col.base);
    particles.spawnSparkles(poppedBall.x, poppedBall.y, 16, [poppedBall.col.base, poppedBall.col.hi, '#ffffff']);
    setMessage('¡Plop! ¡Atrapaste una bolita dulce que rodaba por el techo!');
    return;
  }

  // 1a1. Tap any spawned floating surprise (sky lanterns, wish orbs, star-popcorns, sea pearls, glow-pops, idea bubble, sky rocket)!
  if (hitTestInteractiveEffects(x, y, state, particles, setMessage)) {
    return;
  }

  // 1a2. Tap any Minigame Portal Badge OR Minigame Prop directly (instant launch, never blocked by roaming NPCs!)
  let hitMini = null;
  let hitMiniDist = Infinity;
  for (const prop of ALL_PROPS) {
    if (!prop.minigame || !minigames[prop.minigame]) continue;
    const badge = getMinigameBadgePosition(prop);
    if (badge) {
      const db = Math.hypot(x - badge.x, y - badge.y);
      if (db < 84 && db < hitMiniDist) {
        hitMini = prop;
        hitMiniDist = db;
      }
    }
    const bodyY = prop.kind === 'fairy-tree' ? prop.y : prop.y - 88;
    const dp = Math.hypot(x - prop.x, y - bodyY);
    if (dp < prop.hitRadius + 56 && dp < hitMiniDist) {
      hitMini = prop;
      hitMiniDist = dp;
    }
  }
  if (hitMini) {
    const propFloor = FLOORS[hitMini.floor];
    const destX = clamp(hitMini.standX ?? hitMini.x, propFloor.minX, propFloor.maxX);
    const standY = clamp(hitMini.standY ?? (hitMini.y + 26), propFloor.yBack, propFloor.yFront);
    particles.addRipple(destX, standY, '#ffe46b');
    particles.spawnSparkles(hitMini.x, hitMini.y - 90, 14);
    playSound('toque');
    navigateTo(hitMini.floor, destX, standY, () => interactWith(hitMini), {
      announce: hitMini.floor === state.player.floor
        ? `¡Vamos hacia ${hitMini.label}!`
        : `¡Subimos al Perriascensor para ir a ${hitMini.label}!`,
      autoZoomRoom: true,
    });
    return;
  }

  // 1b. Tap any official animated critter (Puppy Bee, Seaquettes, wandering Hamster Pup, Butterflies)!
  const critterHit = hitTestCritters(state.critters, x, y);
  if (critterHit) {
    const now = performance.now();
    if (critterHit.kind === 'puppy-bee') {
      const bee = critterHit.target;
      bee.happyUntil = now + 2600;
      state.gardenBlooms = Math.min(state.gardenBlooms + 1, 6);
      playBeeBuzz();
      playSparkleChime();
      particles.addRipple(bee.x, bee.y, '#ffe46b');
      particles.spawnSparkles(bee.x, bee.y, 18, ['#ff746c', '#ffe05d', '#7ee36f', '#72d4ff', '#b983ff']);
      particles.spawnEmojiBurst('flor', bee.x, bee.y, 5, 190);
      setMessage('¡Bzzz! ¡La Abeja Perrito arcoíris esparció magia de deseos en el jardín!');
      return;
    }
    if (critterHit.kind === 'seaquette') {
      const s = critterHit.target;
      state.critters.seaquettes.forEach((sq) => { sq.happyUntil = now + 2600; });
      playSound('burbujas');
      playMusicalNote(0);
      setTimeout(() => playMusicalNote(2), 110);
      setTimeout(() => playMusicalNote(4), 220);
      particles.addRipple(s.x, s.y, '#9ff2ff');
      particles.spawnInteractiveBubbles(s.x, s.y, 6);
      particles.spawnSparkles(s.x, s.y, 14, ['#c496f5', '#fae08a', '#9ad3fa', '#ffffff']);
      setMessage('¡Guau-lala! ¡Las tres Seaquettes cantan y hacen burbujas contigo!');
      return;
    }
    if (critterHit.kind === 'wander-hamster') {
      const wh = critterHit.target;
      const meta = HAMSTER_PUPS_META[wh.metaIndex % HAMSTER_PUPS_META.length];
      wh.happyUntil = now + 2600;
      wh.relocateAt = now + 3200;
      playHamsterSqueak();
      playSound('risa', { volumeScale: 0.8 });
      particles.addRipple(wh.x, wh.y, '#ffe46b');
      particles.spawnConfetti(wh.x, wh.y - 45, 22);
      particles.spawnEmojiBurst('corazon', wh.x, wh.y - 45, 6, 180);
      setMessage(`¡Encontraste al ${meta.name} escondido ${wh.place}! ¡Ji, ji, qué travieso!`);
      return;
    }
    if (critterHit.kind === 'butterfly') {
      const bf = critterHit.target;
      bf.happyUntil = now + 2400;
      playSound('mariposa');
      particles.addRipple(bf.x, bf.y, '#ff9ec2');
      particles.spawnSparkles(bf.x, bf.y, 14, ['#ff7fb8', '#ffe066', '#72e3f5', '#ffffff']);
      setMessage('¡Mira cómo revolotea feliz la mariposa mágica del jardín!');
      return;
    }
  }

  // 2. Tap Crutón (live roaming position)!
  const crutonNpc = state.npcs.cruton;
  if (Math.hypot(x - crutonNpc.x, y - (crutonNpc.y - 84)) < 120) {
    particles.addRipple(crutonNpc.x, crutonNpc.y, '#ffe46b');
    navigateTo(crutonNpc.floor, crutonNpc.x + 88, crutonNpc.y + 18, () => greetCruton(), {
      announce: '¡Vamos a saludar a Crutón!',
      autoZoomRoom: true,
    });
    return;
  }

  // 3. Tap any room's live roaming host character!
  for (const room of HOUSE_ROOMS) {
    if (!isHostVisible(room)) continue;
    const npc = state.npcs[room.id];
    const d = Math.hypot(x - npc.x, y - (npc.y - 100));
    if (d < 118) {
      particles.addRipple(npc.x, npc.y, '#ff9ec2');
      navigateTo(npc.floor, npc.x - 95, npc.y + 18, () => greetHost(room), {
        announce: `¡Vamos a saludar a ${room.characterName}!`,
        autoZoomRoom: true,
      });
      return;
    }
  }

  // 4. Tap any of the 32 interactive floor props!
  let hitProp = null;
  let hitDist = Infinity;
  for (const prop of ALL_PROPS) {
    const targetY = prop.kind === 'fairy-tree' ? prop.y : prop.y - 96;
    const d = Math.hypot(x - prop.x, y - targetY);
    if (d < prop.hitRadius + 46 && d < hitDist) {
      hitProp = prop;
      hitDist = d;
    }
  }
  if (hitProp) {
    particles.addRipple(hitProp.standX ?? hitProp.x, hitProp.standY ?? hitProp.y, '#ffffff');
    const propFloor = FLOORS[hitProp.floor];
    const destX = hitProp.standX ?? hitProp.x;
    const standY = clamp(hitProp.standY ?? (hitProp.y + 26), propFloor.yBack, propFloor.yFront);
    navigateTo(hitProp.floor, destX, standY, () => interactWith(hitProp), {
      announce: hitProp.floor === state.player.floor
        ? `¡Vamos hacia ${hitProp.label}!`
        : `¡Subimos al Perriascensor para ir a ${hitProp.label}!`,
      autoZoomRoom: true,
    });
    return;
  }

  // 4a. Tap any of the 4 real 3D garden mushrooms!
  for (const mush of GARDEN_MUSHROOMS) {
    if (Math.hypot(x - mush.x, y - mush.hitY) < mush.hitRadius) {
      interactWithMushroom(mush);
      return;
    }
  }

  // 4a2. Tap any of the 3 individual giant 3D garden flowers / leaves!
  for (const fl of GIANT_FLOWER_TARGETS) {
    if (Math.hypot(x - fl.x, y - fl.y) < fl.hitRadius) {
      interactWithGiantFlower(fl);
      return;
    }
  }

  // 4b. Tap any interactive WALL object inside a room!
  let hitWall = null;
  let hitWallDist = Infinity;
  let hitWallX = 0;
  let hitWallY = 0;
  for (const wp of WALL_PROPS) {
    const d1 = Math.hypot(x - wp.x, y - wp.y);
    if (d1 < wp.hitRadius && d1 < hitWallDist) {
      hitWall = wp; hitWallDist = d1; hitWallX = wp.x; hitWallY = wp.y;
    }
    if (wp.altX != null) {
      const d2 = Math.hypot(x - wp.altX, y - wp.altY);
      if (d2 < wp.hitRadius && d2 < hitWallDist) {
        hitWall = wp; hitWallDist = d2; hitWallX = wp.altX; hitWallY = wp.altY;
      }
    }
  }
  if (hitWall) {
    particles.addRipple(hitWallX, hitWallY, '#ffe46b');
    const wallFloor = FLOORS[hitWall.floor];
    const alreadyClose = state.player.floor === hitWall.floor && Math.abs(state.player.x - hitWallX) < 340;
    if (alreadyClose) {
      interactWithWallProp(hitWall, hitWallX, hitWallY);
    } else {
      navigateTo(hitWall.floor, hitWallX, wallFloor.yBack + 24, () => interactWithWallProp(hitWall, hitWallX, hitWallY), {
        announce: hitWall.floor === state.player.floor
          ? `¡Vamos a tocar ${hitWall.label}!`
          : `¡Vamos en el Perriascensor a ver ${hitWall.label}!`,
        autoZoomRoom: true,
      });
    }
    return;
  }

  // 4c. Tap any large EXTERIOR house decoration (gumball machine, ears, face, bone, rainbow, clouds, giant flowers, tower!)
  let hitExt = null;
  let hitExtDist = Infinity;
  let hitExtX = 0;
  let hitExtY = 0;
  for (const ep of EXTERIOR_PROPS) {
    const d1 = Math.hypot(x - ep.x, y - ep.y);
    if (d1 < ep.hitRadius && d1 < hitExtDist) {
      hitExt = ep; hitExtDist = d1; hitExtX = ep.x; hitExtY = ep.y;
    }
    if (ep.altX != null) {
      const d2 = Math.hypot(x - ep.altX, y - ep.altY);
      if (d2 < ep.hitRadius && d2 < hitExtDist) {
        hitExt = ep; hitExtDist = d2; hitExtX = ep.altX; hitExtY = ep.altY;
      }
    }
  }
  if (hitExt) {
    interactWithExteriorProp(hitExt, hitExtX, hitExtY);
    return;
  }

  // 5. Tap central Perriascensor shaft directly at Floor 1, 2, or 3!
  if (x >= ELEVATOR_SHAFT.left - 34 && x <= ELEVATOR_SHAFT.right + 34 && y >= 900 && y <= 3060) {
    const destFloor = getFloorFromY(y);
    particles.addRipple(ELEVATOR_X, FLOORS[destFloor].y, '#ffe46b');
    if (destFloor === state.player.floor && Math.abs(state.player.x - ELEVATOR_X) < 210) {
      openElevator();
    } else {
      navigateTo(destFloor, ELEVATOR_X, FLOORS[destFloor].y, () => {
        particles.spawnSparkles(ELEVATOR_X, FLOORS[destFloor].y - 150, 16);
        setMessage(`¡Ding! El Perriascensor llegó a ${FLOORS[destFloor].name}.`);
      }, { announce: `¡Viajando en el Perriascensor a ${FLOORS[destFloor].name}!` });
    }
    return;
  }

  // 6. Tap any empty spot on any floor with full 2.5D depth (X and Y)!
  const clickedRoom = getRoomAtPoint(x, y);
  const destFloor = clickedRoom ? clickedRoom.floor : getFloorFromY(y);
  const floorDef = FLOORS[destFloor];
  const destX = clamp(x, floorDef.minX, floorDef.maxX);
  const destY = clamp(y, floorDef.yBack, floorDef.yFront);
  particles.addRipple(destX, destY, 'rgba(255,255,255,0.92)');
  playSound('toque');
  navigateTo(destFloor, destX, destY, () => {
    if (clickedRoom) setMessage(`¡Estamos en ${clickedRoom.name}!`, { speak: false });
  }, { autoZoomRoom: Boolean(clickedRoom) });
}

// ===== GREETINGS & INTERACTION HANDLERS =====
function greetHost(room) {
  const npc = state.npcs[room.id];
  const now = performance.now();
  npc.happyUntil = now + 2600;
  state.celebrateUntil = now + 1800;
  triggerNpcExpression(npc, 'corazon', 'happy', 2600);
  const line = room.greetings[greetingIndex % room.greetings.length];
  greetingIndex += 1;
  const spoke = playCharacterReaction(room.character, 'saludo');
  particles.spawnConfetti(npc.x, npc.y - 110, 20);
  particles.spawnEmojiBurst('corazon', npc.x, npc.y - 100, 6, 180);
  setMessage(line, { speakDelayMs: spoke ? 950 : 280 });
}

function greetCruton() {
  const crutonNpc = state.npcs.cruton;
  const now = performance.now();
  crutonNpc.happyUntil = now + 2600;
  state.celebrateUntil = now + 1800;
  triggerNpcExpression(crutonNpc, 'estrella-brillante', 'happy', 2600);
  const line = CRUTON_GREETINGS[greetingIndex % CRUTON_GREETINGS.length];
  greetingIndex += 1;
  playSpringBoing();
  const spoke = playCharacterReaction('cruton', 'saludo');
  particles.spawnConfetti(crutonNpc.x, crutonNpc.y - 95, 24);
  particles.spawnEmojiBurst('estrella-brillante', crutonNpc.x, crutonNpc.y - 95, 7, 190);
  setMessage(line, { speakDelayMs: spoke ? 950 : 320 });
}

const noteIndexRef = {
  get current() { return noteIndex; },
  set current(v) { noteIndex = v; },
};

function spawnInteractiveWorldToy(itemDef, worldX, worldY, floor) {
  const toy = makeWorldToy(itemDef, worldX, worldY, floor);
  toy.airY = 72;
  toy.airVy = 180;
  state.worldToys.push(toy);
  if (state.worldToys.length > 10) state.worldToys.shift();
  updatePropClearBtn();
}

function interactWithMushroom(mush) {
  triggerMushroomInteraction(mush, state, { particles, setMessage });
}

function interactWithGiantFlower(fl) {
  triggerGiantFlowerInteraction(fl, state, { particles, setMessage });
}

function interactWithWallProp(wp, tapX, tapY) {
  triggerWallInteraction(wp, tapX, tapY, state, { particles, setMessage, noteIndexRef });
}

function interactWithExteriorProp(ep, tapX, tapY) {
  triggerExteriorInteraction(ep, tapX, tapY, state, { particles, setMessage });
}

function interactWith(prop) {
  if (prop.minigame && minigames[prop.minigame]) {
    const now = performance.now();
    state.propAnimations.set(prop.id, now + 1150);
    state.celebrateUntil = now + 1500;
    state.bigJumpUntil = now + 680;
    const hostNpc = state.npcs[prop.roomId];
    if (hostNpc) {
      hostNpc.happyUntil = now + 2200;
      triggerNpcExpression(hostNpc, prop.icon || 'estrella-brillante', 'play', 2400);
    }
    particles.spawnSparkles(prop.x, prop.y - 95, 16);
    openMinigameByKey(prop.minigame);
    return;
  }

  triggerPropInteraction(prop, state, {
    particles,
    setMessage,
    spawnWorldToy: spawnInteractiveWorldToy,
    noteIndexRef,
  });
}

function interactNearby() {
  if (state.nearestProp) {
    interactWith(state.nearestProp);
  } else if (Math.abs(state.player.x - ELEVATOR_X) < 210) {
    openElevator();
  } else {
    const cur = getCurrentRoomForPlayer(state.player.x, state.player.floor);
    if (cur && cur.greetings) greetHost(cur);
  }
}

// ===== KEYBOARD & ANDROID BACK SUPPORT =====
function keyToDirection(key) {
  return {
    arrowup: 'ArrowUp', w: 'ArrowUp',
    arrowdown: 'ArrowDown', s: 'ArrowDown',
    arrowleft: 'ArrowLeft', a: 'ArrowLeft',
    arrowright: 'ArrowRight', d: 'ArrowRight',
  }[key.toLowerCase()];
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    window.volverAtras();
    return;
  }
  if (mode !== 'explore' || !elevatorOverlay.hidden) return;
  const direction = keyToDirection(event.key);
  if (direction) {
    event.preventDefault();
    state.camera.manualPan = false;
    if (!state.elevator.riding) navPlan = null;
    keys.add(direction);
    return;
  }
  if ((event.code === 'Space' || event.key === 'Enter') && !event.repeat) {
    event.preventDefault();
    interactNearby();
  }
});

document.addEventListener('keyup', (event) => {
  const direction = keyToDirection(event.key);
  if (direction) keys.delete(direction);
});

window.addEventListener('blur', () => keys.clear());

window.volverAtras = () => {
  if (!elevatorOverlay.hidden) {
    closeElevator();
    return;
  }
  if (closeActiveMinigame()) {
    playSound('puerta');
    return;
  }
  if (mode === 'explore') {
    playSound('puerta');
    if (state.zoomMode !== 'full') {
      state.zoomMode = 'full';
      state.camera.manualPan = false;
      updateZoomUI();
    } else {
      setMode('title');
    }
  }
};

// ===== KINEMATIC 2.5D WALKING, PERRIASCENSOR & WORLD PHYSICS UPDATE =====
function stepActorWalk2D(actor, desiredVx, desiredVy, delta, floorDef, strideLength = 340) {
  const movingIntent = Math.hypot(desiredVx, desiredVy) > 10;
  const accel = movingIntent ? 10.5 : 13.5;
  actor.vx += (desiredVx - actor.vx) * Math.min(1, delta * accel);
  actor.vy += (desiredVy - actor.vy) * Math.min(1, delta * accel);
  if (!movingIntent && Math.hypot(actor.vx, actor.vy) < 14) {
    actor.vx = 0;
    actor.vy = 0;
  }

  const prevX = actor.x;
  const prevY = actor.y;
  actor.x = clamp(actor.x + actor.vx * delta, floorDef.minX, floorDef.maxX);
  actor.y = clamp(actor.y + actor.vy * delta, floorDef.yBack, floorDef.yFront);
  const movedDist = Math.hypot(actor.x - prevX, (actor.y - prevY) * 1.35);

  if (Math.abs(actor.vx) > 22) actor.facing = actor.vx > 0 ? 1 : -1;
  actor.visualFacing += (actor.facing - actor.visualFacing) * Math.min(1, delta * 14);
  actor.speedRatio = clamp(Math.hypot(actor.vx, actor.vy * 1.35) / actor.maxSpeed, 0, 1);

  if (movedDist > 0.25) {
    actor.stridePhase += (movedDist / strideLength) * Math.PI * 2;
  } else {
    const nearestRest = Math.round(actor.stridePhase / Math.PI) * Math.PI;
    actor.stridePhase += (nearestRest - actor.stridePhase) * Math.min(1, delta * 9);
  }
  return movedDist > 0.5;
}

function updateWorldToys(delta) {
  const now = performance.now();
  for (const toy of state.worldToys) {
    toy.popScale += (1 - toy.popScale) * Math.min(1, delta * 12);
    if (dragState?.type === 'toy' && dragState.toy === toy) continue;

    const f = FLOORS[toy.floor] || FLOORS[1];
    if (toy.role === 'balloon') {
      toy.airVy -= 190 * delta;
      toy.airY += toy.airVy * delta;
      toy.x = clamp(toy.x + toy.vx * delta, f.minX + 40, f.maxX - 40);
      toy.vx *= Math.exp(-delta * 1.6);
      if (toy.airY < 14) {
        toy.airY = 14;
        toy.airVy = Math.max(135, Math.abs(toy.airVy) * 0.65);
        toy.vx += (Math.random() - 0.5) * 55;
      }
      if (toy.airY > 360) {
        toy.airY = 360;
        toy.airVy = -40;
      }
      toy.rot = Math.sin(now / 650 + toy.x * 0.01) * 0.12 + clamp(toy.vx / 480, -0.24, 0.24);
    } else if (toy.airY > 0 || toy.airVy !== 0) {
      toy.airVy -= 1250 * delta;
      toy.airY += toy.airVy * delta;
      if (toy.airY <= 0) {
        toy.airY = 0;
        toy.airVy = Math.abs(toy.airVy) > 130 ? Math.abs(toy.airVy) * 0.35 : 0;
      }
    }
  }
}

function updateDollhouse(delta) {
  if (upDownCooldown > 0) upDownCooldown -= delta;

  const canControl = mode === 'explore' && elevatorOverlay.hidden;
  const horizontal = canControl ? Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft')) : 0;
  const vertical = canControl ? Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp')) : 0;
  const floorDef = FLOORS[state.player.floor];
  let desiredVx = 0;
  let desiredVy = 0;

  const inElevatorShaft = Math.abs(state.player.x - ELEVATOR_X) < 195;
  if (vertical !== 0 && inElevatorShaft && upDownCooldown <= 0 && !state.elevator.riding) {
    const nextFloor = clamp(state.player.floor - vertical, 1, 3);
    if (nextFloor !== state.player.floor) {
      upDownCooldown = 0.65;
      navigateTo(nextFloor, ELEVATOR_X, FLOORS[nextFloor].y, () => {
        setMessage(`¡Ding! Llegamos a ${FLOORS[nextFloor].name}.`, { speak: false });
      });
    }
  }

  if (navPlan) {
    if (navPlan.phase === 'walk-to-elevator') {
      const dx = ELEVATOR_X - state.player.x;
      const dy = floorDef.y - state.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 24) {
        state.player.x = ELEVATOR_X;
        state.player.y = floorDef.y;
        state.player.vx = 0;
        state.player.vy = 0;
        state.player.speedRatio = 0;
        state.elevator.riding = true;
        state.elevator.targetFloor = navPlan.destFloor;
        state.elevator.y = floorDef.y;
        state.elevator.floor = state.player.floor;
        navPlan.phase = 'ride-elevator';
        playElevatorDing();
        particles.spawnSparkles(ELEVATOR_X, state.player.y - 150, 14);
      } else {
        const approach = clamp(dist / 150, 0.34, 1);
        desiredVx = (dx / dist) * state.player.maxSpeed * approach;
        desiredVy = (dy / dist) * state.player.maxSpeed * 0.65 * approach;
      }
    } else if (navPlan.phase === 'ride-elevator') {
      const targetY = FLOORS[navPlan.destFloor].y;
      const dy = targetY - state.elevator.y;
      const step = Math.min(Math.abs(dy), state.elevator.speed * delta);
      state.elevator.y += Math.sign(dy) * step;
      state.player.x = ELEVATOR_X;
      state.player.y = state.elevator.y;
      state.player.vx = 0;
      state.player.vy = 0;
      state.player.speedRatio = 0;
      state.buddy.x = ELEVATOR_X - 88;
      state.buddy.y = state.elevator.y + 6;
      state.buddy.floor = navPlan.destFloor;
      state.buddy.vx = 0;
      state.buddy.vy = 0;
      state.buddy.speedRatio = 0;

      if (Math.abs(dy) <= step + 3) {
        state.elevator.y = targetY;
        state.elevator.floor = navPlan.destFloor;
        state.elevator.riding = false;
        state.player.floor = navPlan.destFloor;
        state.player.y = targetY;
        playSound('pop');
        particles.spawnSparkles(ELEVATOR_X, targetY - 160, 16);
        navPlan.phase = 'walk-to-dest';
      }
    } else if (navPlan.phase === 'walk-to-dest') {
      const dx = navPlan.destX - state.player.x;
      const dy = navPlan.destY - state.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 22) {
        const cb = navPlan.onArrive;
        navPlan = null;
        if (cb) cb();
      } else {
        const approach = clamp(dist / 160, 0.3, 1);
        desiredVx = (dx / dist) * state.player.maxSpeed * approach;
        desiredVy = (dy / dist) * state.player.maxSpeed * 0.65 * approach;
      }
    }
  } else if ((horizontal !== 0 || (vertical !== 0 && !inElevatorShaft)) && !state.elevator.riding) {
    const vyInput = inElevatorShaft ? 0 : vertical;
    const len = Math.hypot(horizontal, vyInput) || 1;
    desiredVx = (horizontal / len) * state.player.maxSpeed;
    desiredVy = (vyInput / len) * state.player.maxSpeed * 0.55;
  }

  let moved = false;
  if (!state.elevator.riding) {
    moved = stepActorWalk2D(state.player, desiredVx, desiredVy, delta, FLOORS[state.player.floor], 255);
  }
  state.isWalking = moved;

  if (!state.elevator.riding && Math.abs(state.player.x - ELEVATOR_X) < 210 && state.elevator.floor !== state.player.floor) {
    const targetY = FLOORS[state.player.floor].y;
    const dy = targetY - state.elevator.y;
    const step = Math.min(Math.abs(dy), 1050 * delta);
    state.elevator.y += Math.sign(dy) * step;
    if (Math.abs(dy) <= step + 3) {
      state.elevator.y = targetY;
      state.elevator.floor = state.player.floor;
    }
  }

  if (state.player.speedRatio > 0.35) {
    dustTimer += delta;
    if (dustTimer > 0.28) {
      dustTimer = 0;
      particles.spawnDust(state.player.x, state.player.y);
    }
  }

  if (state.companion === 'both' && !state.elevator.riding) {
    const activeFloor = FLOORS[state.player.floor];
    state.buddy.floor = state.player.floor;
    const desiredX = clamp(state.player.x - state.player.facing * 138, activeFloor.minX, activeFloor.maxX);
    const desiredY = clamp(state.player.y + 16, activeFloor.yBack, activeFloor.yFront);
    const dx = desiredX - state.buddy.x;
    const dy = desiredY - state.buddy.y;
    const dist = Math.hypot(dx, dy);
    let bVx = 0;
    let bVy = 0;
    if (dist > 26) {
      const approach = clamp(dist / 170, 0.3, 1);
      bVx = (dx / dist) * state.buddy.maxSpeed * approach;
      bVy = (dy / dist) * state.buddy.maxSpeed * 0.65 * approach;
    }
    state.buddyWalking = stepActorWalk2D(state.buddy, bVx, bVy, delta, activeFloor, 260);
    if (!state.buddyWalking) {
      state.buddy.facing = state.player.facing;
      state.buddy.visualFacing += (state.buddy.facing - state.buddy.visualFacing) * Math.min(1, delta * 10);
    }
  }

  // Track nearest interactive prop for Space/Enter keyboard play
  let nearest = null;
  let nearDist = 185;
  for (const prop of ALL_PROPS) {
    if (prop.floor !== state.player.floor) continue;
    const d = Math.hypot(state.player.x - (prop.standX ?? prop.x), state.player.y - (prop.standY ?? prop.y));
    if (d < nearDist) {
      nearest = prop;
      nearDist = d;
    }
  }
  state.nearestProp = nearest;

  // Turbo speed power-up from Pixelín's bone controller!
  const turboActive = state.ix?.powerUp?.id === 'turbo' && performance.now() < state.ix.powerUp.until;
  state.player.maxSpeed = turboActive ? 1040 : 760;
  state.buddy.maxSpeed = turboActive ? 1000 : 740;

  updateNpcs(delta, state, particles);
  updateCritters(delta, performance.now(), state.critters);
  updateWorldPhysics(state.physics, delta);
  updateHouseInteractions(delta, performance.now(), state, particles);
  updateWorldToys(delta);

  // Smooth camera zoom + tracking
  const targetZoom = mode === 'title' ? 1.0 : ZOOM_LEVELS[state.zoomMode].zoom;
  const smooth = 1 - Math.exp(-delta * 6.0);
  state.camera.zoom += (targetZoom - state.camera.zoom) * smooth;

  if (!state.camera.manualPan) {
    const targetX = mode === 'title' || state.zoomMode === 'full' ? WORLD_WIDTH / 2 : state.player.x;
    const targetY = mode === 'title' || state.zoomMode === 'full' ? WORLD_HEIGHT / 2 : state.player.y - 210;
    state.camera.x += (targetX - state.camera.x) * smooth;
    state.camera.y += (targetY - state.camera.y) * smooth;
  }
  clampCamera();

  particles.update(delta);
  if (mode === 'explore') syncPropDrawerForCurrentRoom(false);
}

// ===== MAIN 60FPS RENDER LOOP =====
function render(time) {
  const delta = Math.min((time - previousFrame) / 1000 || 0, 0.05);
  previousFrame = time;

  if (mode === 'title' || mode === 'explore') {
    updateDollhouse(delta);
    const draggedToy = dragState?.type === 'toy' ? dragState.toy : null;
    renderDollhouseWorld(ctx, viewW, viewH, time, state, particles, draggedToy);
  }
  requestAnimationFrame(render);
}

updateCompanionUI(false);
updateZoomUI();
setMode('title');
requestAnimationFrame(render);
