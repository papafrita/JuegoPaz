import {
  asset,
  getLastSpoken,
  initVoice,
  playBeeBuzz,
  playDinoHonk,
  playDrumBeat,
  playElevatorDing,
  playHamsterSqueak,
  playMusicalNote,
  playPopcornPop,
  playSound,
  playSparkleChime,
  playSpringBoing,
  say,
} from './js/audio.js';
import {
  createCritters,
  HAMSTER_PUPS_META,
  hitTestCritters,
  updateCritters,
} from './js/critters.js';
import { renderDollhouseWorld } from './js/dollhouseRenderer.js';
import {
  ALL_PROPS,
  CRUTON_GREETINGS,
  CRUTON_SPOTS,
  ELEVATOR_SHAFT,
  ELEVATOR_X,
  FLOORS,
  getCurrentRoomForPlayer,
  getFloorFromY,
  getRoomAtPoint,
  getRoomById,
  HOUSE_ROOMS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './js/dollhouseWorld.js';
import {
  createNpcActors,
  relocateCrutonNpc,
  triggerNpcExpression,
  updateNpcs,
} from './js/npcBehavior.js';
import { ParticleSystem } from './js/particles.js';

const VIEW_WIDTH = 960;
const VIEW_HEIGHT = 540;

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const gameMessage = document.querySelector('#game-message');
const homeButton = document.querySelector('#home-button');
const minigameNav = document.querySelector('#minigame-nav');
const menuScreen = document.querySelector('#menu-screen');
const exploreScreen = document.querySelector('#explore-screen');
const houseMapScreen = document.querySelector('#house-map-screen');
const roomScreen = document.querySelector('#room-screen');
const smoothieScreen = document.querySelector('#smoothie-screen');
const stickersScreen = document.querySelector('#stickers-screen');
const interactButton = document.querySelector('#interact-button');
const repeatButton = document.querySelector('#repeat-button');
const roomTitle = document.querySelector('#room-title');
const roomFloorEl = document.querySelector('#room-floor');
const roomHostThumb = document.querySelector('#room-host-thumb');
const elevatorOverlay = document.querySelector('#elevator-overlay');
const elevatorRoomGrid = document.querySelector('#elevator-room-grid');
const companionCycleBtn = document.querySelector('#companion-cycle-button');
const companionCycleImg = document.querySelector('#companion-cycle-img');
const companionCycleLabel = document.querySelector('#companion-cycle-label');
const zoomToggleBtn = document.querySelector('#zoom-toggle-button');
const zoomToggleIcon = document.querySelector('#zoom-toggle-icon');
const zoomToggleLabel = document.querySelector('#zoom-toggle-label');

// HiDPI crisp canvas setup (logical 960x540 viewport into giant 3840x2160 world)
function setupCanvasResolution() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW_WIDTH * dpr);
  canvas.height = Math.round(VIEW_HEIGHT * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
setupCanvasResolution();
window.addEventListener('resize', setupCanvasResolution);

initVoice((ready) => {
  repeatButton.hidden = !ready;
});
repeatButton.addEventListener('click', () => say(getLastSpoken() || gameMessage.textContent));

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const sound = button.dataset.sound ?? 'toque';
  if (sound !== 'none') playSound(sound);
});

const keys = new Set();
const particles = new ParticleSystem();

const COMPANION_ORDER = ['both', 'puggie', 'doozie'];
const COMPANION_META = {
  puggie: { label: 'Puggie', img: 'personajes/puggie.png', speak: '¡Vamos a recorrer la casita con Puggie!' },
  doozie: { label: 'Doozie', img: 'personajes/doozie.png', speak: '¡Vamos a recorrer la casita con Doozie!' },
  both: { label: '¡Juntos!', img: 'personajes/doozie-despedida.png', speak: '¡Doozie y Puggie recorren la casita juntos!' },
};

// 3 smooth zoom levels for the giant 5760x3240 dollhouse
const ZOOM_LEVELS = {
  room: { zoom: 4.2, label: 'Vista: De cerca', next: 'floor', icon: 'objetos/estrella-brillante.png', msg: '¡Acercamos la cámara para explorar cada detalle!' },
  floor: { zoom: 2.45, label: 'Vista: Piso', next: 'full', icon: 'objetos/arcoiris.png', msg: '¡Mira varias habitaciones conectadas con el Perriascensor!' },
  full: { zoom: 1.0, label: 'Toda la casa', next: 'room', icon: 'objetos/casa.png', msg: '¡Mira toda la casita gigante de Doozie a la vez!' },
};

let mode = 'menu';
let exploreView = 'dollhouse';
let hintedProp = null;
let lastRoomHeaderId = '';
let previousFrame = 0;
let dustTimer = 0;
let noteIndex = 0;
let greetingIndex = 0;
let upDownCooldown = 0;
let navPlan = null;

// Drag-to-pan pointer tracking
let dragState = null;

const initialCruton = CRUTON_SPOTS[0];

const state = {
  companion: 'both',
  zoomMode: 'floor', // 'room' | 'floor' | 'full'
  camera: { x: ELEVATOR_X, y: FLOORS[1].y - 230, zoom: 2.45, manualPan: false },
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
  },
  elevator: { floor: 1, y: FLOORS[1].y, targetFloor: 1, riding: false, speed: 840 },
  cruton: { ...initialCruton },
  npcs: createNpcActors(initialCruton),
  critters: createCritters(),
  isWalking: false,
  buddyWalking: false,
  nearestProp: null,
  gardenBlooms: 0,
  bubbleCount: 0,
  danceUntil: 0,
  restingUntil: 0,
  bigJumpUntil: 0,
  ideaIndex: 0,
  doctorMode: false,
  shirtDesign: 0,
  woofleStyle: 0,
  dinoVehicle: 0,
  gameWorld: 0,
  glowCruiseUntil: 0,
  hamsterPopUntil: 0,
  skateAnimUntil: 0,
  storyIndex: 0,
  propAnimations: new Map(),
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function pickNewCrutonSpot(avoidRoomId = '') {
  const candidates = CRUTON_SPOTS.filter((s) => s.roomId !== avoidRoomId);
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? CRUTON_SPOTS[0];
  state.cruton = { ...chosen };
  relocateCrutonNpc(state.npcs.cruton, chosen);
}

