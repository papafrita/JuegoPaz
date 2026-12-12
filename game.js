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

const asset = (path) => `./assets/${path}`;

function loadImage(src) {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  return image;
}

const characterImages = Object.fromEntries(
  ['doozie', 'puggie', 'cremita', 'perricaja', 'ensueno', 'brillo-de-mar', 'musican', 'pixelin', 'hada-canina']
    .map((name) => [name, loadImage(asset(`personajes/${name}.png`))]),
);
const objectImages = new Map();

function objectImage(name) {
  if (!objectImages.has(name)) objectImages.set(name, loadImage(asset(`objetos/${name}.png`)));
  return objectImages.get(name);
}

const sounds = new Map(
  ['toque', 'pop', 'pegatina', 'mezclar', 'puerta', 'celebracion', 'logro'].map((name) => {
    const audio = new Audio(asset(`sonidos/${name}.mp3`));
    audio.preload = 'auto';
    return [name, audio];
  }),
);

function playSound(name) {
  const base = sounds.get(name);
  if (!base) return;
  const sound = base.cloneNode();
  sound.volume = name === 'toque' ? 0.45 : 0.7;
  sound.play().catch(() => {});
}

// Only on-device voices: online voices would send the game text to an outside server.
const preferredSpeechLangs = ['es-mx', 'es-us', 'es-419'];
// The Android app speaks through the tablet's own speech engine, because its WebView has no speechSynthesis.
const nativeVoice = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.registerPlugin('Voz') : null;
let spanishVoice = null;
let voiceReady = false;
let lastSpoken = '';

function setVoiceReady(ready) {
  voiceReady = ready;
  repeatButton.hidden = !ready;
}

function chooseVoice() {
  if (!('speechSynthesis' in window)) return;
  const rank = (voice) => {
    const index = preferredSpeechLangs.indexOf(voice.lang.toLowerCase().replace('_', '-'));
    return index === -1 ? preferredSpeechLangs.length : index;
  };
  spanishVoice = speechSynthesis.getVoices()
    .filter((voice) => voice.localService && voice.lang.toLowerCase().startsWith('es'))
    .sort((a, b) => rank(a) - rank(b))[0] ?? null;
  setVoiceReady(Boolean(spanishVoice));
}

function say(text) {
  lastSpoken = text;
  if (!voiceReady) return;
  if (nativeVoice) {
    nativeVoice.hablar({ texto: text });
    return;
  }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = spanishVoice;
  utterance.lang = spanishVoice.lang;
  utterance.rate = 0.92;
  utterance.pitch = 1.1;
  speechSynthesis.speak(utterance);
}

if (nativeVoice) {
  nativeVoice.addListener('lista', ({ disponible }) => setVoiceReady(disponible));
  nativeVoice.disponible().then(({ disponible }) => setVoiceReady(disponible));
} else {
  chooseVoice();
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', chooseVoice);
}
repeatButton.addEventListener('click', () => say(lastSpoken || gameMessage.textContent));

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const sound = button.dataset.sound ?? 'toque';
  if (sound !== 'none') playSound(sound);
});

