/**
 * Task.js – Zweck: BASISKLASSE aller Lernaufgaben-Typen (Vertrag zwischen Aufgabe und QuestionScene).
 *   static validate(def)    -> Fehlertext | null   Prüfung der Story-Daten (Konsole beim Laden)
 *   static answerText(def)  -> string | null       Text, der in den Story-Dialogen vorkommen sollte (Ableitbarkeits-Prüfung); null = nicht prüfen
 *   static validateAsync(def, ctx) (optional) -> Promise<{errors[],warnings[]}>   Prüfung gegen externe Dateien (z. B. SVG-Karte); ctx.storyText = alle Dialogtexte
 *   mount(ui, done)         Aufgabe aufbauen. ui = { body: Element, feedback(text, kind) }, kind: 'ok' | 'bad' | ''.
 *                           Ist sie gelöst, ruft die Aufgabe done({ firstTry: boolean, attempts: number }) auf.
 *   destroy()               Timer/Listener aufräumen.
 * Künftige Typen (Bild anklicken, Drag & Drop, Reihenfolge, Zuordnen) brauchen nur diese vier Teile.
 */
export class Task {
  static validate(def) { return null; }
  static answerText(def) { return null; }
  constructor(def, ctx) { this.def = def; this.ctx = ctx; this.attempts = 0; this.timers = []; }
  mount(ui, done) { throw new Error('mount() fehlt'); }
  /** Lösung melden (nach kurzer Pause, damit das Feedback gelesen werden kann). */
  solved(done, delay = 1800) { this.timers.push(setTimeout(() => done({ firstTry: this.attempts <= 1, attempts: this.attempts }), delay)); }
  destroy() { this.timers.forEach(clearTimeout); }
}
