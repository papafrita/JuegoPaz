import { getSettings } from './settings.js';

const ASSET_VER = '20261221-sfx3';
export const asset = (path) => `./assets/${path}?v=${ASSET_VER}`;

// Catálogo completo de efectos de sonido locales (CC0 en assets/sonidos/sfx/)
// Cada entrada puede tener múltiples variantes, rango de afinación sutil y anti-spam.
const SFX_CATALOG = {
  // UI & navegación
  toque:         { files: ['sfx/toque-1.mp3', 'sfx/toque-2.mp3'], volume: 0.42, pitch: [0.94, 1.07], cooldown: 45 },
  pop:           { files: ['sfx/pop-1.mp3', 'sfx/pop-2.mp3', 'sfx/pop-3.mp3'], volume: 0.68, pitch: [0.90, 1.12], cooldown: 45 },
  pegatina:      { files: ['sfx/pegatina.mp3'], volume: 0.64, pitch: [0.94, 1.08], cooldown: 70 },
  puerta:        { files: ['sfx/puerta.mp3'], volume: 0.60, pitch: [0.95, 1.06], cooldown: 110 },
  celebracion:   { files: ['sfx/celebracion-1.mp3', 'sfx/celebracion-2.mp3'], volume: 0.66, pitch: [0.98, 1.03], cooldown: 180 },
  logro:         { files: ['sfx/logro-1.mp3', 'sfx/logro-2.mp3'], volume: 0.65, pitch: [0.97, 1.04], cooldown: 150 },
  ascensor:      { files: ['sfx/ascensor-1.mp3', 'sfx/ascensor-2.mp3'], volume: 0.66, pitch: [0.99, 1.02], cooldown: 180 },

  // Agua, burbujas y spa
  'agua-splash': { files: ['sfx/agua-splash-1.mp3', 'sfx/agua-splash-2.mp3'], volume: 0.68, pitch: [0.92, 1.10], cooldown: 70 },
  'agua-regar':  { files: ['sfx/agua-regar.mp3'], volume: 0.64, pitch: [0.94, 1.08], cooldown: 140 },
  burbujas:      { files: ['sfx/burbujas-1.mp3', 'sfx/burbujas-2.mp3'], volume: 0.66, pitch: [0.92, 1.12], cooldown: 75 },
  spray:         { files: ['sfx/spray.mp3'], volume: 0.62, pitch: [0.92, 1.10], cooldown: 85 },
  secador:       { files: ['sfx/secador.mp3'], volume: 0.56, pitch: [0.95, 1.06], cooldown: 150 },
  soplo:         { files: ['sfx/soplo.mp3'], volume: 0.62, pitch: [0.95, 1.08], cooldown: 120 },

  // Cocina y comida
  mezclar:       { files: ['sfx/mezclar.mp3'], volume: 0.62, pitch: [0.96, 1.05], cooldown: 200 },
  nevera:        { files: ['sfx/nevera.mp3'], volume: 0.64, pitch: [0.96, 1.04], cooldown: 160 },
  cocina:        { files: ['sfx/cocina.mp3'], volume: 0.58, pitch: [0.95, 1.06], cooldown: 160 },
  comer:         { files: ['sfx/comer-1.mp3', 'sfx/comer-2.mp3'], volume: 0.72, pitch: [0.92, 1.10], cooldown: 90 },
  palomitas:     { files: ['sfx/palomitas-1.mp3', 'sfx/palomitas-2.mp3'], volume: 0.68, pitch: [0.93, 1.12], cooldown: 90 },
  dulces:        { files: ['sfx/dulces-1.mp3', 'sfx/dulces-2.mp3'], volume: 0.64, pitch: [0.93, 1.10], cooldown: 90 },

  // Luces, magia, nanas y cuentos
  interruptor:   { files: ['sfx/interruptor-1.mp3', 'sfx/interruptor-2.mp3'], volume: 0.62, pitch: [0.94, 1.08], cooldown: 70 },
  magia:         { files: ['sfx/magia-1.mp3', 'sfx/magia-2.mp3'], volume: 0.58, pitch: [0.97, 1.05], cooldown: 110 },
  arcoiris:      { files: ['sfx/arcoiris.mp3'], volume: 0.66, pitch: [0.97, 1.04], cooldown: 140 },
  cuna:          { files: ['sfx/cuna-1.mp3', 'sfx/cuna-2.mp3'], volume: 0.58, pitch: [0.98, 1.03], cooldown: 130 },
  pagina:        { files: ['sfx/pagina-1.mp3', 'sfx/pagina-2.mp3'], volume: 0.62, pitch: [0.94, 1.08], cooldown: 100 },

  // Juegos, manualidades, ropa y rebotes
  boing:         { files: ['sfx/boing-1.mp3', 'sfx/boing-2.mp3'], volume: 0.66, pitch: [0.90, 1.12], cooldown: 85 },
  patineta:      { files: ['sfx/patineta.mp3'], volume: 0.64, pitch: [0.95, 1.06], cooldown: 180 },
  ropa:          { files: ['sfx/ropa-1.mp3', 'sfx/ropa-2.mp3'], volume: 0.64, pitch: [0.93, 1.08], cooldown: 90 },
  crayones:      { files: ['sfx/crayones-1.mp3', 'sfx/crayones-2.mp3'], volume: 0.56, pitch: [0.92, 1.12], cooldown: 70 },
  cintas:        { files: ['sfx/cintas.mp3'], volume: 0.68, pitch: [0.95, 1.07], cooldown: 120 },
  cuerda:        { files: ['sfx/cuerda.mp3'], volume: 0.58, pitch: [0.94, 1.08], cooldown: 120 },
  'error-suave': { files: ['sfx/error-suave.mp3'], volume: 0.58, pitch: [0.96, 1.04], cooldown: 160 },

  // Música, arcade y vehículos
  tambor:        { files: ['sfx/tambor-1.mp3', 'sfx/tambor-2.mp3', 'sfx/tambor-3.mp3'], volume: 0.72, pitch: [0.90, 1.12], cooldown: 60 },
  dj:            { files: ['sfx/dj-1.mp3', 'sfx/dj-2.mp3'], volume: 0.64, pitch: [0.94, 1.08], cooldown: 120 },
  arcade:        { files: ['sfx/arcade-1.mp3', 'sfx/arcade-2.mp3', 'sfx/arcade-3.mp3'], volume: 0.60, pitch: [0.94, 1.09], cooldown: 65 },
  auto:          { files: ['sfx/auto-1.mp3', 'sfx/auto-2.mp3'], volume: 0.64, pitch: [0.94, 1.08], cooldown: 150 },

  // Perritos, bichitos, timbre y veterinaria
  ladrido:       { files: ['sfx/ladrido-1.mp3', 'sfx/ladrido-2.mp3', 'sfx/ladrido-3.mp3', 'sfx/ladrido-4.mp3'], volume: 0.68, pitch: [0.90, 1.15], cooldown: 110 },
  timbre:        { files: ['sfx/timbre.mp3'], volume: 0.64, pitch: [0.98, 1.03], cooldown: 180 },
  hamster:       { files: ['sfx/hamster-1.mp3', 'sfx/hamster-2.mp3'], volume: 0.62, pitch: [0.94, 1.14], cooldown: 90 },
  abeja:         { files: ['sfx/abeja.mp3'], volume: 0.56, pitch: [0.94, 1.08], cooldown: 140 },
  mariposa:      { files: ['sfx/mariposa.mp3'], volume: 0.58, pitch: [0.95, 1.08], cooldown: 120 },
  latido:        { files: ['sfx/latido.mp3'], volume: 0.74, pitch: [0.96, 1.04], cooldown: 140 },
  termometro:    { files: ['sfx/termometro.mp3'], volume: 0.54, pitch: [0.98, 1.05], cooldown: 90 },
  risa:          { files: ['sfx/risa.mp3'], volume: 0.66, pitch: [0.94, 1.10], cooldown: 150 },
};