const roomTitle = document.querySelector('#room-title');
const roomFloor = document.querySelector('#room-floor');
const roomDescription = document.querySelector('#room-description');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const keys = new Set();
const puggie = { x: 475, y: 478, speed: 225, facing: 1 };
const roomData = [
  {
    id: 'sweet-dream', name: 'Zona de los dulces sueños', floor: 'Último piso · Ensueño', icon: '🌙', character: 'ensueno',
    description: 'Una habitación suave y estrellada para contar cuentos, soñar y volar en una cama mágica.',
    wall: '#d9d0f2', floorColor: '#b8a4d9', accent: '#8066ae',
    props: [
      { id: 'dream-bed', label: 'la cama voladora y esponjosa de Ensueño', short: 'CAMA VOLADORA', kind: 'bed', x: 270, y: 438, radius: 115, bounds: [155, 345, 385, 510] },
      { id: 'storybook', label: 'el estante de cuentos para dormir', short: 'CUENTOS', kind: 'books', x: 690, y: 434, radius: 112, bounds: [615, 345, 785, 510] },
      { id: 'elevator', label: 'el Perriascensor', short: 'PERRIASCENSOR', kind: 'door', x: 890, y: 438, radius: 100, bounds: [825, 345, 950, 510] },
    ],
  },
  {
    id: 'doozie-bedroom', name: 'Habitación de Doozie', floor: 'Piso de arriba · Doozie', icon: '🛏️', character: 'doozie',
    description: 'La colorida habitación de Doozie tiene una cama acogedora, disfraces y muchas ideas.',
    wall: '#ffe0d8', floorColor: '#e9b5a8', accent: '#ca7181',
    props: [
      { id: 'bed', label: 'la cama acogedora de Doozie', short: 'CAMA ACOGEDORA', kind: 'bed', x: 275, y: 440, radius: 112, bounds: [160, 348, 390, 510] },
      { id: 'wardrobe', label: 'el armario de los disfraces', short: 'DISFRACES', kind: 'wardrobe', x: 680, y: 438, radius: 112, bounds: [600, 340, 775, 510] },
      { id: 'elevator', label: 'el Perriascensor', short: 'PERRIASCENSOR', kind: 'door', x: 890, y: 438, radius: 100, bounds: [825, 345, 950, 510] },
    ],
  },
  {
    id: 'craft', name: 'Zona de manualidades', floor: 'Piso de arriba · Perricaja', icon: '🎨', character: 'perricaja',
    description: 'Hay tarros de pegatinas, papeles de colores y una mesa lista para crear.',
    wall: '#cfeef0', floorColor: '#a7d1d2', accent: '#448f97',
    props: [
      { id: 'craft', label: 'la mesa de manualidades de Perricaja', short: 'MESA DE ARTE', kind: 'craft', x: 310, y: 440, radius: 115, bounds: [195, 348, 425, 510] },
      { id: 'craft-shelf', label: 'el estante de pegatinas y pompones', short: 'PEGATINAS', kind: 'shelf', x: 690, y: 440, radius: 112, bounds: [610, 345, 780, 510] },
      { id: 'elevator', label: 'el Perriascensor', short: 'PERRIASCENSOR', kind: 'door', x: 890, y: 438, radius: 100, bounds: [825, 345, 950, 510] },
    ],
  },
  {
    id: 'bubble', name: 'Zona de burbujas', floor: 'Torre de la casita · Brillo de mar', icon: '🫧', character: 'brillo-de-mar',
    description: 'Una sala de chapoteo con una bañera en forma de concha y tesoros marinos brillantes.',
    wall: '#bfeaf2', floorColor: '#84cbd5', accent: '#348e9c',
    props: [
      { id: 'bubble-tub', label: 'la bañera de burbujas de Brillo de mar', short: 'BAÑERA', kind: 'tub', x: 300, y: 440, radius: 116, bounds: [180, 345, 425, 510] },
      { id: 'shell-mirror', label: 'el espejo con forma de concha', short: 'ESPEJO CONCHA', kind: 'mirror', x: 690, y: 440, radius: 112, bounds: [605, 345, 785, 510] },
      { id: 'elevator', label: 'el Perriascensor', short: 'PERRIASCENSOR', kind: 'door', x: 890, y: 438, radius: 100, bounds: [825, 345, 950, 510] },
    ],
  },
  {
    id: 'yummy', name: 'Zona deliciosa', floor: 'Piso de abajo · Cremita', icon: '🍓', character: 'cremita',
    description: 'La cocina de Cremita está llena de frutas coloridas y cosas ricas para preparar.',
    wall: '#ffe6cb', floorColor: '#edc59d', accent: '#bc7655',
    props: [
      { id: 'smoothie', label: 'la batidora de Cremita', short: 'BATIDORA', kind: 'blender', x: 290, y: 440, radius: 115, bounds: [175, 345, 405, 510] },
      { id: 'fruit-shelf', label: 'el estante de las frutas', short: 'FRUTAS', kind: 'shelf', x: 690, y: 440, radius: 112, bounds: [610, 345, 785, 510] },
      { id: 'elevator', label: 'el Perriascensor', short: 'PERRIASCENSOR', kind: 'door', x: 890, y: 438, radius: 100, bounds: [825, 345, 950, 510] },
    ],
  },
  {
    id: 'boogie', name: 'Zona de baile', floor: 'Piso de abajo · Musican', icon: '🎵', character: 'musican',
    description: 'El rincón musical de Musican es perfecto para moverse y bailar un poquito.',
    wall: '#e4d8f4', floorColor: '#bdb0dc', accent: '#705894',
    props: [
      { id: 'radio', label: 'el reproductor de música de Musican', short: 'MÚSICA', kind: 'radio', x: 320, y: 440, radius: 115, bounds: [205, 345, 435, 510] },
      { id: 'xylophone', label: 'el sofá xilófono de arcoíris', short: 'SOFÁ XILÓFONO', kind: 'music', x: 690, y: 440, radius: 112, bounds: [610, 345, 785, 510] },
      { id: 'elevator', label: 'el Perriascensor', short: 'PERRIASCENSOR', kind: 'door', x: 890, y: 438, radius: 100, bounds: [825, 345, 950, 510] },
    ],
  },
  {
    id: 'game', name: 'Zona de juegos', floor: 'Cola de la casita · Pixelín', icon: '🎮', character: 'pixelin',
    description: 'La sala de juegos de Pixelín está llena de botones, niveles imaginarios y sorpresas.',
    wall: '#d6e8fa', floorColor: '#abc8e4', accent: '#577eac',
    props: [
      { id: 'controller', label: 'el mando gigante de Pixelín', short: 'MANDO DE JUEGO', kind: 'controller', x: 300, y: 440, radius: 115, bounds: [185, 345, 415, 510] },
      { id: 'game-screen', label: 'la pantalla de juegos imaginarios', short: 'PANTALLA DE JUEGO', kind: 'screen', x: 690, y: 440, radius: 112, bounds: [610, 345, 785, 510] },
      { id: 'elevator', label: 'el Perriascensor', short: 'PERRIASCENSOR', kind: 'door', x: 890, y: 438, radius: 100, bounds: [825, 345, 950, 510] },
    ],
  },
  {
    id: 'puppy-patch', name: 'Jardín de los cachorros', floor: 'Exterior · Hada Canina', icon: '🌼', character: 'hada-canina',
    description: 'El jardín de Hada Canina tiene flores amigables, una regadera y mucho espacio para crecer.',
    wall: '#dff0d0', floorColor: '#a8d384', accent: '#5f9855', outdoors: true,
    props: [
      { id: 'garden', label: 'el jardín de flores cantoras', short: 'JARDÍN DE FLORES', kind: 'garden', x: 300, y: 440, radius: 115, bounds: [185, 345, 415, 510] },
      { id: 'watering-can', label: 'la regaderita', short: 'REGADERA', kind: 'watering-can', x: 690, y: 440, radius: 112, bounds: [610, 345, 785, 510] },
      { id: 'doghouse-door', label: 'la puerta de la casita', short: 'PUERTA DE LA CASITA', kind: 'door', x: 890, y: 438, radius: 100, bounds: [825, 345, 950, 510] },
    ],
  },
];

