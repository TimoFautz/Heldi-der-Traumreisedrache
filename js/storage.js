/**
 * storage.js – Zweck: localStorage (Punkte, Sterne, freigeschaltete Level, Lernfortschritt, Einstellungen).
 */
const KEY = 'heldi-save-v2';
const DEFAULT = { score: 0, stars: 0, unlockedLevel: 1, learning: { correct: 0, total: 0 }, settings: { tilt: true } };
export class Storage {
  static defaults() { return structuredClone(DEFAULT); }
  static load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY)) || {};
      return { ...DEFAULT, ...d, learning: { ...DEFAULT.learning, ...d.learning }, settings: { ...DEFAULT.settings, ...d.settings } };
    } catch { return Storage.defaults(); }
  }
  static save(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* z. B. privater Modus */ } }
}
