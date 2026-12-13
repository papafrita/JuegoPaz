export const asset = (path) => `./assets/${path}`;

const soundNames = ['toque', 'pop', 'pegatina', 'mezclar', 'puerta', 'celebracion', 'logro'];
const sounds = new Map(
  soundNames.map((name) => {
    const audio = new Audio(asset(`sonidos/${name}.mp3`));
    audio.preload = 'auto';
    return [name, audio];
  }),
);

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSound(name) {
  const base = sounds.get(name);
  if (!base) return;
  const sound = base.cloneNode();
  sound.volume = name === 'toque' ? 0.45 : 0.72;
  sound.play().catch(() => {});
}

// Gentle offline musical notes for Musican's xylophone, elevator ding, and magic sparkles.
const SCALE_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export function playMusicalNote(index = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const freq = SCALE_NOTES[index % SCALE_NOTES.length];
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.48);
}

export function playSparkleChime() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [659.25, 880, 1046.5].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + i * 0.07;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.38);
  });
}

export function playElevatorDing() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [783.99, 1046.5].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + i * 0.11;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.14, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.45);
  });
}

// Offline-only Spanish speech (local device voices or native Android TTS plugin).
const preferredSpeechLangs = ['es-mx', 'es-us', 'es-419'];
const nativeVoice = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.registerPlugin('Voz') : null;
let spanishVoice = null;
let voiceReady = false;
let lastSpoken = '';
let onVoiceReadyChange = null;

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

export function say(text) {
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

export function getLastSpoken() {
  return lastSpoken;
}
