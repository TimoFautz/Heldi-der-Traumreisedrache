/**
 * types.js – Zweck: die mitgelieferten aktiven Fähigkeiten (alle über Daten im Zauber konfigurierbar).
 *   shoot    Projektil verschießen            { projectile, cooldown }                     (Kampfdrache: Feuerball)
 *   dash     kurzer Schub in Zielrichtung     { speed, duration }                          (Wasserdrache: Wasserschub)
 *   airJump  zusätzlicher Sprung in der Luft  { power }                                    (Winddrache: Luftsprung)
 * Die Wirkungen sind nur im Zustand ACTIVE nutzbar (SpellManager). Größe/Sprint u. Ä. sind keine aktiven Fähigkeiten, sondern passive Effekte der Verwandlung.
 */
import { Ability } from './Ability.js';
import { projectileRegistry } from '../projectiles/index.js';

export class ShootAbility extends Ability {
  canUse() { return this.cooldownT > 0 ? false : (projectileRegistry.has(this.cfg.projectile) ? true : 'Unbekanntes Projektil'); }
  activate(dir) {
    const def = projectileRegistry.get(this.cfg.projectile), p = this.g.player, cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    this.cooldownT = this.cfg.cooldown ?? 0.35;
    this.g.spawnProjectile(def, { x: cx + dir.x * (p.w / 2 + 6) - def.w / 2, y: cy + dir.y * (p.h / 2 + 6) - def.h / 2, vx: dir.x * def.speed, vy: dir.y * def.speed });
  }
  preview(ctx, dir, s) {                                      // Flugbahn (bei Projektilen mit Schwerkraft als Bogen)
    const def = projectileRegistry.get(this.cfg.projectile), p = this.g.player; if (!def) return;
    let x = p.x + p.w / 2, y = p.y + p.h / 2, vx = dir.x * def.speed, vy = dir.y * def.speed; ctx.save(); ctx.fillStyle = '#fff';
    for (let i = 0; i < 9; i++) { for (let k = 0; k < 4; k++) { vy += def.gravity * 0.02 / 4 * 4; x += vx * 0.02; y += vy * 0.02; } ctx.globalAlpha = 1 - i * 0.09; ctx.beginPath(); ctx.arc(x, y, 5 - i * 0.3, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.font = '26px serif'; ctx.textAlign = 'center'; ctx.fillText(this.spell.icon, x, y + 8); ctx.restore();
  }
}
export class DashAbility extends Ability {
  canUse() { return this.g.player.dash ? false : true; }
  activate(dir, s) { const sp = this.cfg.speed * (0.6 + 0.4 * s); this.g.player.dash = { vx: dir.x * sp, vy: dir.y * sp, t: this.cfg.duration ?? 0.25 }; }
  preview(ctx, dir, s) { this.arrow(ctx, dir, (this.cfg.speed * (0.6 + 0.4 * s)) * (this.cfg.duration ?? 0.25), '#4fc3f7'); }
}
export class AirJumpAbility extends Ability {
  canUse() { return this.g.player.onGround ? 'Nur in der Luft!' : (this.cooldownT > 0 ? false : true); }
  activate(dir, s) {
    const p = this.g.player, pw = this.cfg.power * (0.65 + 0.35 * s); this.cooldownT = 0.25;
    p.vy = dir.y * pw; p.boostX = dir.x * pw * 0.9;           // seitlicher Schub klingt langsam ab
  }
  preview(ctx, dir, s) { this.arrow(ctx, dir, 60 + 110 * s, '#b2dfdb'); }
}