function setMessage(text, { speak = true } = {}) {
  if (gameMessage.textContent !== text) gameMessage.textContent = text;
  if (speak) say(text);
}

function updateCompanionUI(speakChange = false) {
  const meta = COMPANION_META[state.companion];
  document.querySelectorAll('[data-companion]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.companion === state.companion));
  });
  companionCycleImg.src = asset(meta.img);
  companionCycleLabel.textContent = meta.label;
  if (speakChange) setMessage(meta.speak);
}

function updateZoomUI() {
  const cfg = ZOOM_LEVELS[state.zoomMode];
  zoomToggleLabel.textContent = cfg.label;
  zoomToggleIcon.src = asset(cfg.icon);
  zoomToggleBtn.setAttribute('aria-label', `Cambiar zoom de cámara. Actual: ${cfg.label}`);
}

document.querySelectorAll('[data-companion]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.companion = btn.dataset.companion;
    updateCompanionUI(true);
  });
});

companionCycleBtn.addEventListener('click', () => {
  const nextIdx = (COMPANION_ORDER.indexOf(state.companion) + 1) % COMPANION_ORDER.length;
  state.companion = COMPANION_ORDER[nextIdx];
  updateCompanionUI(true);
  particles.spawnSparkles(state.player.x, state.player.y - 90, 14);
});

zoomToggleBtn.addEventListener('click', () => {
  state.zoomMode = ZOOM_LEVELS[state.zoomMode].next;
  state.camera.manualPan = false;
  updateZoomUI();
  setMessage(ZOOM_LEVELS[state.zoomMode].msg, { speak: false });
});

// Gentle mouse wheel zoom on desktop
canvas.addEventListener('wheel', (event) => {
  if (mode !== 'explore' || exploreView !== 'dollhouse' || !elevatorOverlay.hidden) return;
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

updateCompanionUI(false);
updateZoomUI();

// Smart multi-floor 2.5D pathfinder + Perriascensor dispatcher
function navigateTo(destFloor, destX, destY = null, onArrive = null, { announce = null } = {}) {
  const floorDef = FLOORS[destFloor];
  if (!floorDef) return;
  const clampedX = clamp(destX, floorDef.minX, floorDef.maxX);
  const clampedY = destY == null ? floorDef.y : clamp(destY, floorDef.yBack, floorDef.yFront);
  keys.clear();
  state.camera.manualPan = false;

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

function goToRoom(roomId, { zoomMode = null } = {}) {
  const room = getRoomById(roomId);
  if (!room) return;
  exploreView = 'dollhouse';
  setExploreView('dollhouse', { silent: true });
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

// Perriascensor portrait quick-ride grid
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
        goToRoom(room.id);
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

document.querySelector('#elevator-quick-button').addEventListener('click', openElevator);
document.querySelector('#close-elevator').addEventListener('click', closeElevator);
elevatorOverlay.addEventListener('click', (event) => {
  if (event.target === elevatorOverlay) closeElevator();
});

const houseWorld = document.querySelector('.house-world');
const shortLandscape = matchMedia('(orientation: landscape) and (max-height: 860px)');

function fitMap() {
  if (!houseWorld) return;
  houseWorld.style.zoom = '';
  if (!shortLandscape.matches || houseMapScreen.hidden || exploreScreen.hidden) return;
  for (let pass = 0; pass < 2; pass++) {
    const zoom = Number(houseWorld.style.zoom || 1);
    const rect = houseWorld.getBoundingClientRect();
    const available = window.innerHeight - (rect.top + window.scrollY) - 20;
    if (rect.height <= available || available < 240) return;
    houseWorld.style.zoom = String(zoom * (available / rect.height));
  }
}

window.addEventListener('resize', fitMap);
window.addEventListener('load', fitMap);

function updateLiveRoomHeader() {
  const current = getCurrentRoomForPlayer(state.player.x, state.player.floor);
  if (current.id === lastRoomHeaderId) return;
  lastRoomHeaderId = current.id;
  roomTitle.textContent = current.name;
  roomFloorEl.textContent = current.floorLabel || `${FLOORS[state.player.floor].name} · Casita abierta`;
  roomHostThumb.src = asset(`personajes/${current.character}.png`);
}

function setExploreView(view, { silent = false } = {}) {
  exploreView = view;
  houseMapScreen.hidden = mode !== 'explore' || exploreView !== 'map';
  roomScreen.hidden = mode !== 'explore' || exploreView !== 'dollhouse';
  closeElevator();
  window.scrollTo(0, 0);
  fitMap();
  keys.clear();

  if (view === 'map') {
    if (!silent) setMessage('Mapa rápido: ¡toca cualquier habitación para ir directo!');
  } else {
    lastRoomHeaderId = '';
    updateLiveRoomHeader();
    if (!silent) {
      particles.spawnSparkles(state.player.x, state.player.y - 95, 16);
      setMessage('¡Explora la casita gigante! Toca juguetes, arrastra para mirar o usa el Perriascensor.');
    }
    updateNearbyHint();
  }
}

function setMode(nextMode) {
  mode = nextMode;
  document.body.dataset.screen = mode;
  menuScreen.hidden = mode !== 'menu';
  exploreScreen.hidden = mode !== 'explore';
  smoothieScreen.hidden = mode !== 'smoothie';
  stickersScreen.hidden = mode !== 'stickers';
  homeButton.hidden = mode === 'menu';
  minigameNav.hidden = mode === 'menu';
  minigameNav.querySelectorAll('[data-nav-mode]').forEach((btn) => {
    btn.setAttribute('aria-current', btn.dataset.navMode === mode ? 'page' : 'false');
  });
  keys.clear();
  closeElevator();

  if (mode === 'explore') setExploreView(exploreView);
  if (mode === 'menu') setMessage('¡Toca la casita para empezar a explorar!');
  if (mode === 'smoothie') {
    clearSmoothie(false);
    setMessage('¡Elige frutas para el batido de Cremita!');
  }
  if (mode === 'stickers') setMessage('¡Haz un dibujo con las pegatinas de Perricaja!');
}

document.querySelectorAll('[data-mode]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.mode === 'explore') {
      exploreView = 'dollhouse';
      state.zoomMode = 'floor';
      state.camera.manualPan = false;
      updateZoomUI();
    }
    setMode(button.dataset.mode);
  });
});