export const SFX_KEYS = Object.keys(SFX_CATALOG);

let audioCtx = null;
let masterBus = null;

function getAudioContext() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
    // Soft compressor + master gain so rapid child tapping never clips or distorts
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, audioCtx.currentTime);
    compressor.knee.setValueAtTime(18, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(6, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.005, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.14, audioCtx.currentTime);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.92, audioCtx.currentTime);
    gain.connect(compressor);
    compressor.connect(audioCtx.destination);
    masterBus = gain;
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getMasterBus() {
  getAudioContext();
  return masterBus;
}

// Decoded AudioBuffer cache + HTMLAudio fallback pool
const bufferCache = new Map();
const bufferLoading = new Map();
const htmlAudioCache = new Map();
const lastVariantIndex = new Map();
const lastPlayedAt = new Map();

async function decodeFile(relPath) {
  if (bufferCache.has(relPath)) return bufferCache.get(relPath);
  if (bufferLoading.has(relPath)) return bufferLoading.get(relPath);
  const ctx = getAudioContext();
  if (!ctx) return null;
  const promise = fetch(asset(`sonidos/${relPath}`))
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
    .then((buf) => {
      if (buf) bufferCache.set(relPath, buf);
      bufferLoading.delete(relPath);
      return buf;
    })
    .catch(() => {
      bufferLoading.delete(relPath);
      return null;
    });
  bufferLoading.set(relPath, promise);
  return promise;
}

