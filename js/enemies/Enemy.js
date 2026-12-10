/**
 * Enemy.js – Zweck: BASISKLASSE aller Gegner. Zentral: Position/Größe, Physik (physics.js), Lebenspunkte, Schaden, Blinken.
 * Eigenes Verhalten steckt nur in behave(dt, g) (setzt this.vx / this.vy). Kennwerte stehen in `static defaults`.
 * Gegner verursachen Schaden (`damage`) bei Berührung – außer sie sind stompable und Heldi trifft von oben.
 */
import { Entity } from '../entities.js';
import { stepBody } from '../physics.js';
import { Assets } from '../assets.js';
import { PLAYER_CONFIG as C } from '../config.js';

export class Enemy extends Entity {
  /** key = Asset-Key, hp = Lebenspunkte, damage = Schaden an Heldi, speed = Grundtempo (px/s), stompable = von oben besiegbar, range = Standard-Patrouille (px) */
  static defaults = { key: 'boggart', label: 'Boggart', color: '#c0392b', w: 40, h: 40, hp: 1, damage: 1, speed: 100, stompable: true, physics: true, range: 192, hitCooldown: 0.5 };
  constructor(def) {
    const D = new.target.defaults;
    super(def.x, def.y, D.w, D.h, D.key);
    Object.assign(this, { D, hp: D.hp, maxHp: D.hp, damage: D.damage, speed: D.speed, stompable: D.stompable, physics: D.physics,
      vx: 0, vy: 0, dir: 1, onGround: false, blockedX: false, dead: false, invuln: 0,
      min: def.min ?? def.x, max: def.max ?? def.x + (def.range ?? D.range) });
  }
  /** Verhalten (Unterklassen): setzt vx (px/s, Richtung inklusive) und ggf. vy (Sprung). */
  behave(dt, g) {}
  update(dt, g) {
    this.invuln = Math.max(0, this.invuln - dt);
    this.behave(dt, g);
    if (this.physics) stepBody(this, dt, this.vx * g.mods.enemy, g.solids, g.groundY, g.world, C.gravity, C.maxFallSpeed);
  }
  /** Schaden nehmen (z. B. Stomp). @returns {boolean} true, wenn der Treffer zählte */
  hurt(n = 1) {
    if (this.invuln > 0) return false;
    this.hp -= n; this.invuln = this.D.hitCooldown; if (this.hp <= 0) this.dead = true; return true;
  }
  draw(ctx) { if (this.invuln > 0) ctx.globalAlpha = Math.floor(this.invuln * 12) % 2 ? 0.4 : 1; super.draw(ctx); ctx.globalAlpha = 1; }
}
