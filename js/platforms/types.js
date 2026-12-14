/**
 * types.js – Zweck: die mitgelieferten Plattformtypen (alle nur Daten + kleines Verhalten, keine Level-Sonderfälle).
 *   solid       normale feste Plattform (Wand/Boden: blockiert von allen Seiten)
 *   oneWay      von unten durchlässig, von oben fest (wie bei Mario)
 *   breakable   zerbricht `breakDelay` s nach dem Betreten, kommt nach `respawnTime` s wieder (0 = nie; Softlock-Schutz)
 *   moving      folgt einem Pfad (path = Punkte der linken oberen Ecke) mit `speed`
 *   auto        pendelt selbstständig (axis 'x'|'y', distance, speed)
 *   pushable    reagiert auf eine FÄHIGKEIT (requires, Standard 'grow'): wird von Heldi unter ihr nach oben gedrückt (pushHeight) und bleibt oben
 */
import { Platform } from './Platform.js';

export class SolidPlatform extends Platform { static color = '#8a5a2b'; }
export class OneWayPlatform extends Platform { static color = '#c49a6c'; constructor(def) { super(def); this.oneWay = true; } }

export class BreakablePlatform extends Platform {
  static color = '#d9822b';
  static props = [{ key: 'breakDelay', label: 'Zerbricht nach (s)', type: 'number', def: 1 }, { key: 'respawnTime', label: 'Wieder da nach (s, 0 = nie)', type: 'number', def: 4 }];
  constructor(def) { super(def); this.breakDelay = def.breakDelay ?? 1; this.respawnTime = def.respawnTime ?? 4; this.stand = -1; this.gone = 0; }
  onStand() { if (this.stand < 0) this.stand = this.breakDelay; }
  update(dt, g) {
    if (this.active && this.stand >= 0) { this.stand -= dt; if (this.stand <= 0) { this.active = false; this.gone = this.respawnTime; } }
    else if (!this.active && this.respawnTime > 0) {                      // kommt wieder (nicht, solange Heldi genau dort steht)
      this.gone -= dt; const p = g.player;
      if (this.gone <= 0 && !(p.x < this.x + this.w && p.x + p.w > this.x && p.y < this.y + this.h && p.y + p.h > this.y)) { this.active = true; this.stand = -1; }
    }
  }
  draw(ctx) {
    ctx.save(); if (this.stand >= 0) ctx.translate(Math.sin(performance.now() / 25) * 1.5, 0);   // wackelt kurz vor dem Zerbrechen
    super.draw(ctx); ctx.restore();
  }
  decorate(ctx) { ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = this.x + 14; x < this.x + this.w; x += 28) { ctx.moveTo(x, this.y); ctx.lineTo(x - 6, this.y + this.h / 2); ctx.lineTo(x + 4, this.y + this.h); } ctx.stroke(); }
  snapshot() { return { ...super.snapshot(), stand: this.stand, gone: this.gone }; }
  restore(s) { super.restore(s); this.stand = s.stand; this.gone = s.gone; }
}

export class MovingPlatform extends Platform {
  static color = '#5c9bd6';
  static props = [{ key: 'speed', label: 'Tempo (px/s)', type: 'number', def: 80 }, { key: 'path', label: 'Pfad "x,y; x,y"', type: 'path', def: '' }];
  constructor(def) {
    super(def); this.speed = def.speed ?? 80;
    this.path = def.path && def.path.length >= 2 ? def.path : [{ x: this.x0, y: this.y0 }, { x: this.x0 + 200, y: this.y0 }];   // Standard: 200 px nach rechts
    this.i = 0; this.dir = 1;
  }
  update(dt) {
    const t = this.path[this.i + this.dir]; if (!t) return;
    const vx = t.x - this.x, vy = t.y - this.y, d = Math.hypot(vx, vy), step = Math.min(this.speed * dt, d);
    this.dx = d ? vx / d * step : 0; this.dy = d ? vy / d * step : 0; this.x += this.dx; this.y += this.dy;
    if (step >= d - 1e-6) { this.i += this.dir; if (!this.path[this.i + this.dir]) this.dir *= -1; }      // Ende erreicht: umkehren (hin und her)
  }
  snapshot() { return { ...super.snapshot(), i: this.i, dir: this.dir }; }
  restore(s) { super.restore(s); this.i = s.i; this.dir = s.dir; }
}
export class AutoPlatform extends MovingPlatform {
  static color = '#4db6ac';
  static props = [{ key: 'speed', label: 'Tempo (px/s)', type: 'number', def: 80 }, { key: 'axis', label: 'Richtung', type: 'select', options: ['x', 'y'], def: 'x' }, { key: 'distance', label: 'Strecke (px)', type: 'number', def: 160 }];
  constructor(def) {
    const ax = def.axis || 'x', dist = def.distance ?? 160;
    super({ ...def, path: [{ x: def.x, y: def.y }, { x: def.x + (ax === 'x' ? dist : 0), y: def.y + (ax === 'y' ? dist : 0) }] });
  }
}

export class PushablePlatform extends Platform {
  static color = '#8d9db6';
  static props = [{ key: 'requires', label: 'Benötigte Fähigkeit', type: 'text', def: 'grow' }, { key: 'pushHeight', label: 'Hochgedrückt um (px)', type: 'number', def: 96 }];
  constructor(def) { super(def); this.requires = def.requires || 'grow'; this.pushHeight = def.pushHeight ?? 96; this.pushSpeed = def.pushSpeed ?? 140; this.reach = def.reach ?? 140; this.want = null; }
  /** Wird angestoßen, wenn Heldi die nötige FÄHIGKEIT besitzt und von unten dagegen kommt. */
  trigger() { if (this.want === null) this.want = this.y0 - this.pushHeight; }
  update(dt, g) {
    const p = g.player;
    if (this.want === null && g.hasAbility(this.requires) && p.x < this.x + this.w && p.x + p.w > this.x) {   // Heldi (mit Fähigkeit) steht unter der Platte (bis `reach` px darunter)
      const gap = p.y - (this.y + this.h); if (gap >= -2 && gap <= this.reach) this.trigger();
    }
    this.dy = 0;
    if (this.want !== null && this.y > this.want) { this.dy = -Math.min(this.pushSpeed * dt, this.y - this.want); this.y += this.dy; }
  }
  decorate(ctx) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⬆', this.x + this.w / 2, this.y + this.h / 2 + 6); ctx.textAlign = 'left'; }
  snapshot() { return { ...super.snapshot(), want: this.want }; }
  restore(s) { super.restore(s); this.want = s.want; }
}