function playHtmlFallback(relPath, volume, rate) {
  let base = htmlAudioCache.get(relPath);
  if (!base) {
    base = new Audio(asset(`sonidos/${relPath}`));
    base.preload = 'auto';
    htmlAudioCache.set(relPath, base);
  }
  const clone = base.cloneNode();
  clone.volume = Math.min(1, Math.max(0, volume));
  try {
    clone.playbackRate = rate;
    clone.preservesPitch = false;
  } catch { /* noop */ }
  clone.play().catch(() => {});
}

function pickVariant(key, files) {
  if (files.length === 1) return files[0];
  const prev = lastVariantIndex.get(key) ?? -1;
  let idx = Math.floor(Math.random() * files.length);
  if (idx === prev) idx = (idx + 1 + Math.floor(Math.random() * (files.length - 1))) % files.length;
  lastVariantIndex.set(key, idx);
  return files[idx];
}

function randomInRange([min, max]) {
  return min + Math.random() * (max - min);
}

export function preloadSfx(keys = ['toque', 'pop', 'puerta', 'magia', 'celebracion', 'logro', 'ascensor', 'boing', 'ladrido']) {
  for (const key of keys) {
    const def = SFX_CATALOG[key];
    if (!def) continue;
    for (const file of def.files) decodeFile(file);
  }
}

// Warm up core buffers on first user interaction (safe on mobile & WebView)
let warmedUp = false;
function warmUpOnGesture() {
  if (warmedUp) return;
  warmedUp = true;
  getAudioContext();
  preloadSfx(SFX_KEYS);
  window.removeEventListener('pointerdown', warmUpOnGesture);
  window.removeEventListener('keydown', warmUpOnGesture);
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', warmUpOnGesture, { passive: true });
  window.addEventListener('keydown', warmUpOnGesture, { passive: true });
}

