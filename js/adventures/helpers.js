/** helpers.js – Kurzschreibweisen für Abenteuer-Dateien. */
/** Dialogzeile. audio später z. B. 'assets/audio/paris-01.mp3'. */
export const say = (speaker, text, extra = {}) => ({ speaker, text, audio: null, ...extra });
/** Figur auf der Bühne: x,y in Bruchteilen (0..1); vx = Laufgeschwindigkeit in Bühnenbreiten pro Sekunde. */
export const actor = (key, x, y, extra = {}) => ({ key, x, y, ...extra });