let mode = 'menu';
let exploreView = 'map';
let currentRoom = roomData[0];
let walkTarget = null;
let targetProp = null;
let hintedProp = null;
let smoothieIngredients = [];
let selectedSticker = { image: 'estrella', name: 'estrella' };
let gardenBlooms = 0;
let bubbleCount = 0;
let danceUntil = 0;
let restingUntil = 0;
let previousFrame = 0;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const activeProps = () => currentRoom?.props ?? [];

function setMessage(text, { speak = true } = {}) {
  if (gameMessage.textContent !== text) gameMessage.textContent = text;
  if (speak) say(text);
}

const houseCutaway = document.querySelector('.house-cutaway');
const shortLandscape = matchMedia('(orientation: landscape) and (max-height: 860px)');

function fitMap() {
  houseCutaway.style.zoom = '';
  if (!shortLandscape.matches || houseMapScreen.hidden || exploreScreen.hidden) return;
  for (let pass = 0; pass < 2; pass++) {
    const zoom = Number(houseCutaway.style.zoom || 1);
    const rect = houseCutaway.getBoundingClientRect();
    const available = window.innerHeight - (rect.top + window.scrollY) - 34;
    if (rect.height <= available) return;
    houseCutaway.style.zoom = String(zoom * available / rect.height);
  }
}

window.addEventListener('resize', fitMap);
window.addEventListener('load', fitMap);