document.querySelectorAll('[data-nav-mode]').forEach((button) => {
  button.addEventListener('click', () => {
    const next = button.dataset.navMode;
    if (next === 'explore') exploreView = 'dollhouse';
    setMode(next);
  });
});

document.querySelectorAll('[data-room]').forEach((button) => {
  button.addEventListener('click', () => {
    goToRoom(button.dataset.room, { zoomMode: 'room' });
  });
});

document.querySelector('#back-to-dollhouse-button').addEventListener('click', () => {
  setExploreView('dollhouse');
});

document.querySelector('#map-elevator-button').addEventListener('click', () => {
  playElevatorDing();
  const pick = HOUSE_ROOMS[Math.floor(Math.random() * HOUSE_ROOMS.length)];
  goToRoom(pick.id, { zoomMode: 'floor' });
});

document.querySelector('#cruton-surprise-button').addEventListener('click', () => {
  pickNewCrutonSpot(state.cruton.roomId);
  const crutonNpc = state.npcs.cruton;
  exploreView = 'dollhouse';
  setExploreView('dollhouse', { silent: true });
  state.zoomMode = 'room';
  updateZoomUI();
  navigateTo(crutonNpc.floor, crutonNpc.x + 88, crutonNpc.y + 16, () => greetCruton(), {
    announce: '¡Vamos a buscar a Crutón por la casita!',
  });
});

homeButton.addEventListener('click', () => setMode('menu'));
document.querySelector('#map-button').addEventListener('click', () => setExploreView('map'));
document.querySelectorAll('[data-back="explore"]').forEach((button) => {
  button.addEventListener('click', () => {
    exploreView = 'dollhouse';
    setMode('explore');
  });
});

window.volverAtras = () => {
  if (!elevatorOverlay.hidden) {
    closeElevator();
    return;
  }
  if (mode === 'menu') return;
  playSound('puerta');
  if (mode === 'explore' && exploreView === 'map') {
    setExploreView('dollhouse');
  } else {
    setMode('menu');
  }
};

// Keyboard & Touch Controls
function keyToDirection(key) {
  return {
    arrowup: 'ArrowUp', w: 'ArrowUp',
    arrowdown: 'ArrowDown', s: 'ArrowDown',
    arrowleft: 'ArrowLeft', a: 'ArrowLeft',
    arrowright: 'ArrowRight', d: 'ArrowRight',
  }[key.toLowerCase()];
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !elevatorOverlay.hidden) {
    closeElevator();
    return;
  }
  if (mode !== 'explore' || exploreView !== 'dollhouse' || !elevatorOverlay.hidden) return;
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

function setDirection(direction, pressed) {
  const key = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[direction];
  if (pressed) {
    state.camera.manualPan = false;
    if (!state.elevator.riding) navPlan = null;
    keys.add(key);
  } else {
    keys.delete(key);
  }
}

for (const button of document.querySelectorAll('[data-direction]')) {
  const direction = button.dataset.direction;
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    setDirection(direction, true);
  });
  for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(eventName, () => setDirection(direction, false));
  }
}

interactButton.addEventListener('click', interactNearby);

function screenToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = ((clientX - rect.left) / rect.width) * VIEW_WIDTH;
  const sy = ((clientY - rect.top) / rect.height) * VIEW_HEIGHT;
  const baseScale = VIEW_WIDTH / WORLD_WIDTH;
  const scale = baseScale * state.camera.zoom;
  const tx = VIEW_WIDTH / 2 - state.camera.x * scale;
  const ty = VIEW_HEIGHT / 2 - state.camera.y * scale;
  return { x: (sx - tx) / scale, y: (sy - ty) / scale };
}

function clampCamera() {
  const halfVisibleW = WORLD_WIDTH / (2 * state.camera.zoom);
  const halfVisibleH = WORLD_HEIGHT / (2 * state.camera.zoom);
  state.camera.x = clamp(state.camera.x, halfVisibleW, WORLD_WIDTH - halfVisibleW);
  state.camera.y = clamp(state.camera.y, halfVisibleH, WORLD_HEIGHT - halfVisibleH);
}

function isHostVisible(room) {
  return !(room.character === 'doozie' && (state.companion === 'doozie' || state.companion === 'both'));
}

// Unified Touch/Mouse Pointer Handling: Drag (>12px) = Pan camera freely | Tap (<12px) = Walk/Play/Ride!
canvas.addEventListener('pointerdown', (event) => {
  if (mode !== 'explore' || exploreView !== 'dollhouse' || !elevatorOverlay.hidden) return;
  canvas.setPointerCapture(event.pointerId);
  dragState = {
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
  }
  if (dragState.moved && state.camera.zoom > 1.04) {
    const rect = canvas.getBoundingClientRect();
    const worldPerCssPx = WORLD_WIDTH / (rect.width * state.camera.zoom);
    state.camera.manualPan = true;
    state.camera.x = dragState.camStartX - dx * worldPerCssPx;
    state.camera.y = dragState.camStartY - dy * worldPerCssPx;
    clampCamera();
  }
});