export function playSound(name, opts = {}) {
  if (!getSettings().sfxEnabled) return;
  const def = SFX_CATALOG[name];
  if (!def) return;

  const now = performance.now();
  const cooldown = opts.cooldown ?? def.cooldown ?? 50;
  const prevAt = lastPlayedAt.get(name) ?? 0;
  if (!opts.force && now - prevAt < cooldown) return;
  lastPlayedAt.set(name, now);

  const file = typeof opts.variant === 'number'
    ? def.files[opts.variant % def.files.length]
    : pickVariant(name, def.files);
  const volume = (opts.volume ?? def.volume) * (opts.volumeScale ?? 1);
  const rate = opts.rate ?? (opts.pitch ?? randomInRange(def.pitch ?? [0.96, 1.04]));

  const ctx = getAudioContext();
  const bus = getMasterBus();
  const buf = bufferCache.get(file);
  if (ctx && bus && buf) {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(rate, ctx.currentTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(volume, ctx.currentTime);
    src.connect(g);
    g.connect(bus);
    src.start(ctx.currentTime);
    return;
  }

  // Trigger async decode for next play and play immediately via HTMLAudio fallback
  decodeFile(file);
  playHtmlFallback(file, volume, rate);
}

// Warm wooden marimba / celesta note for melodic steps (bubbles, xylophone, spelling, climbing rope)
const SCALE_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];

export function playMusicalNote(index = 0) {
  if (!getSettings().sfxEnabled) return;
  const ctx = getAudioContext();
  const bus = getMasterBus();
  if (!ctx || !bus) return;
  const now = ctx.currentTime;
  const freq = SCALE_NOTES[Math.abs(Math.floor(index)) % SCALE_NOTES.length];

  // Fundamental warm marimba tone
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  const gain2 = ctx.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);
  gain1.gain.setValueAtTime(0.001, now);
  gain1.gain.exponentialRampToValueAtTime(0.20, now + 0.012);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

  // Soft wooden overtone (4th harmonic decay like a real marimba bar)
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 3.98, now);
  gain2.gain.setValueAtTime(0.001, now);
  gain2.gain.exponentialRampToValueAtTime(0.055, now + 0.006);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

  osc1.connect(gain1);
  osc2.connect(gain2);
  gain1.connect(bus);
  gain2.connect(bus);
  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.45);
  osc2.stop(now + 0.11);
}

// Semantic helpers — all backed by curated real CC0 SFX (with sfxEnabled enforced!)
export function playSparkleChime() {
  playSound('magia');
}

export function playElevatorDing() {
  playSound('ascensor');
}

export function playHamsterSqueak() {
  playSound('hamster');
}

export function playBeeBuzz() {
  playSound('abeja');
}

export function playDrumBeat() {
  playSound('tambor');
}

export function playDinoHonk() {
  playSound('auto');
}

export function playPopcornPop() {
  playSound('palomitas');
}

export function playSpringBoing() {
  playSound('boing');
}

export function playGumballPop() {
  playSound('dulces');
}

export function playRainbowGlissando() {
  playSound('arcoiris');
}

export function playRetroArcade() {
  playSound('arcade');
}

export function playLullabyBell() {
  playSound('cuna');
}

export function playDoorbellBark() {
  playSound('timbre');
  setTimeout(() => playSound('ladrido', { volumeScale: 0.92 }), 170);
}

// ===== BESPOKE HOUSE OBJECT SOUND HELPERS (CURATED CC0 SFX + MUSICAL FLOURISHES VIA MASTER BUS) =====
function playMelodyNotes(notes, type = 'sine', peak = 0.12) {
  if (!getSettings().sfxEnabled) return;
  const ctx = getAudioContext();
  const bus = getMasterBus();
  if (!ctx || !bus) return;
  const now = ctx.currentTime;
  notes.forEach(([freq, offset, dur = 0.24]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    const st = now + offset;
    osc.frequency.setValueAtTime(freq, st);
    gain.gain.setValueAtTime(0.001, st);
    gain.gain.exponentialRampToValueAtTime(peak, st + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, st + dur);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(st);
    osc.stop(st + dur + 0.03);
  });
}

export function playSizzleWaffle() {
  playSound('cocina');
  playMelodyNotes([[1046.5, 0.24, 0.34], [1318.5, 0.34, 0.42]], 'sine', 0.12);
}

export function playWaterPour() {
  playSound('agua-regar');
  playMelodyNotes([[659.25, 0.12, 0.16], [783.99, 0.22, 0.16], [1046.5, 0.32, 0.24]], 'sine', 0.09);
}

