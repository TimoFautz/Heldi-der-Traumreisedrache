/**
 * storage.js – Zweck: Kapselt den Zugriff auf localStorage.
 * Gespeichert: Punkte, freigeschaltete Level, Sterne, Lernfortschritt.
 */
const KEY = 'heldi-save-v1';
const DEFAULT = { score: 0, stars: 0, unlockedLevel: 1, learning: { correct: 0, total: 0 } };

export class Storage {
  /** @returns {object} gespeicherter Spielstand (oder Standardwerte) */
  static load() {
    try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY)) }; }
    catch { return structuredClone(DEFAULT); }
  }
  /** @param {object} data Spielstand speichern */
  static save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* z.B. privater Modus */ }
  }
}
