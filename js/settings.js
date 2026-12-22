// Configuración local guardada en el dispositivo (localStorage) para mamá y papá
// Sin cuentas, sin internet, 100% privado en la tablet.

const STORAGE_KEY = 'doozie_doghouse_settings_v1';

const DEFAULT_SETTINGS = {
  welcomeEnabled: true,     // Mostrar animación de bienvenida al iniciar
  christmasTheme: true,     // Motivos y diálogos navideños de regalo
  welcomeAlways: false,     // false = solo la primera vez (o tras reiniciar); true = cada vez que se pulse Jugar
  welcomeSeen: false,       // Se marca true tras verla la primera vez
  childName: '',            // Nombre opcional (ej: "Paz") para personalizar el saludo navideño
  voiceEnabled: true,       // Leer diálogos e instrucciones en voz alta
  sfxEnabled: true,         // Efectos de sonido y campanas mágicas
  spellingHints: true,      // Pistas suaves de letras en el juego de deletreo
};

let currentSettings = loadSettings();
const listeners = new Set();

function loadSettings() {
  try {
    const raw = window.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings() {
  try {
    window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(currentSettings));
  } catch {
    // Ignorar errores de cuota/modo privado
  }
}

export function getSettings() {
  return currentSettings;
}

export function updateSettings(patch) {
  currentSettings = { ...currentSettings, ...patch };
  saveSettings();
  listeners.forEach((fn) => {
    try { fn(currentSettings); } catch { /* noop */ }
  });
  return currentSettings;
}

export function onSettingsChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function shouldAutoPlayWelcome() {
  if (!currentSettings.welcomeEnabled) return false;
  if (currentSettings.welcomeAlways) return true;
  return !currentSettings.welcomeSeen;
}

export function markWelcomeSeen() {
  if (!currentSettings.welcomeSeen) {
    updateSettings({ welcomeSeen: true });
  }
}

export function resetWelcomeFirstTime() {
  updateSettings({ welcomeEnabled: true, welcomeSeen: false });
}
