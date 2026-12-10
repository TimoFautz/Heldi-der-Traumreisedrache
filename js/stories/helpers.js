/** helpers.js – Kurzschreibweisen für .story.js-Dateien. */
/** Dialogzeile. audio später z. B. 'assets/audio/paris-01.mp3'. Optional: add:[actor(...)] (zusätzliche Figur nur in dieser Zeile), actors:[actor(...)] (Bühne ersetzen). */
export const say = (speaker, text, extra = {}) => ({ speaker, text, audio: null, ...extra });
/** Figur auf der Bühne: x,y in Bruchteilen (0..1); vx = Laufgeschwindigkeit in Bühnenbreiten pro Sekunde. */
export const actor = (key, x, y, extra = {}) => ({ key, x, y, ...extra });
