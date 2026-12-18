/**
 * Ability.js – Zweck: BASISKLASSE der aktiven Magie. Vertrag mit der zentralen Magie-Eingabe (Halten → Ziehen → Loslassen):
 *   static aim = 'direction' | 'instant'   direction: die Ziehrichtung entscheidet (Wirkung zeigt ENTGEGEN der Zugrichtung)
 *                                          instant:   Richtung egal (Größe wechseln, Buff) – Loslassen genügt
 *   activate(direction, strength)          Wirkung ausführen. direction = Einheitsvektor {x, y} der WIRKUNG (Welt = Bildschirm-Ausrichtung),
 *                                          strength = 0..1 (Zuglänge). Die Eingabe wird nur EINMAL zentral verarbeitet (input.js → game.js).
 *   cost()                                 Traumsand-Kosten dieser Nutzung (Standard: spell.cost)
 *   canUse() -> true | Hinweistext         Voraussetzungen (z. B. nur in der Luft)
 *   preview(ctx, dir, strength)            Effektvorschau beim Zielen (Weltkoordinaten, Kamera ist schon angewendet)
 *   label()                                kurzer Text für das HUD (z. B. Form: klein)
 * Zugriff: this.g (Game), this.cfg (Daten aus dem Zauber), this.spell (Zauberdefinition), this.g.player.
 */
export class Ability {
  static aim = 'direction';
  constructor(cfg, g, spell) { this.cfg = cfg; this.g = g; this.spell = spell; this.cooldownT = 0; }
  update(dt) { this.cooldownT = Math.max(0, this.cooldownT - dt); }
  cost() { return this.spell.cost; }
  canUse() { return this.cooldownT > 0 ? false : true; }
  activate(direction, strength) {}
  preview(ctx, dir, strength) { this.arrow(ctx, dir, 50 + 130 * strength); }
  label() { return ''; }
  /** Hilfszeichnung: Richtungspfeil von Heldis Mitte (Länge in Welt-px) */
  arrow(ctx, dir, len, color = '#fff') {
    const p = this.g.player, x0 = p.x + p.w / 2, y0 = p.y + p.h / 2, x1 = x0 + dir.x * len, y1 = y0 + dir.y * len, a = Math.atan2(dir.y, dir.x);
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - 16 * Math.cos(a - 0.4), y1 - 16 * Math.sin(a - 0.4)); ctx.lineTo(x1 - 16 * Math.cos(a + 0.4), y1 - 16 * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill(); ctx.restore();
    return { x: x1, y: y1 };
  }
}