function handleCanvasTap(clientX, clientY) {
  const { x, y } = screenToWorld(clientX, clientY);

  // 1. Pop any floating bubble directly!
  const popped = particles.popBubbleAt(x, y);
  if (popped) {
    playSound('pop');
    playMusicalNote(noteIndex++);
    setMessage('¡Plop! ¡Explotaste una burbuja brillante!');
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
      playSound('pop');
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
      playSound('logro');
      particles.addRipple(wh.x, wh.y, '#ffe46b');
      particles.spawnConfetti(wh.x, wh.y - 45, 22);
      particles.spawnEmojiBurst('corazon', wh.x, wh.y - 45, 6, 180);
      setMessage(`¡Encontraste al ${meta.name} escondido ${wh.place}! ¡Ji, ji, qué travieso!`);
      return;
    }
    if (critterHit.kind === 'butterfly') {
      const bf = critterHit.target;
      bf.happyUntil = now + 2400;
      playSparkleChime();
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
      });
      return;
    }
  }

  // 4. Tap any of the 32 interactive props (or its floating icon badge!)
  let hitProp = null;
  let hitDist = Infinity;
  for (const prop of ALL_PROPS) {
    const d = Math.hypot(x - prop.x, y - (prop.y - 96));
    if (d < prop.hitRadius + 46 && d < hitDist) {
      hitProp = prop;
      hitDist = d;
    }
  }
  if (hitProp) {
    particles.addRipple(hitProp.x, hitProp.y, '#ffffff');
    const propFloor = FLOORS[hitProp.floor];
    const standY = clamp(hitProp.y + 26, propFloor.yBack, propFloor.yFront);
    navigateTo(hitProp.floor, hitProp.x, standY, () => interactWith(hitProp), {
      announce: hitProp.floor === state.player.floor
        ? `¡Vamos hacia ${hitProp.label}!`
        : `¡Subimos al Perriascensor para ir a ${hitProp.label}!`,
    });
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
  });
}

canvas.addEventListener('pointerup', (event) => {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const wasDrag = dragState.moved;
  dragState = null;
  if (!wasDrag) handleCanvasTap(event.clientX, event.clientY);
});

canvas.addEventListener('pointercancel', () => {
  dragState = null;
});

function greetHost(room) {
  const npc = state.npcs[room.id];
  npc.happyUntil = performance.now() + 2600;
  triggerNpcExpression(npc, 'corazon', 'happy', 2600);
  const line = room.greetings[greetingIndex % room.greetings.length];
  greetingIndex += 1;
  playSound('celebracion');
  playSparkleChime();
  particles.spawnConfetti(npc.x, npc.y - 110, 20);
  particles.spawnEmojiBurst('corazon', npc.x, npc.y - 100, 6, 180);
  setMessage(line);
}

function greetCruton() {
  const crutonNpc = state.npcs.cruton;
  crutonNpc.happyUntil = performance.now() + 2600;
  triggerNpcExpression(crutonNpc, 'estrella-brillante', 'happy', 2600);
  const line = CRUTON_GREETINGS[greetingIndex % CRUTON_GREETINGS.length];
  greetingIndex += 1;
  playSpringBoing();
  playSound('logro');
  playSparkleChime();
  particles.spawnConfetti(crutonNpc.x, crutonNpc.y - 95, 24);
  particles.spawnEmojiBurst('estrella-brillante', crutonNpc.x, crutonNpc.y - 95, 7, 190);
  setMessage(line);
}

function nearestPropOnFloor() {
  let nearest = null;
  let nearestDist = Infinity;
  for (const prop of ALL_PROPS) {
    if (prop.floor !== state.player.floor) continue;
    const dist = Math.hypot(state.player.x - prop.x, (state.player.y - prop.y) * 1.4);
    if (dist < prop.hitRadius + 75 && dist < nearestDist) {
      nearest = prop;
      nearestDist = dist;
    }
  }
  return nearest;
}

function updateNearbyHint() {
  if (mode !== 'explore' || exploreView !== 'dollhouse') return;
  const prop = nearestPropOnFloor();
  state.nearestProp = prop;
  if (prop) {
    interactButton.textContent = `¡Usar ${prop.short.toLowerCase()}!`;
  } else if (Math.abs(state.player.x - ELEVATOR_X) < 145) {
    interactButton.textContent = '¡Perriascensor!';
  } else {
    interactButton.textContent = '¡Jugar aquí!';
  }
  if (prop === hintedProp) return;
  hintedProp = prop;
  if (prop) {
    const isPlural = /^(las|los)\s/i.test(prop.label);
    const labelCap = prop.label.charAt(0).toUpperCase() + prop.label.slice(1);
    setMessage(`¡Mira! ${labelCap} ${isPlural ? 'están' : 'está'} aquí cerquita.`, { speak: false });
  }
}

function interactNearby() {
  if (mode !== 'explore' || exploreView !== 'dollhouse') return;
  if (Math.abs(state.player.x - ELEVATOR_X) < 145) {
    openElevator();
    return;
  }
  const prop = nearestPropOnFloor();
  if (prop) {
    interactWith(prop);
    return;
  }
  const room = HOUSE_ROOMS.find((r) => {
    const npc = state.npcs[r.id];
    return npc.floor === state.player.floor && isHostVisible(r) && Math.hypot(state.player.x - npc.x, state.player.y - npc.y) < 190;
  });
  if (room) {
    greetHost(room);
    return;
  }
  const crutonNpc = state.npcs.cruton;
  if (crutonNpc.floor === state.player.floor && Math.hypot(state.player.x - crutonNpc.x, state.player.y - crutonNpc.y) < 175) {
    greetCruton();
    return;
  }
  setMessage('¡Toca cualquier habitación, juguete o perrito para jugar!');
}