function setExploreView(view) {
  exploreView = view;
  houseMapScreen.hidden = mode !== 'explore' || exploreView !== 'map';
  roomScreen.hidden = mode !== 'explore' || exploreView !== 'room';
  window.scrollTo(0, 0);
  fitMap();
  keys.clear();
  walkTarget = null;
  targetProp = null;
  if (view === 'map') setMessage('¡Elige cualquier habitación de la casita!');
  if (view === 'room') {
    puggie.x = 475;
    puggie.y = 478;
    hintedProp = null;
    setMessage(`Puggie está de visita en ${currentRoom.name}. ¡Toca los muebles para explorar!`);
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
  setExploreView(exploreView);

  if (mode === 'menu') setMessage('¡Elige dónde quieres jugar!');
  if (mode === 'explore' && exploreView === 'map') setMessage('¡Elige cualquier habitación de la casita!');
  if (mode === 'smoothie') {
    clearSmoothie(false);
    setMessage('¡Elige frutas para el batido de Cremita!');
  }
  if (mode === 'stickers') setMessage('¡Haz un dibujo con las pegatinas de Perricaja!');
}

function openActivity(nextMode) {
  setMode(nextMode);
}

document.querySelectorAll('[data-mode]').forEach((button) => {
  button.addEventListener('click', () => openActivity(button.dataset.mode));
});

document.querySelectorAll('[data-room]').forEach((button) => {
  button.addEventListener('click', () => {
    const room = roomData.find((item) => item.id === button.dataset.room);
    if (!room) return;
    currentRoom = room;
    roomTitle.textContent = room.name;
    roomFloor.textContent = room.floor;
    roomDescription.textContent = room.description;
    exploreView = 'room';
    mode = 'explore';
    document.body.dataset.screen = mode;
    exploreScreen.hidden = false;
    menuScreen.hidden = true;
    smoothieScreen.hidden = true;
    stickersScreen.hidden = true;
    homeButton.hidden = false;
    setExploreView('room');
  });
});

homeButton.addEventListener('click', () => setMode('menu'));
document.querySelector('#map-button').addEventListener('click', () => {
  exploreView = 'map';
  setExploreView('map');
});
document.querySelectorAll('[data-back="explore"]').forEach((button) => {
  button.addEventListener('click', () => setMode('explore'));
});

window.volverAtras = () => {
  if (mode === 'menu') return;
  playSound('puerta');
  if (mode === 'explore' && exploreView === 'room') {
    exploreView = 'map';
    setExploreView('map');
  } else {
    setMode('menu');
  }
};

function keyToDirection(key) {
  return {
    arrowup: 'ArrowUp', w: 'ArrowUp',
    arrowdown: 'ArrowDown', s: 'ArrowDown',
    arrowleft: 'ArrowLeft', a: 'ArrowLeft',
    arrowright: 'ArrowRight', d: 'ArrowRight',
  }[key.toLowerCase()];
}

document.addEventListener('keydown', (event) => {
  if (mode !== 'explore' || exploreView !== 'room') return;
  const direction = keyToDirection(event.key);
  if (direction) {
    event.preventDefault();
    walkTarget = null;
    targetProp = null;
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

canvas.addEventListener('click', (event) => {
  if (mode !== 'explore' || exploreView !== 'room') return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * WIDTH;
  const y = (event.clientY - rect.top) / rect.height * HEIGHT;
  const prop = activeProps().find(({ bounds: [left, top, right, bottom] }) => (
    x >= left && x <= right && y >= top && y <= bottom
  ));

  keys.clear();
  walkTarget = null;
  if (prop) {
    requestProp(prop);
    return;
  }
  targetProp = null;
  walkTarget = { x: clamp(x, 35, WIDTH - 35), y: clamp(y, 355, HEIGHT - 30) };
  setMessage('¡Puggie está dando un paseíto!');
});

function nearestProp() {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const prop of activeProps()) {
    const distance = Math.hypot(puggie.x - prop.x, puggie.y - prop.y);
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
  interactButton.textContent = prop ? `Usar ${prop.short.toLowerCase()}` : 'Usar objeto cercano';
  if (prop === hintedProp) return;
  hintedProp = prop;
  if (prop) setMessage(`${prop.label} está cerca. ¡Pulsa Espacio o toca «Usar»!`, { speak: false });
}

function interactNearby() {
  if (mode !== 'explore' || exploreView !== 'room') return;
  const prop = nearestProp();
  if (!prop) {
    setMessage('¡Acércate a un juguete o mueble para jugar!');
    return;
  }
  interactWith(prop);
}

function requestProp(prop) {
  if (Math.hypot(puggie.x - prop.x, puggie.y - prop.y) < prop.radius) {
    interactWith(prop);
    return;
  }
  targetProp = prop;
  setMessage(`Puggie se acerca a ${prop.label}.`);
}

function interactWith(prop) {
  hintedProp = prop;
  walkTarget = null;
  targetProp = null;
  keys.clear();
  let sound = 'toque';
  switch (prop.id) {
    case 'smoothie': sound = 'puerta'; setMode('smoothie'); break;
    case 'craft': sound = 'puerta'; setMode('stickers'); break;
    case 'radio':
      sound = 'celebracion';
      danceUntil = performance.now() + 2600;
      setMessage('¡La música de Musican pone a Puggie a bailar!');
      break;
    case 'garden':
    case 'watering-can':
      gardenBlooms = (gardenBlooms + 1) % 5;
      sound = gardenBlooms === 0 ? 'logro' : 'pop';
      setMessage(gardenBlooms === 0 ? '¡El jardín está lleno de flores!' : '¡Ha brotado una flor nueva en el jardín!');
      break;
    case 'bubble-tub':
      bubbleCount = (bubbleCount + 1) % 6;
      sound = bubbleCount === 0 ? 'logro' : 'pop';
      setMessage(bubbleCount === 0 ? '¡La habitación está llena de burbujas brillantes!' : '¡Plop! Una burbuja sube para Brillo de mar.');
      break;
    case 'bed':
    case 'dream-bed':
      restingUntil = performance.now() + 2400;
      setMessage('Puggie está descansando muy a gusto.');
      break;
    case 'wardrobe': setMessage('¡Puggie se está probando un disfraz imaginario!'); break;
    case 'storybook': setMessage('¡Puggie encontró un cuento para dormir con un final feliz!'); break;
    case 'controller':
    case 'game-screen': setMessage('Pixelín pregunta: «¿Listos para un nivel imaginario?»'); break;
    case 'elevator':
    case 'doghouse-door':
      sound = 'puerta';
      exploreView = 'map';
      setExploreView('map');
      break;
    default: setMessage(`¡Es muy divertido explorar ${prop.label}!`);
  }
  playSound(sound);
}

function drawRoomScene(time) {
  const wall = ctx.createLinearGradient(0, 0, 0, 352);
  wall.addColorStop(0, currentRoom.wall);
  wall.addColorStop(1, '#fff0d5');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = 'rgba(255,255,255,.44)';
  for (let x = 45; x < WIDTH; x += 82) {
    for (let y = 28; y < 310; y += 76) {
      ctx.beginPath();
      ctx.arc(x + ((y / 76) % 2) * 24, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawRoomDecoration(time);

  if (currentRoom.outdoors) {
    ctx.fillStyle = '#98cc70';
    ctx.fillRect(0, 320, WIDTH, HEIGHT - 320);
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    ctx.lineWidth = 3;
    for (let x = 24; x < WIDTH; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 353 + (x % 3) * 4);
      ctx.lineTo(x - 5, 365 + (x % 2) * 3);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#fff8e8';
    ctx.fillRect(0, 320, WIDTH, 24);
    ctx.fillStyle = '#cba987';
    ctx.fillRect(0, 344, WIDTH, 7);
    const floor = ctx.createLinearGradient(0, 351, 0, HEIGHT);
    floor.addColorStop(0, currentRoom.floorColor);
    floor.addColorStop(1, '#e8cfad');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 351, WIDTH, HEIGHT - 351);

    ctx.strokeStyle = 'rgba(136,105,79,.15)';
    ctx.lineWidth = 2;
    for (let y = 392; y < HEIGHT; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }
    for (let x = 80; x < WIDTH; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, 352);
      ctx.lineTo(x, HEIGHT);
      ctx.stroke();
    }
    drawSpecialFloor();
  }

  ctx.fillStyle = 'rgba(255,255,255,.38)';
  ctx.beginPath();
  ctx.ellipse(480, 459, 310, 64, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `${currentRoom.accent}66`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(480, 459, 296, 54, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawRoomSign();
  for (const prop of activeProps()) drawRoomProp(prop, time);
  drawRoomCharacter(time);
}

function drawObject(name, x, y, size) {
  const image = objectImage(name);
  if (!image.complete || image.naturalWidth === 0) return;
  ctx.drawImage(image, x - size / 2, y - size / 2, size, size);
}

function drawCloud(x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255,255,255,.82)';
  ctx.beginPath();
  ctx.arc(0, 13, 23, 0, Math.PI * 2);
  ctx.arc(27, 0, 29, 0, Math.PI * 2);
  ctx.arc(58, 14, 22, 0, Math.PI * 2);
  ctx.roundRect(-7, 12, 73, 22, 11);
  ctx.fill();
  ctx.restore();
}

function drawRoomDecoration(time) {
  if (currentRoom.outdoors) {
    ctx.fillStyle = '#a8d783';
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.quadraticCurveTo(230, 248, 475, 300);
    ctx.quadraticCurveTo(710, 345, 960, 275);
    ctx.lineTo(960, 351);
    ctx.lineTo(0, 351);
    ctx.closePath();
    ctx.fill();
    drawCloud(88, 64, .62);
    drawCloud(748, 54, .52);
    for (let i = 0; i < 6; i++) drawFlower(78 + i * 157, 286 + (i % 2) * 15, 8, ['#f487a0', '#f6cf5e', '#b48cdb'][i % 3]);
  } else if (currentRoom.id === 'sweet-dream') {
    drawRoomWindow(770, 170, '#c3b2e6', '#b7dff0');
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath();
    ctx.arc(770, 103, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = currentRoom.accent;
    ctx.font = '24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦     ✧      ✦      ✧', 480, 155);
    drawObject('luna', 770, 103, 56);
    drawObject('nube', 160, 205, 46);
    drawObject('brillos', 205, 200, 34);
    drawObject('nube', 250, 205, 46);
  } else if (currentRoom.id === 'doozie-bedroom') {
    drawRoomWindow(175, 175, '#efb5a9', '#bce7ef');
    drawCurtains(175, 175, '#f188a1');
    drawPictureFrame(735, 166, 'perrito', '#ed9aab');
    ctx.fillStyle = '#fff8e6';
    ctx.font = '16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MIS AMIGOS PERRUNOS', 735, 239);
  } else if (currentRoom.id === 'craft') {
    drawBunting();
    drawWallShelf(716, 146, ['ovillo', 'tijeras', 'mono']);
    drawPictureFrame(187, 171, 'estrella', '#62b9be');
  } else if (currentRoom.id === 'yummy') {
    drawRoomWindow(174, 165, '#f0c5a6', '#bdeaf1');
    drawWallShelf(705, 150, ['fresa', 'platano', 'arandanos']);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 12; col++) {
        ctx.fillStyle = (row + col) % 2 ? 'rgba(255,255,255,.32)' : 'rgba(242,139,151,.16)';
        ctx.fillRect(305 + col * 29, 117 + row * 28, 27, 26);
      }
    }
    ctx.fillStyle = currentRoom.accent;
    ctx.font = '900 12px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('¡UN POQUITO DE ESTO Y UNA CUCHARADA DE AQUELLO!', 480, 213);
  } else if (currentRoom.id === 'bubble') {
    drawRoomWindow(480, 166, '#68bbca', '#a8e5ed');
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.moveTo(380, 208);
    ctx.quadraticCurveTo(430, 189, 480, 208);
    ctx.quadraticCurveTo(530, 227, 580, 208);
    ctx.lineTo(580, 232);
    ctx.lineTo(380, 232);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const x = 70 + i * 103;
      const y = 72 + (i % 3) * 52 + Math.sin(time / 900 + i) * 4;
      ctx.strokeStyle = 'rgba(255,255,255,.68)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 10 + (i % 3) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (currentRoom.id === 'boogie') {
    ctx.fillStyle = '#776393';
    ctx.beginPath();
    ctx.arc(480, 97, 23, 0, Math.PI * 2);
    ctx.fill();
    for (let ray = 0; ray < 8; ray++) {
      const angle = ray * Math.PI / 4;
      ctx.strokeStyle = ['#f4cf6b', '#ed8fa8', '#9ce0d0', '#b6a1ed'][ray % 4];
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(480 + Math.cos(angle) * 30, 97 + Math.sin(angle) * 18);
      ctx.lineTo(480 + Math.cos(angle) * 125, 97 + Math.sin(angle) * 63);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.beginPath();
    ctx.roundRect(336, 76, 288, 34, 17);
    ctx.fill();
    ctx.fillStyle = currentRoom.accent;
    ctx.font = '900 16px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♪   ¡TODAS LAS PATITAS A BAILAR!   ♫', 480, 99);
  } else if (currentRoom.id === 'game') {
    ctx.fillStyle = '#8ac9e4';
    ctx.beginPath();
    ctx.roundRect(312, 93, 336, 161, 25);
    ctx.fill();
    ctx.fillStyle = '#364d78';
    ctx.beginPath();
    ctx.roundRect(329, 107, 302, 129, 17);
    ctx.fill();
    ctx.fillStyle = '#fff4d1';
    ctx.font = '900 17px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NIVEL DE JUEGO DE PUGGIE', 480, 134);
    drawObject('cohete', 400, 182, 54);
    drawObject('hueso', 480, 182, 54);
    drawObject('estrella', 560, 182, 54);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = ['#f38ea5', '#f3ce5f', '#5dd0c7'][i % 3];
      ctx.beginPath();
      ctx.arc(370 + i * 37, 267 + (i % 2) * 8, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    drawRoomWindow(480, 166, 'rgba(255,255,255,.66)', '#bce7ef');
    drawCurtains(480, 166, currentRoom.accent);
    drawPictureFrame(190, 166, 'estrella', currentRoom.accent);
    drawPictureFrame(770, 166, 'huellita', '#efb1a6');
  }
}

function drawSpecialFloor() {
  if (currentRoom.id === 'yummy') {
    const tileColors = ['rgba(255,255,255,.27)', 'rgba(238,130,147,.13)'];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 20; col++) {
        ctx.fillStyle = tileColors[(row + col) % 2];
        ctx.fillRect(col * 52, 352 + row * 48, 51, 47);
      }
    }
  } else if (currentRoom.id === 'boogie') {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 8; col++) {
        ctx.fillStyle = ['rgba(238,142,169,.24)', 'rgba(255,222,113,.28)', 'rgba(117,203,194,.23)', 'rgba(164,143,213,.23)'][(row + col) % 4];
        ctx.beginPath();
        ctx.roundRect(col * 122 + 10, row * 55 + 364, 108, 43, 7);
        ctx.fill();
      }
    }
  } else if (currentRoom.id === 'bubble') {
    ctx.strokeStyle = 'rgba(255,255,255,.3)';
    ctx.lineWidth = 3;
    for (let y = 382; y < HEIGHT; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(120, y - 14, 240, y);
      ctx.quadraticCurveTo(360, y + 14, 480, y);
      ctx.quadraticCurveTo(600, y - 14, 720, y);
      ctx.quadraticCurveTo(840, y + 14, 960, y);
      ctx.stroke();
    }
  } else if (currentRoom.id === 'game') {
    ctx.strokeStyle = 'rgba(70,111,160,.17)';
    ctx.lineWidth = 2;
    for (let x = 0; x < WIDTH; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 352);
      ctx.lineTo(x, HEIGHT);
      ctx.stroke();
    }
    for (let y = 352; y < HEIGHT; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }
  }
}