export function playMagicWand() {
  playSound('magia');
  playMelodyNotes([
    [783.99, 0.00, 0.24], [987.77, 0.05, 0.24], [1174.66, 0.10, 0.26],
    [1318.5, 0.15, 0.28], [1567.98, 0.20, 0.36],
  ], 'sine', 0.09);
}

export function playCameraFlash() {
  playSound('interruptor', { rate: 1.25 });
  playMelodyNotes([[880, 0.04, 0.24], [1108.73, 0.09, 0.26], [1318.5, 0.14, 0.32]], 'triangle', 0.09);
}

export function playDJGroove(genreIdx = 0) {
  playSound('dj');
  const riffs = [
    [[523.25, 0.00], [659.25, 0.11], [783.99, 0.22], [1046.5, 0.33], [880, 0.44]],
    [[587.33, 0.00], [739.99, 0.11], [880, 0.22], [1174.66, 0.33], [987.77, 0.44]],
    [[440, 0.00], [523.25, 0.10], [659.25, 0.20], [587.33, 0.30], [880, 0.40]],
    [[659.25, 0.00], [783.99, 0.10], [880, 0.20], [1046.5, 0.30], [1318.5, 0.40]],
  ];
  playMelodyNotes(riffs[genreIdx % riffs.length].map(([f, t]) => [f, t, 0.20]), 'triangle', 0.11);
}

export function playBongoRhythm(patternIdx = 0) {
  playSound('tambor', { variant: patternIdx % 3 });
  setTimeout(() => playSound('tambor', { variant: (patternIdx + 1) % 3, rate: 1.12, force: true }), 130);
  setTimeout(() => playSound('tambor', { variant: (patternIdx + 2) % 3, rate: 0.94, force: true }), 260);
}

export function playFridgeWhoosh() {
  playSound('nevera');
  playMelodyNotes([[880, 0.08, 0.24], [1174.66, 0.17, 0.30]], 'sine', 0.09);
}

export function playPowerUp(modeIdx = 0) {
  playSound('arcade', { variant: modeIdx % 3 });
  const scales = [
    [523.25, 659.25, 783.99, 1046.5, 1318.5],
    [440, 554.37, 659.25, 880, 1108.73],
    [587.33, 739.99, 880, 1174.66, 1479.98],
    [523.25, 587.33, 659.25, 783.99, 1046.5],
  ];
  const notes = scales[modeIdx % scales.length].map((f, i) => [f, i * 0.055, 0.14]);
  playMelodyNotes(notes, 'triangle', 0.10);
}

export function playRocketLaunch() {
  playSound('soplo', { rate: 1.18 });
  playMelodyNotes([[330, 0.00, 0.14], [493.88, 0.08, 0.16], [739.99, 0.16, 0.20], [1108.73, 0.24, 0.32]], 'triangle', 0.10);
}

export function playTrophyFanfare(level = 1) {
  playSound('logro');
  const seq = level >= 4
    ? [[523.25, 0.00, 0.18], [659.25, 0.09, 0.18], [783.99, 0.18, 0.18], [1046.5, 0.27, 0.22], [1318.5, 0.36, 0.24], [1567.98, 0.45, 0.50]]
    : [[523.25, 0.00, 0.18], [659.25, 0.09, 0.18], [783.99, 0.18, 0.18], [1046.5, 0.28, 0.44]];
  playMelodyNotes(seq, 'triangle', 0.12);
}

export function playSkatingRoll() {
  playSound('patineta');
}

export function playCrayonScribble() {
  playSound('crayones');
}

export function playBubbleStream() {
  playSound('burbujas');
}

export function playWindBlow() {
  playSound('soplo');
}

export function playRainPitter() {
  playSound('agua-splash', { volumeScale: 0.7 });
  playMelodyNotes([[1046.5, 0.00, 0.14], [1318.5, 0.07, 0.14], [1174.66, 0.14, 0.14], [1567.98, 0.21, 0.20]], 'sine', 0.08);
}