function interactWith(prop) {
  hintedProp = prop;
  navPlan = null;
  keys.clear();
  state.propAnimations.set(prop.id, performance.now() + 900);

  let sound = 'toque';
  switch (prop.id) {
    case 'smoothie':
      sound = 'puerta';
      setMode('smoothie');
      break;
    case 'craft':
      sound = 'puerta';
      setMode('stickers');
      break;
    // Habitación de Doozie
    case 'bed':
      state.restingUntil = performance.now() + 2600;
      playSparkleChime();
      particles.spawnEmojiBurst('corazon', prop.x, prop.y - 80, 6, 160);
      setMessage('¡Qué blandito y brillante es el sofá arcoíris de Doozie! ¡Puggie da su risita feliz!');
      break;
    case 'orange-table': {
      state.ideaIndex = (state.ideaIndex + 1) % 4;
      const ideaMsgs = [
        '¡Idea guau-tástica! Doozie dibujó una casita de jengibre en su cuaderno perruno.',
        '¡Idea guau-tástica! Doozie dibujó una estrella brillante para el jardín.',
        '¡Idea guau-tástica! Doozie dibujó un corazón gigante para todos sus perritos.',
        '¡Idea guau-tástica! Doozie dibujó un cohete espacial para jugar con Pixelín.',
      ];
      sound = 'logro';
      playSparkleChime();
      particles.spawnSparkles(prop.x, prop.y - 90, 16, ['#ff729e', '#ffe05d', '#ff9836', '#ffffff']);
      particles.spawnEmojiBurst('estrella-brillante', prop.x, prop.y - 95, 5, 170);
      setMessage(ideaMsgs[state.ideaIndex]);
      break;
    }
    case 'doctor-kit':
      state.doctorMode = !state.doctorMode;
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnConfetti(prop.x, prop.y - 95, 18);
      if (state.doctorMode) {
        particles.spawnEmojiBurst('corazon', prop.x, prop.y - 90, 6, 180);
        setMessage('¡Doctora Doozie al cuidado! ¡El estetoscopio escucha latidos muy alegres!');
      } else {
        particles.spawnEmojiBurst('estrella-brillante', prop.x, prop.y - 90, 6, 180);
        setMessage('¡Misión im-perruna-ble! ¡Agentes Doozie y Puggie listos con el hueso de rescate!');
      }
      break;
    case 'wardrobe':
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnConfetti(prop.x, prop.y - 105, 22);
      particles.spawnEmojiBurst('vestido', prop.x, prop.y - 90, 4, 170);
      particles.spawnEmojiBurst('corazon', prop.x, prop.y - 100, 4, 170);
      setMessage('¡Tarán! ¡Disfraces mágicos y una rebanada sorpresa de pizza en el bolsito de Puggie!');
      break;
    // Zona de los dulces sueños
    case 'dream-bed':
      state.restingUntil = performance.now() + 2800;
      playSparkleChime();
      particles.spawnEmojiBurst('estrella-brillante', prop.x, prop.y - 90, 6, 170);
      particles.spawnEmojiBurst('nube', prop.x, prop.y - 85, 5, 150);
      setMessage('¡Esponjoso, esponjoso y a volar en la cama nube de Ensueño!');
      break;
    case 'moon-lamp':
      sound = 'logro';
      playSparkleChime();
      particles.spawnSparkles(prop.x, prop.y - 105, 18, ['#fff49c', '#d5b8ff', '#a8e6ff', '#ffffff']);
      particles.spawnEmojiBurst('luna', prop.x, prop.y - 105, 4, 150);
      setMessage('¡La luz de nube y luna llena la habitación de estrellitas tranquilas!');
      break;
    case 'popcorn-bowl':
      sound = 'pop';
      playPopcornPop();
      particles.spawnSparkles(prop.x, prop.y - 95, 16, ['#fffbe0', '#ffe36e', '#ff98be', '#ffffff']);
      particles.spawnEmojiBurst('estrella', prop.x, prop.y - 90, 6, 170);
      setMessage('¡Pop, pop, pop! ¡Saltaron palomitas estelares mágicas como las del cuerno de Ensueño!');
      break;
    case 'storybook': {
      state.storyIndex = (state.storyIndex + 1) % 3;
      const stories = [
        '¡Había una vez una cama nube que volaba sobre estrellas brillantes y dulces sueños!',
        '¡Había una vez cinco Perritos Hámster que se acurrucaron en la cobijita de Ensueño!',
        '¡Había una vez una casita de perritos donde todos jugaban y reían juntos!',
      ];
      sound = 'logro';
      playSparkleChime();
      particles.spawnEmojiBurst('estrella', prop.x, prop.y - 95, 6, 170);
      particles.spawnEmojiBurst('libros', prop.x, prop.y - 85, 3, 140);
      setMessage(stories[state.storyIndex]);
      break;
    }
    // Zona de manualidades
    case 'skateboard':
      state.skateAnimUntil = performance.now() + 2200;
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnEmojiBurst('arcoiris', prop.x, prop.y - 95, 5, 180);
      particles.spawnConfetti(prop.x, prop.y - 85, 22);
      setMessage('¡Yuju! ¡La patineta de cartón de Perricaja pintó rayas de arcoíris con sus ruedas de botón!');
      break;
    case 'lantern-stool':
      sound = 'pop';
      playSparkleChime();
      particles.spawnEmojiBurst('mono', prop.x, prop.y - 85, 6, 180);
      particles.spawnSparkles(prop.x, prop.y - 95, 16, ['#ffe05d', '#ff72a6', '#72e3f5']);
      setMessage('¡Qué bonito! ¡Encendiste los farolitos brillantes sobre el botón gigante de Perricaja!');
      break;
    case 'pompom-stand': {
      state.shirtDesign = (state.shirtDesign + 1) % 4;
      const designs = [
        '¡Camiseta nueva con pompones y cintas onduladas para el desfile!',
        '¡Camiseta arcoíris súper colorida diseñada con Perricaja!',
        '¡Camiseta musical con notas brillantes como la de Musican!',
        '¡Camiseta llena de estrellitas mágicas! ¡Sé tú mismo!',
      ];
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnConfetti(prop.x, prop.y - 95, 20);
      particles.spawnSparkles(prop.x, prop.y - 85, 16);
      setMessage(designs[state.shirtDesign]);
      break;
    }
    // Zona de burbujas
    case 'bubble-tub':
      state.bubbleCount = (state.bubbleCount + 1) % 6;
      sound = state.bubbleCount === 0 ? 'logro' : 'pop';
      particles.spawnInteractiveBubbles(prop.x, prop.y - 80, 8);
      setMessage('¡Plop, plop! ¡Toca las burbujas flotantes de Brillo de mar para explotarlas!');
      break;
    case 'jellyfish-dryer':
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnInteractiveBubbles(prop.x, prop.y - 95, 5);
      particles.spawnSparkles(prop.x, prop.y - 105, 18, ['#9ff2ff', '#ff98d4', '#fff29c', '#ffffff']);
      setMessage('¡Fabuloso! ¡El secador medusa y la varita de perla te dieron un brillo mágico marino!');
      break;
    case 'fashion-runway':
      sound = 'logro';
      playSparkleChime();
      particles.spawnConfetti(prop.x, prop.y - 100, 26);
      particles.spawnEmojiBurst('vestido', prop.x, prop.y - 95, 5, 180);
      particles.spawnEmojiBurst('brillos', prop.x, prop.y - 105, 5, 180);
      setMessage('¡Aplausos en la pasarela! ¡Comienza el desfile de moda de Brillo de mar!');
      break;
    case 'shell-mirror':
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnSparkles(prop.x, prop.y - 105, 18, ['#9ff2ff', '#ff9cd1', '#ffe878', '#ffffff']);
      particles.spawnEmojiBurst('concha', prop.x, prop.y - 95, 4, 150);
      setMessage('¡Qué estilo marino! ¡El tocador de concha dice que te ves súper brillante!');
      break;
    // Jardín de los cachorros
    case 'garden':
      state.gardenBlooms = (state.gardenBlooms + 1) % 7;
      sound = state.gardenBlooms === 0 ? 'logro' : 'pop';
      playMusicalNote(state.gardenBlooms);
      particles.spawnEmojiBurst('flor', prop.x, prop.y - 85, 7, 190);
      particles.spawnEmojiBurst('mariposa', prop.x, prop.y - 110, 4, 210);
      setMessage(state.gardenBlooms === 0 ? '¡El jardín está repleto de flores cantoras sonrientes!' : '¡La, la, la! ¡Brotó una flor cantora en el jardín de Hada Canina!');
      break;
    case 'wish-lantern':
      state.glowCruiseUntil = performance.now() + 9000;
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnSparkles(prop.x, prop.y - 100, 24, ['#ffe46b', '#ff85b3', '#76f0ff', '#c99eff', '#ffffff']);
      particles.spawnEmojiBurst('estrella-brillante', prop.x, prop.y - 105, 6, 200);
      setMessage('¡Pide un deseo! ¡Se encendieron los farolitos y luciérnagas del Crucero brillante!');
      break;
    case 'fairy-tree':
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnEmojiBurst('mariposa', prop.x, prop.y - 100, 7, 220);
      particles.spawnSparkles(prop.x, prop.y - 95, 16);
      setMessage('¡Toc, toc! ¡El columpio de flor se mece y salen mariposas de la casita de Hada Canina!');
      break;
    case 'watering-can':
      state.gardenBlooms = Math.min(state.gardenBlooms + 1, 6);
      sound = 'pop';
      playSparkleChime();
      particles.spawnWaterDrops(prop.x - 55, prop.y - 60, 18);
      particles.spawnEmojiBurst('flor', 465, 2850, 6, 190);
      setMessage('¡Chis, chas! ¡Regaste las flores mágicas y brilló la botellita mensajera del jardín!');
      break;
    // Zona de baile
    case 'radio':
      sound = 'celebracion';
      state.danceUntil = performance.now() + 4200;
      playMusicalNote(noteIndex++);
      particles.spawnEmojiBurst('notas', prop.x, prop.y - 95, 8, 200);
      particles.spawnConfetti(2070, 2650, 20);
      setMessage('¡Suenan los discos en la cabina DJ de Musican! ¡A bailar todas las patitas!');
      break;
    case 'dance-pad':
      sound = 'pop';
      state.danceUntil = performance.now() + 3400;
      playMusicalNote(noteIndex++);
      setTimeout(() => playMusicalNote(noteIndex++), 120);
      particles.spawnSparkles(prop.x, prop.y - 50, 18);
      particles.spawnEmojiBurst('estrella-brillante', prop.x, prop.y - 80, 5, 170);
      setMessage('¡Guau, qué pasos de baile en la pista luminosa!');
      break;
    case 'drum-sofa':
      sound = 'pop';
      state.danceUntil = performance.now() + 3000;
      playDrumBeat();
      particles.spawnEmojiBurst('notas', prop.x, prop.y - 95, 7, 190);
      particles.spawnSparkles(prop.x, prop.y - 80, 16);
      setMessage('¡Bum, bum, tap! ¡Tocaste la mesita tambor de Musican con mucho ritmo!');
      break;
    case 'xylophone':
      sound = 'celebracion';
      state.hamsterPopUntil = performance.now() + 3600;
      state.danceUntil = performance.now() + 3200;
      playMusicalNote(noteIndex++);
      setTimeout(() => playMusicalNote(noteIndex++), 120);
      setTimeout(() => playHamsterSqueak(), 240);
      particles.spawnEmojiBurst('notas', prop.x, prop.y - 125, 6, 180);
      particles.spawnSparkles(prop.x, prop.y - 135, 18);
      setMessage('¡Tin, ton, tan! ¡Los cinco Perritos Hámster saltan felices en los tubos del piano!');
      break;
    // Zona deliciosa
    case 'puppy-fridge':
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnEmojiBurst('corazon', prop.x, prop.y - 100, 6, 170);
      particles.spawnEmojiBurst('estrella', prop.x, prop.y - 95, 5, 160);
      setMessage('¡Mmm! ¡La casita de jengibre y la nevera perrito de Cremita están listas para cocinar!');
      break;
    case 'woofle-bar': {
      state.woofleStyle = (state.woofleStyle + 1) % 3;
      const woofles = [
        '¡Qué rico! ¡Cremita preparó un gofre perruno con crema y fresa!',
        '¡Yum! ¡Un gofre perruno loco con sandía fresca y chispitas!',
        '¡Delicioso! ¡Un gofre perruno con glaseado rosa y malvaviscos!',
      ];
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnEmojiBurst('fresa', prop.x, prop.y - 95, 5, 170);
      particles.spawnSparkles(prop.x, prop.y - 95, 14);
      setMessage(woofles[state.woofleStyle]);
      break;
    }
    case 'glow-pops':
      sound = 'pop';
      playSparkleChime();
      particles.spawnEmojiBurst('helado', prop.x, prop.y - 100, 5, 170);
      particles.spawnEmojiBurst('paleta', prop.x, prop.y - 95, 4, 160);
      setMessage('¡A revolver con la cuchara perruna! ¡Salieron paletas de algodón brillante y malteadas!');
      break;
    // Zona de juegos
    case 'controller':
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnEmojiBurst('cohete', prop.x, prop.y - 90, 6, 220);
      particles.spawnSparkles(prop.x, prop.y - 85, 16);
      setMessage('¡Bip, bop, modo turbo! ¡Tocaste el mando de hueso dorado de Pixelín!');
      break;
    case 'arcade-cab': {
      state.gameWorld = (state.gameWorld + 1) % 4;
      const worlds = [
        '¡Viaje al espacio estrellado en la pantalla de Pixelín!',
        '¡Aventura en la nieve ártica brillante con Pixelín!',
        '¡Exploración en la selva mágica llena de flores!',
        '¡Bienvenida al Mundo DinoPerrito! ¡A jugar!',
      ];
      sound = 'pop';
      playMusicalNote(2);
      setTimeout(() => playMusicalNote(4), 110);
      setTimeout(() => playMusicalNote(5), 220);
      particles.spawnEmojiBurst('huellita', prop.x, prop.y - 105, 6, 180);
      particles.spawnSparkles(prop.x, prop.y - 95, 16);
      setMessage(worlds[state.gameWorld]);
      break;
    }
    case 'dino-garage': {
      state.dinoVehicle = (state.dinoVehicle + 1) % 3;
      const vehicles = [
        '¡Run, run! ¡Salió el auto dinosaurio morado de carreras de Pixelín!',
        '¡Pip, pip! ¡La excavadora brontosaurio amarilla lista para ayudar!',
        '¡Splash! ¡El barquito dinosaurio azul navega a toda velocidad!',
      ];
      sound = 'celebracion';
      playDinoHonk();
      particles.spawnConfetti(prop.x, prop.y - 95, 18);
      particles.spawnEmojiBurst('huellita', prop.x, prop.y - 95, 5, 190);
      setMessage(vehicles[state.dinoVehicle]);
      break;
    }
    case 'game-screen':
      sound = 'logro';
      particles.spawnConfetti(prop.x, prop.y - 105, 28);
      particles.spawnEmojiBurst('estrella-brillante', prop.x, prop.y - 95, 7, 200);
      setMessage('¡Hurra, campeona! ¡Ganaste el trofeo arcoíris de huellita de Pixelín!');
      break;
    default:
      setMessage(`¡Es muy divertido explorar ${prop.label}!`);
  }
  playSound(sound);
}

