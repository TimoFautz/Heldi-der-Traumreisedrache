/**
 * Platform.js – Zweck: BASISKLASSE aller Plattformen (Position, Größe, Aktivität, Bewegungsdelta, Zeichnen, Checkpoint-Zustand).
 * Plattformen sind selbst "feste Objekte" für physics.js (x, y, w, h, oneWay) – die Instanz wird direkt als solid verwendet.
 * Hooks für Typen:
 *   update(dt, g)         pro Physikschritt (Bewegung, Timer …); dx/dy = Bewegung in diesem Schritt (trägt stehende Spieler mit)
 *   onStand(p, g, dt)     Heldi steht gerade darauf
 *   props                 (static) Editor-/Level-Eigenschaften dieses Typs: [{ key, label, type, def, options? }]
 * `active: false` = existiert gerade nicht (z. B. zerbrochen) und wird von Kollisionen ausgenommen.
 */
export class Platform {
  static color = '#8a5a2b'; static props = [];
  constructor(def) {
    Object.assign(this, { def, type: def.type || 'solid', x: def.x, y: def.y, w: def.w, h: def.h ?? 32, oneWay: !!def.oneWay, active: true, dx: 0, dy: 0, x0: def.x, y0: def.y });
  }
  update(dt, g) {}
  onStand(p, g, dt) {}
  /** Kollisionsfläche für Projektile/Physik wird über active gesteuert (Game baut solids aus aktiven Plattformen). */
  draw(ctx) { ctx.fillStyle = this.constructor.color; ctx.fillRect(this.x, this.y, this.w, this.h); this.decorate(ctx); }
  decorate(ctx) {}
  snapshot() { return { active: this.active, x: this.x, y: this.y }; }
  restore(s) { this.active = s.active; this.x = s.x; this.y = s.y; }
}