export function playCrunchPop() {
  playSound('comer');
  playSound('pop', { rate: 1.15, volumeScale: 0.72 });
}

export function playChristmasChime(variant = 'bells') {
  if (!getSettings().sfxEnabled) return;
  const ctx = getAudioContext();
  const bus = getMasterBus();
  if (!ctx || !bus) return;
  const now = ctx.currentTime;
  // Melodía festiva corta estilo campanitas navideñas (Mi-Mi-Mi, Mi-Sol-Do-Re-Mi!)
  const notes = variant === 'finale'
    ? [
        [659.25, 0.00], [659.25, 0.16], [659.25, 0.32],
        [659.25, 0.56], [783.99, 0.72], [523.25, 0.88], [587.33, 1.04], [659.25, 1.20],
        [1046.5, 1.48],
      ]
    : [
        [783.99, 0.00], [987.77, 0.11], [1174.66, 0.22], [1567.98, 0.34],
      ];

  notes.forEach(([freq, offset]) => {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc2.type = 'triangle';
    const st = now + offset;
    osc.frequency.setValueAtTime(freq, st);
    osc2.frequency.setValueAtTime(freq * 2, st);
    gain.gain.setValueAtTime(0.001, st);
    gain.gain.exponentialRampToValueAtTime(0.14, st + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, st + 0.52);
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;
    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(bus);
    osc.start(st);
    osc2.start(st);
    osc.stop(st + 0.55);
    osc2.stop(st + 0.55);
  });
}

// ===== SAMPLED CHARACTER VOICE REACTIONS (assets/sonidos/voces/voces.json) =====
let voiceManifest = null;
let activeVoiceClip = null;
const lastVoiceIdx = new Map();

// Fallback personality sounds when a character has no sampled episode clips yet
const CHARACTER_FALLBACK_SFX = {
  doozie:          { sfx: 'risa', rate: 1.02 },
  puggie:          { sfx: 'ladrido', rate: 0.96 },
  juntos:          { sfx: 'risa', rate: 1.05 },
  cremita:         { sfx: 'ladrido', rate: 1.16 },
  perricaja:       { sfx: 'ladrido', rate: 1.08 },
  ensueno:         { sfx: 'cuna', rate: 1.04 },
  'brillo-de-mar': { sfx: 'burbujas', rate: 1.06 },
  musican:         { sfx: 'dj', rate: 1.02 },
  pixelin:         { sfx: 'arcade', rate: 1.06 },
  'hada-canina':   { sfx: 'mariposa', rate: 1.05 },
  cruton:          { sfx: 'ladrido', rate: 1.24 },
};

async function loadVoiceManifest() {
  try {
    const res = await fetch(asset('sonidos/voces/voces.json'));
    if (!res.ok) return;
    voiceManifest = await res.json();
  } catch { /* offline / file:// fallback ok */ }
}
loadVoiceManifest();

export function stopCharacterVoice() {
  if (!activeVoiceClip) return;
  try {
    activeVoiceClip.onended = null;
    activeVoiceClip.onerror = null;
    activeVoiceClip.pause();
    activeVoiceClip.currentTime = 0;
  } catch { /* noop */ }
  activeVoiceClip = null;
}

export function hasCharacterVoice(characterId, category = 'saludo') {
  const list = voiceManifest?.personajes?.[characterId]?.[category];
  return Array.isArray(list) && list.length > 0;
}