// Smooth natural 2.5D kinematic walking (real X+Y depth movement, acceleration, deceleration, smooth turn & stride!)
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

  if (Math.abs(actor.vx) > 22) {
    actor.facing = actor.vx > 0 ? 1 : -1;
  }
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

function updateDollhouse(delta) {
  if (mode !== 'explore' || exploreView !== 'dollhouse' || !elevatorOverlay.hidden) return;
  if (upDownCooldown > 0) upDownCooldown -= delta;

  const horizontal = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
  const vertical = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
  const floorDef = FLOORS[state.player.floor];
  let desiredVx = 0;
  let desiredVy = 0;

  // Smart Up/Down: inside the central Perriascensor shaft, Up/Down rides between floors;
  // inside rooms, Up/Down smoothly walks deeper toward the back wall or forward toward the front!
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
        desiredVx = 0;
        desiredVy = 0;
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
    moved = stepActorWalk2D(state.player, desiredVx, desiredVy, delta, FLOORS[state.player.floor], 360);
  }
  state.isWalking = moved;

  // Keep parked elevator smoothly aligned when player walks past the shaft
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

  // Gentle footstep puffs when walking
  if (state.player.speedRatio > 0.35) {
    dustTimer += delta;
    if (dustTimer > 0.28) {
      dustTimer = 0;
      particles.spawnDust(state.player.x, state.player.y);
    }
  }

  // Puggie companion walks naturally alongside Doozie in 2.5D (X and Y depth)!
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

  // Update autonomous roaming, room interactions, and expressions for all 8 hosts + Crutón + official critters!
  updateNpcs(delta, state, particles);
  updateCritters(delta, performance.now(), state.critters);

  // Smooth camera zoom + tracking (respects manual touch/mouse drag-pan!)
  const targetZoom = ZOOM_LEVELS[state.zoomMode].zoom;
  const smooth = 1 - Math.exp(-delta * 6.0);
  state.camera.zoom += (targetZoom - state.camera.zoom) * smooth;

  if (!state.camera.manualPan) {
    const targetX = state.zoomMode === 'full' ? WORLD_WIDTH / 2 : state.player.x;
    const targetY = state.zoomMode === 'full' ? WORLD_HEIGHT / 2 : state.player.y - 210;
    state.camera.x += (targetX - state.camera.x) * smooth;
    state.camera.y += (targetY - state.camera.y) * smooth;
  }
  clampCamera();

  particles.update(delta);
  updateLiveRoomHeader();
  updateNearbyHint();
}

