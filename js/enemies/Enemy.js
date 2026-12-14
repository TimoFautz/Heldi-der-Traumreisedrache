/**
 * Enemy.js – Zweck: BASISKLASSE aller Gegner. Zentral: Position/Größe, Physik (physics.js), Lebenspunkte, Schaden, Blinken.
 * Eigenes Verhalten steckt nur in behave(dt, g) (setzt this.vx / this.vy). Kennwerte stehen in `static defaults`.
 * Gegner verursachen Schaden (`damage`) bei Berührung – außer sie sind stompable und Heldi trifft von oben.
 * FERNKAMPF (für jeden Gegnertyp, per Leveldaten): { canShoot: true, shootCooldown: 3000 (ms), projectile?: 'slimeProjectile' }
 * Ablauf: Heldi in Reichweite erkennen → kurz zielen (stehen bleiben, '❗') → Projektil abfeuern → Abklingzeit.
 */
import { Entity } from '../entities.js';
import { stepBody } from '../physics.js';
import { Assets } from '../assets.js';
import { PLAYER_CONFIG as C } from '../config.js';
import { projectileRegistry } from '../projectiles/index.js';

export class Enemy extends Entity {
  /** key = Asset-Key, hp = Lebenspunkte, damage = Schaden an Heldi, speed = Grundtempo (px/s), stompable = von oben besiegbar, range = Standard-Patrouille (px) */
  static defaults = { key: 'boggart', label: 'Boggart', color: '#c0392b', w: 40, h: 40, hp: 1, damage: 1, speed: 100, stompable: true, physics: true, range: 192, hitCooldown: 0.5,
                      canShoot: false, shootCooldown: 3000, projectile: 'slimeProjectile', shootRange: 420, aimTime: 0.7 };
  constructor(def) {
    const D = new.target.defaults;
    super(def.x, def.y, D.w, D.h, D.key);
    Object.assign(this, { D, def, type: def.type || 'boggart', hp: D.hp, maxHp: D.hp, damage: D.damage, speed: D.speed, stompable: D.stompable, physics: D.physics,
      canShoot: def.canShoot ?? D.canShoot, shootCooldown: (def.shootCooldown ?? D.shootCooldown) / 1000, projectile: def.projectile || D.projectile,
      shootT: (def.shootCooldown ?? D.shootCooldown) / 2000, aimT: 0,                         // erster Schuss nach der halben Abklingzeit
      vx: 0, vy: 0, dir: 1, onGround: false, blockedX: false, dead: false, invuln: 0,
      min: def.min ?? def.x, max: def.max ?? def.x + (def.range ?? D.range) });
  }
  /** Verhalten (Unterklassen): setzt vx (px/s, Richtung inklusive) und ggf. vy (Sprung). */
  behave(dt, g) {}
  update(dt, g) {
    this.invuln = Math.max(0, this.invuln - dt);
    this.behave(dt, g);
    if (this.canShoot) this.shootLogic(dt, g);
    if (this.physics) stepBody(this, dt, this.vx * g.mods.enemy, g.solids, g.groundY, g.world, C.gravity, C.maxFallSpeed);
  }
  /** Fernkampf: erkennen → zielen → schießen → Abklingzeit. */
  shootLogic(dt, g) {
    const p = g.player; this.shootT = Math.max(0, this.shootT - dt);
    if (this.aimT > 0) {                                     // zielt: bleibt stehen, schaut zu Heldi
      this.vx = 0; this.dir = p.x > this.x ? 1 : -1; this.aimT -= dt;
      if (this.aimT <= 0) { this.fire(g); this.shootT = this.shootCooldown; }
      return;
    }
    const dx = p.x + p.w / 2 - (this.x + this.w / 2), dy = p.y + p.h / 2 - (this.y + this.h / 2), R = this.D.shootRange;
    if (this.shootT <= 0 && Math.abs(dx) <= R && Math.abs(dy) <= R * 0.6 && !g.finished) this.aimT = this.D.aimTime;
  }
  /** Projektil auf Heldis Position abfeuern (Flugbahn berücksichtigt die Schwerkraft des Projektils). */
  fire(g) {
    const def = projectileRegistry.get(this.projectile); if (!def) return;
    const p = g.player, sx = this.x + this.w / 2 - def.w / 2, sy = this.y + this.h * 0.35 - def.h / 2;
    const dx = p.x + p.w / 2 - def.w / 2 - sx, dy = p.y + p.h / 2 - def.h / 2 - sy, t = Math.max(0.15, Math.hypot(dx, dy) / def.speed);
    g.spawnProjectile(def, { x: sx, y: sy, vx: dx / t, vy: dy / t - 0.5 * def.gravity * t });
  }
  /** Schaden nehmen (z. B. Stomp). @returns {boolean} true, wenn der Treffer zählte */
  hurt(n = 1) {
    if (this.invuln > 0) return false;
    this.hp -= n; this.invuln = this.D.hitCooldown; if (this.hp <= 0) this.dead = true; return true;
  }
  draw(ctx) {
    if (this.aimT > 0) { ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.fillText('❗', this.x + this.w / 2, this.y - 6); ctx.textAlign = 'left'; }   // Warnzeichen beim Zielen
    if (this.invuln > 0) ctx.globalAlpha = Math.floor(this.invuln * 12) % 2 ? 0.4 : 1; super.draw(ctx); ctx.globalAlpha = 1; }
}
