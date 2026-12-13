import {
  asset,
  getLastSpoken,
  initVoice,
  playElevatorDing,
  playMusicalNote,
  playSound,
  playSparkleChime,
  say,
} from './js/audio.js';
import { ParticleSystem } from './js/particles.js';
import { renderRoomScene, HEIGHT, WIDTH } from './js/roomRenderer.js';
import { CRUTON_GREETINGS, ROOM_DATA } from './js/rooms.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const gameMessage = document.querySelector('#game-message');
const homeButton = document.querySelector('#home-button');
const menuScreen = document.querySelector('#menu-screen');
const exploreScreen = document.querySelector('#explore-screen');
const houseMapScreen = document.querySelector('#house-map-screen');
const roomScreen = document.querySelector('#room-screen');
const smoothieScreen = document.querySelector('#smoothie-screen');
const stickersScreen = document.querySelector('#stickers-screen');
const interactButton = document.querySelector('#interact-button');
const repeatButton = document.querySelector('#repeat-button');
const roomTitle = document.querySelector('#room-title');
const roomFloor = document.querySelector('#room-floor');
const roomDescription = document.querySelector('#room-description');
const roomHostThumb = document.querySelector('#room-host-thumb');
const elevatorOverlay = document.querySelector('#elevator-overlay');
const elevatorRoomGrid = document.querySelector('#elevator-room-grid');
const companionCycleBtn = document.querySelector('#companion-cycle-button');
const companionCycleImg = document.querySelector('#companion-cycle-img');
const companionCycleLabel = document.querySelector('#companion-cycle-label');

// HiDPI crisp canvas setup (logical 960x540)
function setupCanvasResolution() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(WIDTH * dpr);
  canvas.height = Math.round(HEIGHT * dpr);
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
  puggie: { label: 'Puggie', img: 'personajes/puggie.png', speak: '¡Vamos a explorar con Puggie!' },
  doozie: { label: 'Doozie', img: 'personajes/doozie.png', speak: '¡Vamos a explorar con Doozie!' },
  both: { label: '¡Juntos!', img: 'personajes/doozie-despedida.png', speak: '¡Doozie y Puggie exploran juntos!' },
};

let mode = 'menu';
let exploreView = 'map';
let currentRoom = ROOM_DATA[1];
let walkTarget = null;
let targetProp = null;
let targetActor = null; // 'host' | 'cruton' | null
let hintedProp = null;
let previousFrame = 0;
let dustTimer = 0;
let noteIndex = 0;
let greetingIndex = 0;

const state = {
  companion: 'both',
  player: { x: 475, y: 476, speed: 245, facing: 1 },
  buddy: { x: 412, y: 484, facing: 1 },
  isWalking: false,
  buddyWalking: false,
  nearestProp: null,
  gardenBlooms: 0,
  bubbleCount: 0,
  danceUntil: 0,
  restingUntil: 0,
  hostHappyUntil: 0,
  crutonHappyUntil: 0,
  crutonRoomId: 'doozie-bedroom',
  crutonPos: { x: 132, y: 406 },
  propAnimations: new Map(),
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const activeProps = () => currentRoom?.props ?? [];

function pickNewCrutonRoom(avoidId = '') {
  const candidates = ROOM_DATA.filter((r) => r.id !== avoidId);
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  state.crutonRoomId = chosen.id;
}
pickNewCrutonRoom();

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
  particles.spawnSparkles(state.player.x, state.player.y - 50, 12);
});

updateCompanionUI(false);

// Build quick Perriascensor visual room picker
function buildElevatorGrid() {
  elevatorRoomGrid.replaceChildren(
    ...ROOM_DATA.map((room) => {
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
        enterRoom(room.id);
      });
      return btn;
    }),
  );
}
buildElevatorGrid();