function drawRoomWindow(x, y, frameColor, glassColor) {
  ctx.fillStyle = '#fff2d4';
  ctx.beginPath();
  ctx.roundRect(x - 90, y - 80, 180, 162, 58);
  ctx.fill();
  ctx.strokeStyle = frameColor;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = glassColor;
  ctx.beginPath();
  ctx.roundRect(x - 75, y - 66, 150, 134, 49);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.75)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y - 63);
  ctx.lineTo(x, y + 65);
  ctx.moveTo(x - 70, y);
  ctx.lineTo(x + 70, y);
  ctx.stroke();
}

function drawCurtains(x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 87, y - 72);
  ctx.quadraticCurveTo(x - 67, y - 48, x - 72, y + 48);
  ctx.lineTo(x - 91, y + 56);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 87, y - 72);
  ctx.quadraticCurveTo(x + 67, y - 48, x + 72, y + 48);
  ctx.lineTo(x + 91, y + 56);
  ctx.closePath();
  ctx.fill();
}

function drawPictureFrame(x, y, picture, frameColor) {
  ctx.fillStyle = frameColor;
  ctx.beginPath();
  ctx.roundRect(x - 47, y - 43, 94, 86, 15);
  ctx.fill();
  ctx.fillStyle = '#fff8e8';
  ctx.beginPath();
  ctx.roundRect(x - 37, y - 33, 74, 66, 10);
  ctx.fill();
  drawObject(picture, x, y, 52);
}

