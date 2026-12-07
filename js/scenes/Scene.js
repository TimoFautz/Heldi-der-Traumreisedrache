/**
 * Scene.js – Zweck: Basisklasse aller Szenen (Lebenszyklus enter -> run -> exit).
 * Unterklassen überschreiben build(el) (DOM) und start() (Ablauf) und rufen finish(ergebnis) zum Beenden.
 */
export class Scene {
  /** @param {object} ctx gemeinsamer Kontext (save, input, sensors, level, data …) @param {object} [step] Daten aus story.js */
  constructor(ctx, step = {}) { this.ctx = ctx; this.step = step; this.dead = false; }
  async enter(root) { this.el = document.createElement('section'); this.el.className = 'scene'; root.appendChild(this.el); this.build(this.el); }
  build(el) {}
  start() {}
  run() { return new Promise(res => { this.finish = res; this.start(); }); }
  async exit() { this.dead = true; this.el.remove(); }
}
