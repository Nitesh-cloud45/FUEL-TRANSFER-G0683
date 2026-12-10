const PROGRESS_KEY = "fuel-transfer-g0683.progress.v1";
const SETTINGS_KEY = "fuel-transfer-g0683.settings.v1";
const fallback = new Map();
let storageWarningShown = false;

function warnStorage(error) {
  if (storageWarningShown) return;
  storageWarningShown = true;
  console.warn("Local progress storage is unavailable; changes will last for this session.", error);
}

function getStorage() {
  try {
    return globalThis.localStorage;
  } catch (error) {
    warnStorage(error);
    return null;
  }
}

function read(key, defaultValue) {
  const storage = getStorage();
  if (!storage) return fallback.get(key) ?? defaultValue;
  try {
    const raw = storage.getItem(key);
    if (raw === null) return defaultValue;
    return JSON.parse(raw);
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.warn(`Ignoring invalid saved game data for ${key}.`, error);
      return defaultValue;
    }
    warnStorage(error);
    return fallback.get(key) ?? defaultValue;
  }
}

function write(key, value) {
  fallback.set(key, value);
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    warnStorage(error);
    return false;
  }
}

export function loadProgress() {
  const saved = read(PROGRESS_KEY, {});
  const highestUnlockedLevel = Number.isInteger(saved?.highestUnlockedLevel)
    ? Math.max(1, Math.min(5, saved.highestUnlockedLevel))
    : 1;
  const completedLevels = Array.isArray(saved?.completedLevels)
    ? [...new Set(saved.completedLevels.filter((id) => Number.isInteger(id) && id >= 1 && id <= 5))]
    : [];
  const rawScores = saved?.scores && typeof saved.scores === "object" ? saved.scores : {};
  const scores = Object.fromEntries(
    Object.entries(rawScores)
      .filter(([id, score]) => Number.isInteger(Number(id)) && Number(id) >= 1 && Number(id) <= 5
        && Number.isFinite(score) && score >= 0)
      .map(([id, score]) => [id, score]),
  );
  return { highestUnlockedLevel, completedLevels, scores };
}

export function saveProgress(progress) {
  return write(PROGRESS_KEY, progress);
}

export function loadSettings() {
  const saved = read(SETTINGS_KEY, {});
  const sensitivity = Number(saved?.sensitivity);
  const volume = Number(saved?.volume);
  return {
    sensitivity: Number.isFinite(sensitivity) ? Math.max(0.5, Math.min(1.5, sensitivity)) : 1,
    reducedMotion: saved?.reducedMotion === true,
    volume: Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.7,
    muted: saved?.muted === true,
    musicEnabled: saved?.musicEnabled !== false,
  };
}

export function saveSettings(settings) {
  const sensitivity = Number(settings.sensitivity);
  const volume = Number(settings.volume);
  return write(SETTINGS_KEY, {
    sensitivity: Number.isFinite(sensitivity) ? Math.max(0.5, Math.min(1.5, sensitivity)) : 1,
    reducedMotion: settings.reducedMotion === true,
    volume: Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.7,
    muted: settings.muted === true,
    musicEnabled: settings.musicEnabled !== false,
  });
}