function openElevator() {
  elevatorRoomGrid.querySelectorAll('[data-jump-room]').forEach((btn) => {
    btn.setAttribute('aria-current', btn.dataset.jumpRoom === currentRoom.id ? 'true' : 'false');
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

// Fit map cleanly in landscape tablets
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

function enterRoom(roomId) {
  const room = ROOM_DATA.find((item) => item.id === roomId);
  if (!room) return;
  currentRoom = room;
  roomTitle.textContent = room.name;
  roomFloor.textContent = room.floor;
  roomDescription.textContent = room.description;
  roomHostThumb.src = asset(`personajes/${room.character}.png`);

  mode = 'explore';
  exploreView = 'room';
  document.body.dataset.screen = mode;
  menuScreen.hidden = true;
  exploreScreen.hidden = false;
  smoothieScreen.hidden = true;
  stickersScreen.hidden = true;
  homeButton.hidden = false;
  closeElevator();

  setExploreView('room');
}

function setExploreView(view) {
  exploreView = view;
  houseMapScreen.hidden = mode !== 'explore' || exploreView !== 'map';
  roomScreen.hidden = mode !== 'explore' || exploreView !== 'room';
  closeElevator();
  window.scrollTo(0, 0);
  fitMap();
  keys.clear();
  walkTarget = null;
  targetProp = null;
  targetActor = null;
  particles.clear();

  if (view === 'map') {
    setMessage('¡Toca cualquier habitación de la casita para entrar!');
  } else if (view === 'room') {
    state.player.x = 480;
    state.player.y = 486;
    state.player.facing = 1;
    state.buddy.x = 415;
    state.buddy.y = 492;
    state.buddy.facing = 1;
    hintedProp = null;
    state.nearestProp = null;
    particles.spawnSparkles(480, 440, 14);
    if (currentRoom.id === 'bubble') {
      particles.spawnInteractiveBubbles(320, 360, 6);
    }
    const companionLabel = state.companion === 'doozie'
      ? 'Doozie está'
      : state.companion === 'both'
        ? 'Doozie y Puggie están'
        : 'Puggie está';
    const extra = state.crutonRoomId === currentRoom.id ? ' ¡Mira, Crutón también está aquí!' : '';
    const prompt = isHostVisible()
      ? `¡Toca los juguetes o a ${currentRoom.characterName}!`
      : '¡Toca los juguetes y muebles para jugar!';
    setMessage(`${companionLabel} en ${currentRoom.name}.${extra} ${prompt}`);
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
  keys.clear();
  walkTarget = null;
  targetProp = null;
  targetActor = null;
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
    if (button.dataset.mode === 'explore') exploreView = 'map';
    setMode(button.dataset.mode);
  });
});

document.querySelectorAll('[data-room]').forEach((button) => {
  button.addEventListener('click', () => enterRoom(button.dataset.room));
});

document.querySelector('#map-elevator-button').addEventListener('click', () => {
  playElevatorDing();
  const pick = ROOM_DATA[Math.floor(Math.random() * ROOM_DATA.length)];
  enterRoom(pick.id);
});

document.querySelector('#cruton-surprise-button').addEventListener('click', () => {
  pickNewCrutonRoom();
  enterRoom(state.crutonRoomId);
  state.crutonHappyUntil = performance.now() + 2600;
  particles.spawnConfetti(state.crutonPos.x, state.crutonPos.y - 60, 22);
  setMessage(`¡Crutón te invitó a visitar ${currentRoom.name}! ¡Tócalo para saludarlo!`);
});

homeButton.addEventListener('click', () => setMode('menu'));
document.querySelector('#map-button').addEventListener('click', () => setExploreView('map'));
document.querySelectorAll('[data-back="explore"]').forEach((button) => {
  button.addEventListener('click', () => {
    exploreView = 'room';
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
  if (mode === 'explore' && exploreView === 'room') {
    setExploreView('map');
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
  if (mode !== 'explore' || exploreView !== 'room' || !elevatorOverlay.hidden) return;
  const direction = keyToDirection(event.key);
  if (direction) {
    event.preventDefault();
    walkTarget = null;
    targetProp = null;
    targetActor = null;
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
    walkTarget = null;
    targetProp = null;
    targetActor = null;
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

function isHostVisible() {
  return !(currentRoom.character === 'doozie' && (state.companion === 'doozie' || state.companion === 'both'));
}

function hitHost(x, y) {
  if (!isHostVisible()) return false;
  const hx = currentRoom.characterPos.x;
  const hy = currentRoom.characterPos.y;
  return x >= hx - 66 && x <= hx + 66 && y >= hy - 148 && y <= hy + 16;
}

function hitCruton(x, y) {
  if (state.crutonRoomId !== currentRoom.id) return false;
  const cx = state.crutonPos.x;
  const cy = state.crutonPos.y;
  return x >= cx - 58 && x <= cx + 58 && y >= cy - 114 && y <= cy + 16;
}

canvas.addEventListener('click', (event) => {
  if (mode !== 'explore' || exploreView !== 'room' || !elevatorOverlay.hidden) return;
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * WIDTH;
  const y = ((event.clientY - rect.top) / rect.height) * HEIGHT;

  // 1. Pop any interactive floating bubble directly!
  const popped = particles.popBubbleAt(x, y);
  if (popped) {
    playSound('pop');
    playMusicalNote(noteIndex++);
    setMessage('¡Plop! ¡Explotaste una burbuja brillante!');
    return;
  }

  keys.clear();
  walkTarget = null;
  targetProp = null;
  targetActor = null;

  // 2. Check Crutón tap
  if (hitCruton(x, y)) {
    particles.addRipple(state.crutonPos.x, state.crutonPos.y, '#ffe46b');
    if (Math.hypot(state.player.x - state.crutonPos.x, state.player.y - state.crutonPos.y) < 135) {
      greetCruton();
    } else {
      targetActor = 'cruton';
      setMessage('¡Vamos a saludar a Crutón!');
    }
    return;
  }

  // 3. Check Host Character tap
  if (hitHost(x, y)) {
    particles.addRipple(currentRoom.characterPos.x, currentRoom.characterPos.y, '#ff9ec2');
    if (Math.hypot(state.player.x - currentRoom.characterPos.x, state.player.y - currentRoom.characterPos.y) < 135) {
      greetHost();
    } else {
      targetActor = 'host';
      setMessage(`¡Vamos a saludar a ${currentRoom.characterName}!`);
    }
    return;
  }

  // 4. Check Prop tap (including its floating icon badge area!)
  const prop = activeProps().find(({ bounds: [left, top, right, bottom] }) => (
    x >= left && x <= right && y >= top - 45 && y <= bottom
  ));
  if (prop) {
    particles.addRipple(prop.x, prop.y, '#ffffff');
    requestProp(prop);
    return;
  }

  // 5. Walk freely on the floor
  const targetX = clamp(x, 46, WIDTH - 46);
  const targetY = clamp(y, 372, HEIGHT - 28);
  particles.addRipple(targetX, targetY, 'rgba(255,255,255,0.9)');
  walkTarget = { x: targetX, y: targetY };
  playSound('toque');
});

function greetHost() {
  state.hostHappyUntil = performance.now() + 2400;
  const lines = currentRoom.characterGreetings;
  const line = lines[greetingIndex % lines.length];
  greetingIndex += 1;
  playSound('celebracion');
  playSparkleChime();
  particles.spawnConfetti(currentRoom.characterPos.x, currentRoom.characterPos.y - 80, 18);
  particles.spawnEmojiBurst('corazon', currentRoom.characterPos.x, currentRoom.characterPos.y - 75, 5, 110);
  setMessage(line);
}

function greetCruton() {
  state.crutonHappyUntil = performance.now() + 2600;
  const line = CRUTON_GREETINGS[greetingIndex % CRUTON_GREETINGS.length];
  greetingIndex += 1;
  playSound('logro');
  playSparkleChime();
  particles.spawnConfetti(state.crutonPos.x, state.crutonPos.y - 60, 22);
  particles.spawnEmojiBurst('estrella-brillante', state.crutonPos.x, state.crutonPos.y - 60, 6, 120);
  setMessage(line);
}

function nearestProp() {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const prop of activeProps()) {
    const distance = Math.hypot(state.player.x - prop.x, state.player.y - prop.y);
    if (distance < prop.radius && distance < nearestDistance) {
      nearest = prop;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function updateNearbyHint() {
  if (mode !== 'explore' || exploreView !== 'room') return;
  const prop = nearestProp();
  state.nearestProp = prop;
  interactButton.textContent = prop ? `¡Usar ${prop.short.toLowerCase()}!` : '¡Jugar aquí!';
  if (prop === hintedProp) return;
  hintedProp = prop;
  if (prop) setMessage(`¡Mira! ${prop.label} está aquí cerquita.`, { speak: false });
}

function interactNearby() {
  if (mode !== 'explore' || exploreView !== 'room') return;
  if (isHostVisible() && Math.hypot(state.player.x - currentRoom.characterPos.x, state.player.y - currentRoom.characterPos.y) < 120) {
    greetHost();
    return;
  }
  const prop = nearestProp();
  if (!prop) {
    setMessage('¡Toca un juguete, un mueble o a tu amigo perrito!');
    return;
  }
  interactWith(prop);
}

function requestProp(prop) {
  if (Math.hypot(state.player.x - prop.x, state.player.y - prop.y) < prop.radius) {
    interactWith(prop);
    return;
  }
  targetProp = prop;
  setMessage(`¡Vamos hacia ${prop.label}!`, { speak: false });
}

function interactWith(prop) {
  hintedProp = prop;
  walkTarget = null;
  targetProp = null;
  targetActor = null;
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
    case 'pompom-stand':
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnConfetti(prop.x, prop.y - 80, 18);
      particles.spawnSparkles(prop.x, prop.y - 70, 14);
      setMessage('¡Guau! ¡El maniquí de pompones brilla de muchos colores!');
      break;
    case 'fruit-shelf':
      sound = 'pop';
      playSparkleChime();
      particles.spawnEmojiBurst('fresa', prop.x - 20, prop.y - 80, 4, 100);
      particles.spawnEmojiBurst('helado', prop.x + 20, prop.y - 80, 4, 100);
      setMessage('¡Mmm! ¡Frutas frescas y helados deliciosos de Cremita!');
      break;
    case 'radio':
      sound = 'celebracion';
      state.danceUntil = performance.now() + 3400;
      playMusicalNote(noteIndex++);
      particles.spawnEmojiBurst('notas', prop.x, prop.y - 85, 7, 130);
      particles.spawnConfetti(480, 260, 16);
      setMessage('¡Suena la música de Musican! ¡A bailar todas las patitas!');
      break;
    case 'xylophone':
      sound = 'pop';
      state.danceUntil = performance.now() + 2600;
      playMusicalNote(noteIndex++);
      setTimeout(() => playMusicalNote(noteIndex++), 140);
      setTimeout(() => playMusicalNote(noteIndex++), 280);
      particles.spawnEmojiBurst('notas', prop.x, prop.y - 75, 6, 120);
      particles.spawnSparkles(prop.x, prop.y - 60, 12);
      setMessage('¡Tin, ton, tan! ¡Qué canción tan alegre tocaste en el piano arcoíris!');
      break;
    case 'garden':
      state.gardenBlooms = (state.gardenBlooms + 1) % 7;
      sound = state.gardenBlooms === 0 ? 'logro' : 'pop';
      playMusicalNote(state.gardenBlooms);
      particles.spawnEmojiBurst('flor', prop.x, prop.y - 70, 6, 120);
      particles.spawnEmojiBurst('mariposa', prop.x, prop.y - 90, 3, 140);
      setMessage(state.gardenBlooms === 0 ? '¡El jardín está repleto de flores cantoras!' : '¡Brotó una flor nueva y vinieron las mariposas!');
      break;
    case 'watering-can':
      state.gardenBlooms = Math.min(state.gardenBlooms + 1, 6);
      sound = 'pop';
      playSparkleChime();
      particles.spawnWaterDrops(prop.x - 40, prop.y - 46, 16);
      particles.spawnEmojiBurst('flor', 265, 380, 5, 110);
      setMessage('¡Chis, chas! ¡Regaste las flores mágicas con Hada Canina!');
      break;
    case 'bubble-tub':
      state.bubbleCount = (state.bubbleCount + 1) % 6;
      sound = state.bubbleCount === 0 ? 'logro' : 'pop';
      particles.spawnInteractiveBubbles(prop.x, prop.y - 65, 7);
      setMessage('¡Plop, plop! ¡Toca las burbujas flotantes para explotarlas!');
      break;
    case 'shell-mirror':
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnSparkles(prop.x, prop.y - 75, 16, ['#9ff2ff', '#ff9cd1', '#ffe878', '#ffffff']);
      particles.spawnEmojiBurst('concha', prop.x, prop.y - 80, 4, 100);
      setMessage('¡Qué brillo marino! ¡El espejo de concha dice que te ves súper linda!');
      break;
    case 'bed':
    case 'dream-bed':
      state.restingUntil = performance.now() + 2800;
      playSparkleChime();
      particles.spawnEmojiBurst('estrella-brillante', prop.x, prop.y - 70, 6, 110);
      particles.spawnEmojiBurst('corazon', prop.x, prop.y - 60, 4, 90);
      setMessage(prop.id === 'dream-bed' ? '¡Yuju! ¡Volando suavemente en la cama de nubes!' : '¡Qué acogedor es el sofá brillante de Doozie!');
      break;
    case 'wardrobe':
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnConfetti(prop.x, prop.y - 85, 18);
      particles.spawnEmojiBurst('vestido', prop.x, prop.y - 75, 4, 110);
      particles.spawnEmojiBurst('mono', prop.x, prop.y - 85, 4, 110);
      setMessage('¡Tarán! ¡Un disfraz mágico lleno de brillos!');
      break;
    case 'storybook':
      sound = 'logro';
      playSparkleChime();
      particles.spawnEmojiBurst('estrella', prop.x, prop.y - 80, 6, 110);
      particles.spawnEmojiBurst('luna', prop.x, prop.y - 90, 3, 95);
      setMessage('¡Había una vez unos perritos muy felices que jugaban todo el día!');
      break;
    case 'controller':
      sound = 'celebracion';
      playSparkleChime();
      particles.spawnEmojiBurst('cohete', prop.x, prop.y - 75, 6, 150);
      particles.spawnSparkles(prop.x, prop.y - 70, 14);
      setMessage('¡Bip, bop, despegue! ¡Pixelín lanza cohetes de arcoíris!');
      break;
    case 'game-screen':
      sound = 'logro';
      particles.spawnConfetti(prop.x, prop.y - 95, 24);
      particles.spawnEmojiBurst('estrella-brillante', prop.x, prop.y - 85, 6, 130);
      setMessage('¡Hurra! ¡Ganaste el trofeo arcoíris de Pixelín!');
      break;
    case 'elevator':
      sound = 'puerta';
      openElevator();
      break;
    case 'doghouse-door':
      sound = 'puerta';
      setExploreView('map');
      break;
    default:
      setMessage(`¡Es muy divertido explorar ${prop.label}!`);
  }
  playSound(sound);
}

function moveToward(entity, targetX, targetY, speed, delta) {
  const dx = targetX - entity.x;
  const dy = targetY - entity.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 6) return true;
  const step = Math.min(distance, speed * delta);
  entity.x = clamp(entity.x + (dx / distance) * step, 42, WIDTH - 42);
  entity.y = clamp(entity.y + (dy / distance) * step, 368, HEIGHT - 28);
  if (Math.abs(dx) > 1.5) entity.facing = dx > 0 ? 1 : -1;
  return distance <= step + 1;
}

function updateExplore(delta) {
  if (mode !== 'explore' || exploreView !== 'room' || !elevatorOverlay.hidden) return;
  const horizontal = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
  const vertical = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
  let moved = false;

  if (horizontal || vertical) {
    const length = Math.hypot(horizontal, vertical);
    state.player.x = clamp(state.player.x + (horizontal / length) * state.player.speed * delta, 42, WIDTH - 42);
    state.player.y = clamp(state.player.y + (vertical / length) * state.player.speed * delta, 368, HEIGHT - 28);
    if (horizontal) state.player.facing = horizontal > 0 ? 1 : -1;
    moved = true;
  } else if (targetActor === 'host') {
    const hx = currentRoom.characterPos.x;
    const hy = currentRoom.characterPos.y + 34;
    if (Math.hypot(state.player.x - hx, state.player.y - hy) < 115) {
      targetActor = null;
      greetHost();
      return;
    }
    moveToward(state.player, hx, hy, state.player.speed, delta);
    moved = true;
  } else if (targetActor === 'cruton') {
    const cx = state.crutonPos.x + 25;
    const cy = state.crutonPos.y + 32;
    if (Math.hypot(state.player.x - cx, state.player.y - cy) < 115) {
      targetActor = null;
      greetCruton();
      return;
    }
    moveToward(state.player, cx, cy, state.player.speed, delta);
    moved = true;
  } else if (targetProp) {
    if (Math.hypot(state.player.x - targetProp.x, state.player.y - targetProp.y) < targetProp.radius - 10) {
      const prop = targetProp;
      targetProp = null;
      interactWith(prop);
      return;
    }
    moveToward(state.player, targetProp.x, targetProp.y, state.player.speed, delta);
    moved = true;
  } else if (walkTarget) {
    moved = true;
    if (moveToward(state.player, walkTarget.x, walkTarget.y, state.player.speed, delta)) {
      walkTarget = null;
    }
  }

  state.isWalking = moved;

  // Cute walking dust puffs
  if (moved) {
    dustTimer += delta;
    if (dustTimer > 0.16) {
      dustTimer = 0;
      particles.spawnDust(state.player.x, state.player.y);
    }
  }

  // Buddy (Puggie) joyfully follows Doozie when playing in "both" mode!
  if (state.companion === 'both') {
    const desiredX = clamp(state.player.x - state.player.facing * 68, 42, WIDTH - 42);
    const desiredY = clamp(state.player.y + 8, 372, HEIGHT - 26);
    const bDist = Math.hypot(desiredX - state.buddy.x, desiredY - state.buddy.y);
    state.buddyWalking = bDist > 12;
    if (state.buddyWalking) {
      moveToward(state.buddy, desiredX, desiredY, state.player.speed * 0.94, delta);
    } else {
      state.buddy.facing = state.player.facing;
    }
  }

  particles.update(delta);
  updateNearbyHint();
}

// ===== EXISTING MINIGAMES (SMOOTHIE & STICKERS — READY FOR PHASE 3 POLISH) =====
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
  exploreView = 'room';
  currentRoom = ROOM_DATA.find((r) => r.id === 'yummy');
  setMode('explore');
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

// Main animation loop
function render(time) {
  const delta = Math.min((time - previousFrame) / 1000 || 0, 0.05);
  previousFrame = time;
  if (mode === 'explore' && exploreView === 'room') {
    updateExplore(delta);
    renderRoomScene(ctx, currentRoom, time, state, particles);
  }
  requestAnimationFrame(render);
}

requestAnimationFrame(render);