function drawWallShelf(x, y, items) {
  ctx.fillStyle = '#a87659';
  ctx.fillRect(x - 95, y + 15, 190, 12);
  ctx.fillRect(x - 83, y + 27, 10, 30);
  ctx.fillRect(x + 73, y + 27, 10, 30);
  items.forEach((item, index) => drawObject(item, x - 62 + index * 62, y - 6, 44));
}

function drawBunting() {
  ctx.strokeStyle = 'rgba(116,92,139,.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(65, 100);
  ctx.quadraticCurveTo(480, 214, 895, 100);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const x = 95 + i * 96;
    const y = 111 + Math.sin(i / 8 * Math.PI) * 66;
    ctx.fillStyle = ['#f18ba2', '#f5cf5b', '#75c7c1', '#a88bd2'][i % 4];
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 2);
    ctx.lineTo(x + 14, y - 2);
    ctx.lineTo(x, y + 24);
    ctx.closePath();
    ctx.fill();
  }
}

function drawRoomSign() {
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath();
  ctx.roundRect(340, 24, 280, 48, 18);
  ctx.fill();
  ctx.fillStyle = currentRoom.accent;
  ctx.font = '900 18px ui-rounded, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(currentRoom.name.toUpperCase(), 480, 54);
}

function drawRoomProp(prop, time) {
  const { x, y, kind } = prop;
  ctx.fillStyle = 'rgba(82,69,60,.15)';
  ctx.beginPath();
  ctx.ellipse(x, y + 5, 72, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'bed') {
    ctx.fillStyle = '#c77991';
    ctx.beginPath();
    ctx.roundRect(x - 70, y - 48, 140, 48, 15);
    ctx.fill();
    ctx.fillStyle = '#ffe1e7';
    ctx.beginPath();
    ctx.roundRect(x - 60, y - 65, 120, 47, 18);
    ctx.fill();
    ctx.fillStyle = '#fff9e6';
    ctx.beginPath();
    ctx.ellipse(x - 34, y - 52, 19, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'blender') {
    drawCounter(x);
    ctx.fillStyle = '#79c1c4';
    ctx.beginPath();
    ctx.roundRect(x - 24, y - 112, 48, 61, 9);
    ctx.fill();
    ctx.fillStyle = '#fff7d8';
    ctx.fillRect(x - 18, y - 100, 36, 35);
    ctx.fillStyle = '#f07c91';
    ctx.fillRect(x - 18, y - 78, 36, 13);
    ctx.fillStyle = '#687c7c';
    ctx.fillRect(x - 8, y - 122, 16, 10);
  } else if (kind === 'craft') {
    ctx.fillStyle = '#9b7db9';
    ctx.fillRect(x - 54, y - 28, 13, 49);
    ctx.fillRect(x + 41, y - 28, 13, 49);
    ctx.fillStyle = '#f1c777';
    ctx.beginPath();
    ctx.roundRect(x - 74, y - 49, 148, 24, 10);
    ctx.fill();
    ctx.fillStyle = '#fff9e9';
    ctx.beginPath();
    ctx.roundRect(x - 33, y - 87, 67, 38, 5);
    ctx.fill();
    ['#ef8ba1', '#6bc2bf', '#f1c954'].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x - 17 + i * 18, y - 68 + (i % 2) * 7, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (kind === 'radio' || kind === 'music') {
    ctx.fillStyle = '#796ba6';
    ctx.beginPath();
    ctx.roundRect(x - 62, y - 85, 124, 84, 16);
    ctx.fill();
    ctx.fillStyle = '#b9dce6';
    ctx.fillRect(x - 44, y - 72, 88, 12);
    ctx.fillStyle = '#514971';
    ctx.beginPath();
    ctx.arc(x - 29, y - 34, 18, 0, Math.PI * 2);
    ctx.arc(x + 29, y - 34, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f29bb1';
    ctx.beginPath();
    ctx.arc(x - 29, y - 34, 7, 0, Math.PI * 2);
    ctx.arc(x + 29, y - 34, 7, 0, Math.PI * 2);
    ctx.fill();
    if (performance.now() < danceUntil) drawObject('notas', x + Math.sin(time / 120) * 6, y - 112, 44);
  } else if (kind === 'tub') {
    ctx.fillStyle = '#55b8c4';
    ctx.beginPath();
    ctx.roundRect(x - 74, y - 55, 148, 52, 21);
    ctx.fill();
    ctx.fillStyle = '#e6fbfa';
    ctx.beginPath();
    ctx.ellipse(x, y - 54, 62, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath();
      ctx.arc(x - 42 + i * 28, y - 92 - ((bubbleCount + i) % 3) * 9, 7 + (i % 2) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (kind === 'books') {
    ctx.fillStyle = '#a97959';
    ctx.fillRect(x - 58, y - 94, 116, 91);
    ['#df8296', '#f2ca61', '#81bdb7'].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(x - 44 + i * 31, y - 81, 24, 36);
    });
    ctx.fillStyle = '#fff1d4';
    ctx.fillRect(x - 40, y - 35, 82, 7);
    ctx.fillRect(x - 40, y - 16, 82, 7);
  } else if (kind === 'wardrobe') {
    ctx.fillStyle = '#d99573';
    ctx.beginPath();
    ctx.roundRect(x - 54, y - 121, 108, 121, 13);
    ctx.fill();
    ctx.fillStyle = '#ffe8bb';
    ctx.beginPath();
    ctx.roundRect(x - 43, y - 109, 86, 96, 8);
    ctx.fill();
    drawObject('vestido', x, y - 61, 62);
  } else if (kind === 'mirror') {
    ctx.fillStyle = '#d8aa65';
    ctx.beginPath();
    ctx.roundRect(x - 44, y - 120, 88, 123, 42);
    ctx.fill();
    ctx.fillStyle = '#c5eff0';
    ctx.beginPath();
    ctx.ellipse(x, y - 63, 32, 47, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x - 13, y - 80, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'controller' || kind === 'screen') {
    ctx.fillStyle = '#7367a3';
    ctx.beginPath();
    ctx.roundRect(x - 74, y - 101, 148, 89, 16);
    ctx.fill();
    ctx.fillStyle = '#b8e2ef';
    ctx.beginPath();
    ctx.roundRect(x - 61, y - 88, 122, 63, 9);
    ctx.fill();
    drawObject(kind === 'screen' ? 'arcoiris' : 'mando', x, y - 56, 54);
  } else if (kind === 'garden' || kind === 'watering-can') {
    if (kind === 'garden') {
      ctx.fillStyle = '#9d704c';
      ctx.beginPath();
      ctx.roundRect(x - 83, y - 30, 166, 34, 14);
      ctx.fill();
      for (let i = 0; i < 6 + gardenBlooms; i++) {
        const fx = x - 62 + (i % 7) * 20;
        const fy = y - 55 - ((i + gardenBlooms) % 2) * 14;
        ctx.strokeStyle = '#4d9256';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(fx, y - 27);
        ctx.lineTo(fx, fy + 3);
        ctx.stroke();
        drawFlower(fx, fy, 7, ['#f487a0', '#f6cf5e', '#b48cdb'][i % 3]);
      }
    } else {
      ctx.fillStyle = '#79aeca';
      ctx.beginPath();
      ctx.roundRect(x - 48, y - 65, 75, 57, 15);
      ctx.fill();
      ctx.fillRect(x + 23, y - 50, 34, 10);
      ctx.beginPath();
      ctx.arc(x - 12, y - 7, 18, 0, Math.PI);
      ctx.fill();
      drawObject('gota', x - 10, y - 38, 32);
    }
  } else if (kind === 'shelf') {
    ctx.fillStyle = '#a87559';
    ctx.beginPath();
    ctx.roundRect(x - 61, y - 95, 122, 95, 10);
    ctx.fill();
    ['#f08199', '#f4ca5e', '#83c6bc', '#9b84c7'].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x - 48 + i * 25, y - 81, 20, 29, 5);
      ctx.fill();
    });
    ctx.fillStyle = '#f8e2b9';
    ctx.fillRect(x - 49, y - 41, 98, 7);
    drawObject('brillos', x - 18, y - 19, 28);
    drawObject('osito', x + 18, y - 19, 30);
  } else if (kind === 'door') {
    ctx.fillStyle = '#a86c55';
    ctx.beginPath();
    ctx.roundRect(x - 48, y - 112, 96, 112, 44);
    ctx.fill();
    drawObject('huellita', x, y - 55, 50);
  }

  drawObjectLabel(prop.short, x, y - (kind === 'door' ? 120 : 118), currentRoom.accent);
}

function drawCounter(x) {
  ctx.fillStyle = '#c9825e';
  ctx.beginPath();
  ctx.roundRect(x - 75, 405, 150, 75, 12);
  ctx.fill();
  ctx.fillStyle = '#fff0c2';
  ctx.beginPath();
  ctx.roundRect(x - 84, 392, 168, 20, 10);
  ctx.fill();
}

function drawObjectLabel(text, x, y, color) {
  ctx.fillStyle = 'rgba(255,255,255,.92)';
  ctx.beginPath();
  ctx.roundRect(x - 69, y - 16, 138, 23, 11);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = '900 10px ui-rounded, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y - 1, 128);
}

function drawFlower(x, y, size, color) {
  ctx.fillStyle = '#628d55';
  ctx.beginPath();
  ctx.arc(x, y + 3, size * .38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  for (let petal = 0; petal < 5; petal++) {
    const angle = petal * Math.PI * 2 / 5;
    ctx.beginPath();
    ctx.arc(x + Math.cos(angle) * size * .62, y + Math.sin(angle) * size * .62, size * .48, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f5c94e';
  ctx.beginPath();
  ctx.arc(x, y, size * .33, 0, Math.PI * 2);
  ctx.fill();
}

function drawRoomCharacter(time) {
  const image = characterImages[currentRoom.character];
  if (!image.complete || image.naturalWidth === 0) {
    ctx.font = '48px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(currentRoom.icon, 122, 300);
    return;
  }
  const height = currentRoom.character === 'doozie' ? 122 : 112;
  const width = Math.min(height * image.naturalWidth / image.naturalHeight, 150);
  const bounce = Math.sin(time / 470) * 1.5;
  ctx.drawImage(image, 120 - width / 2, 324 - height + bounce, width, height);
}

function drawPuggie(time) {
  const walking = keys.size > 0 || walkTarget || targetProp;
  const dancing = performance.now() < danceUntil;
  const resting = performance.now() < restingUntil;
  const bounce = dancing
    ? Math.abs(Math.sin(time / 95)) * 13
    : walking
      ? Math.abs(Math.sin(time / 80)) * 4
      : resting
        ? Math.sin(time / 230) * 1
        : Math.sin(time / 370) * 1.4;

  ctx.fillStyle = 'rgba(82,69,60,.18)';
  ctx.beginPath();
  ctx.ellipse(puggie.x, puggie.y + 5, 36, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(puggie.x, puggie.y - bounce);
  if (puggie.facing < 0) ctx.scale(-1, 1);
  const puggieArt = characterImages.puggie;
  if (puggieArt.complete && puggieArt.naturalWidth > 0) {
    ctx.drawImage(puggieArt, -62, -101, 124, 103);
    ctx.restore();
    return;
  }

  // Friendly canvas-drawn stand-in if the official character image is unavailable.
  ctx.fillStyle = '#d99b5e';
  ctx.beginPath();
  ctx.ellipse(0, -22, 31, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7d8a7';
  ctx.beginPath();
  ctx.arc(5, -43, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8d533f';
  ctx.beginPath();
  ctx.ellipse(-16, -60, 9, 21, -.4, 0, Math.PI * 2);
  ctx.ellipse(24, -60, 9, 21, .4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b3b3b';
  ctx.beginPath();
  ctx.arc(0, -46, 2.8, 0, Math.PI * 2);
  ctx.arc(14, -46, 2.8, 0, Math.PI * 2);
  ctx.ellipse(8, -35, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f1cf58';
  ctx.beginPath();
  ctx.roundRect(-18, -6, 13, 24, 6);
  ctx.roundRect(8, -6, 13, 24, 6);
  ctx.fill();
  ctx.restore();
}

function moveToward(targetX, targetY, delta) {
  const dx = targetX - puggie.x;
  const dy = targetY - puggie.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 5) return true;
  const step = Math.min(distance, puggie.speed * delta);
  puggie.x = clamp(puggie.x + dx / distance * step, 34, WIDTH - 34);
  puggie.y = clamp(puggie.y + dy / distance * step, 358, HEIGHT - 35);
  if (Math.abs(dx) > 1) puggie.facing = dx > 0 ? 1 : -1;
  return distance <= step + 1;
}

function updateExplore(delta) {
  if (mode !== 'explore' || exploreView !== 'room') return;
  const horizontal = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
  const vertical = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));

  if (horizontal || vertical) {
    const length = Math.hypot(horizontal, vertical);
    puggie.x = clamp(puggie.x + horizontal / length * puggie.speed * delta, 34, WIDTH - 34);
    puggie.y = clamp(puggie.y + vertical / length * puggie.speed * delta, 358, HEIGHT - 35);
    if (horizontal) puggie.facing = horizontal > 0 ? 1 : -1;
  } else if (targetProp) {
    if (Math.hypot(puggie.x - targetProp.x, puggie.y - targetProp.y) < targetProp.radius) {
      const prop = targetProp;
      targetProp = null;
      interactWith(prop);
      return;
    }
    moveToward(targetProp.x, targetProp.y, delta);
  } else if (walkTarget) {
    if (moveToward(walkTarget.x, walkTarget.y, delta)) walkTarget = null;
  }

  updateNearbyHint();
}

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
  placeSticker((event.clientX - rect.left) / rect.width * 100, (event.clientY - rect.top) / rect.height * 100);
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
  const delta = Math.min((time - previousFrame) / 1000 || 0, .04);
  previousFrame = time;
  if (mode === 'explore' && exploreView === 'room') {
    updateExplore(delta);
    drawRoomScene(time);
    drawPuggie(time);
  }
  requestAnimationFrame(render);
}

requestAnimationFrame(render);