export function playCharacterVoice(characterId, category = 'saludo', { onEnd, volume = 0.92 } = {}) {
  if (!getSettings().voiceEnabled) return false;
  const charMap = voiceManifest?.personajes?.[characterId];
  const list = charMap?.[category]?.length
    ? charMap[category]
    : (charMap?.saludo?.length ? charMap.saludo : null);
  if (!list || !list.length) return false;

  const key = `${characterId}:${category}`;
  const prev = lastVoiceIdx.get(key) ?? -1;
  let idx = Math.floor(Math.random() * list.length);
  if (list.length > 1 && idx === prev) idx = (idx + 1) % list.length;
  lastVoiceIdx.set(key, idx);

  stopCharacterVoice();
  const clip = new Audio(asset(`sonidos/voces/${list[idx]}`));
  clip.volume = volume;
  activeVoiceClip = clip;
  clip.onended = () => {
    if (activeVoiceClip === clip) activeVoiceClip = null;
    if (onEnd) onEnd();
  };
  clip.onerror = () => {
    if (activeVoiceClip === clip) activeVoiceClip = null;
    if (onEnd) onEnd();
  };
  clip.play().catch(() => {
    if (activeVoiceClip === clip) activeVoiceClip = null;
    if (onEnd) onEnd();
  });
  return true;
}

/**
 * Plays a short character reaction (sampled episode/welcome voice clip if available,
 * otherwise a personality-tuned sound like a cute bark, giggle, chime, or scratch).
 * Returns true if a real voice clip was played.
 */
export function playCharacterReaction(characterId, category = 'saludo', { onEnd } = {}) {
  if (playCharacterVoice(characterId, category, { onEnd })) {
    return true;
  }
  const fb = CHARACTER_FALLBACK_SFX[characterId] || { sfx: 'ladrido', rate: 1.05 };
  playSound(fb.sfx, { rate: fb.rate * (0.96 + Math.random() * 0.08) });
  if (onEnd) setTimeout(onEnd, 360);
  return false;
}

// Offline-only Spanish speech (local device voices or native Android TTS plugin).
const preferredSpeechLangs = ['es-mx', 'es-us', 'es-419'];
const nativeVoice = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.registerPlugin('Voz') : null;
let spanishVoice = null;
let voiceReady = false;
let lastSpoken = '';
let onVoiceReadyChange = null;
let pendingSpeechTimer = null;

function setVoiceReady(ready) {
  voiceReady = ready;
  if (onVoiceReadyChange) onVoiceReadyChange(ready);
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

export function initVoice(onReadyChange) {
  onVoiceReadyChange = onReadyChange;
  if (nativeVoice) {
    nativeVoice.addListener('lista', ({ disponible }) => setVoiceReady(disponible));
    nativeVoice.disponible().then(({ disponible }) => setVoiceReady(disponible));
  } else {
    chooseVoice();
    if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', chooseVoice);
  }
}

export function say(text, { delayMs = 0 } = {}) {
  lastSpoken = text;
  if (pendingSpeechTimer) {
    clearTimeout(pendingSpeechTimer);
    pendingSpeechTimer = null;
  }
  if (!getSettings().voiceEnabled) return;
  if (!voiceReady) return;
  const runSpeak = () => {
    pendingSpeechTimer = null;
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
  };
  if (delayMs > 0) {
    pendingSpeechTimer = setTimeout(runSpeak, delayMs);
  } else {
    runSpeak();
  }
}

export function speakWithEnd(text, onDone, fallbackMs = 4500) {
  lastSpoken = text;
  let finished = false;
  const done = () => {
    if (finished) return;
    finished = true;
    if (onDone) onDone();
  };
  if (!getSettings().voiceEnabled || !voiceReady) {
    setTimeout(done, fallbackMs);
    return () => { finished = true; };
  }
  if (nativeVoice) {
    nativeVoice.hablar({ texto: text });
    const t = setTimeout(done, fallbackMs);
    return () => { finished = true; clearTimeout(t); };
  }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = spanishVoice;
  utterance.lang = spanishVoice.lang;
  utterance.rate = 0.92;
  utterance.pitch = 1.12;
  const safety = setTimeout(done, fallbackMs + 2500);
  utterance.onend = () => { clearTimeout(safety); done(); };
  utterance.onerror = () => { clearTimeout(safety); done(); };
  speechSynthesis.speak(utterance);
  return () => {
    finished = true;
    clearTimeout(safety);
    try { speechSynthesis.cancel(); } catch { /* noop */ }
  };
}

export function getLastSpoken() {
  return lastSpoken;
}