// ===== EXISTING MINIGAMES (SMOOTHIE & STICKERS) =====
let smoothieIngredients = [];
let selectedSticker = { image: 'estrella', name: 'estrella' };

const ingredientList = document.querySelector('#ingredient-list');
const blender = document.querySelector('#blender');

function cheer(element, className, duration) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
  setTimeout(() => element.classList.remove(className), duration);
}

function clearSmoothie(showMessage = true) {
  smoothieIngredients = [];
  document.querySelector('#cup-fill').style.height = '7%';
  document.querySelector('#cup-fill').style.background = '#fff1c4';
  ingredientList.textContent = '¡Tu vaso está listo para algo rico!';
  document.querySelector('#smoothie-result').hidden = true;
  if (showMessage) setMessage('¡Vaso limpio y listo! Elige algunas frutas.');
}

document.querySelectorAll('[data-ingredient]').forEach((button) => {
  button.addEventListener('click', () => {
    if (smoothieIngredients.length >= 5) {
      setMessage('¡Cuántos colores! Ahora toca «¡A mezclar!».');
      return;
    }
    const name = button.querySelector('b').textContent;
    smoothieIngredients.push({ image: button.dataset.ingredient, color: button.dataset.color, name });
    const colors = smoothieIngredients.map((item, index) => `${item.color} ${(index / smoothieIngredients.length) * 100}%`).join(', ');
    const fill = document.querySelector('#cup-fill');
    fill.style.height = `${Math.min(20 + smoothieIngredients.length * 14, 88)}%`;
    fill.style.background = `linear-gradient(to top, ${colors})`;
    ingredientList.replaceChildren(...smoothieIngredients.map((item) => {
      const image = document.createElement('img');
      image.src = asset(`objetos/${item.image}.png`);
      image.alt = item.name;
      return image;
    }));
    document.querySelector('#smoothie-result').hidden = true;
    cheer(button, 'bounce', 400);
    setMessage(`¡Añadimos ${name.toLowerCase()}! ¿Qué más ponemos?`);
  });
});

document.querySelector('#blend-button').addEventListener('click', () => {
  if (smoothieIngredients.length === 0) {
    setMessage('¡Elige una fruta para empezar el batido de Cremita!');
    return;
  }
  cheer(blender, 'blending', 900);
  setTimeout(() => {
    playSound('celebracion');
    cheer(document.querySelector('#smoothie-screen .minigame-host'), 'bounce', 700);
    const result = document.querySelector('#smoothie-result');
    result.textContent = '¡Mezcla, mezcla, hurra! ¡A Cremita le encanta tu batido de colores!';
    result.hidden = false;
    setMessage('¡Mezcla, mezcla, hurra! ¡Tu batido está listo!');
  }, 900);
});

document.querySelector('#clear-smoothie').addEventListener('click', () => clearSmoothie());
document.querySelector('#serve-smoothie').addEventListener('click', () => {
  exploreView = 'dollhouse';
  setMode('explore');
  goToRoom('yummy', { zoomMode: 'room' });
  setMessage('Cremita dice: «¡Qué rico! ¡Gracias por prepararlo conmigo!»');
});

const stickerBoard = document.querySelector('#sticker-board');
const placedStickers = document.querySelector('#placed-stickers');
const stickerMessage = document.querySelector('#sticker-message');
const countWords = ['', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez'];

function setStickerMessage(text) {
  stickerMessage.textContent = text;
  say(text);
}

document.querySelectorAll('[data-sticker]').forEach((button) => {
  button.addEventListener('click', () => {
    selectedSticker = { image: button.dataset.sticker, name: button.dataset.name };
    document.querySelectorAll('[data-sticker]').forEach((choice) => {
      choice.setAttribute('aria-pressed', String(choice === button));
    });
    cheer(button, 'bounce', 400);
    setStickerMessage(`¡Elegiste ${selectedSticker.name}! Toca tu dibujo para pegarla.`);
  });
});

function placeSticker(xPercent, yPercent) {
  const sticker = document.createElement('img');
  sticker.className = 'placed-sticker';
  sticker.src = asset(`objetos/${selectedSticker.image}.png`);
  sticker.alt = `Pegatina de ${selectedSticker.name}`;
  sticker.style.left = `${clamp(xPercent, 5, 95)}%`;
  sticker.style.top = `${clamp(yPercent, 7, 93)}%`;
  placedStickers.append(sticker);
  const count = placedStickers.children.length;
  if (count === 5) {
    playSound('logro');
    setStickerMessage('¡Cinco pegatinas! ¡Menuda obra maestra perruna!');
  } else {
    playSound('pegatina');
    if (count < countWords.length) setStickerMessage(`¡${countWords[count]} ${count === 1 ? 'pegatina' : 'pegatinas'}!`);
  }
}

stickerBoard.addEventListener('click', (event) => {
  const rect = stickerBoard.getBoundingClientRect();
  placeSticker(((event.clientX - rect.left) / rect.width) * 100, ((event.clientY - rect.top) / rect.height) * 100);
});

stickerBoard.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.code === 'Space') {
    event.preventDefault();
    placeSticker(50, 50);
  }
});

document.querySelector('#clear-stickers').addEventListener('click', () => {
  placedStickers.replaceChildren();
  setStickerMessage('¡Dibujo nuevo, listo para decorar!');
});

function render(time) {
  const delta = Math.min((time - previousFrame) / 1000 || 0, 0.05);
  previousFrame = time;
  if (mode === 'explore' && exploreView === 'dollhouse') {
    updateDollhouse(delta);
    renderDollhouseWorld(ctx, VIEW_WIDTH, VIEW_HEIGHT, time, state, particles);
  }
  requestAnimationFrame(render);
}

requestAnimationFrame(render);
