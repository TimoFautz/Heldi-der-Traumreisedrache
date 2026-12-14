/**
 * Boss.js – Zweck: BASISKLASSE für Bossgegner (ein Enemy mit Phasen und Lebensleiste).
 * Phasen als Daten (static defaults.phases): die aktive Phase ist die mit dem kleinsten `hpBelow`, das noch ≥ Lebensanteil ist.
 * Jede Phase listet Verhalten aus bossBehaviors.js (chase, teleport, summon, …). Weitere Phasen/Angriffe = nur Daten bzw. neue Bausteine.
 * Ab `triggerRange` zu Heldi ist der Kampf aktiv (`engaged`) und das HUD zeigt die Lebensleiste. Kontaktschaden kommt aus der Enemy-Basis.
 * Level-Optionen am Gegner: arenaMin / arenaMax (Teleport-/Beschwörungsgrenzen, Standard = ganze Welt).
 */
import { Enemy } from './Enemy.js';
import { BOSS_BEHAVIORS } from './bossBehaviors.js';

export class Boss extends Enemy {
  static defaults = { ...Enemy.defaults, boss: true, name: 'BOSS', hp: 10, damage: 2, stompable: false, hitCooldown: 0.2, triggerRange: 750,
                      phases: [{ hpBelow: 1, behaviors: [{ type: 'chase' }] }] };
  constructor(def) {
    super(def); this.isBoss = true; this.engaged = false; this.phaseIdx = -1; this.states = []; this.blink = 0; this.spawnY = def.y;
    this.arenaMin = def.arenaMin ?? 0; this.arenaMax = def.arenaMax ?? 1e9;
  }
  /** aktive Phase (Index) anhand der Lebenspunkte */
  phaseIndex() {
    const f = this.hp / this.maxHp, ph = this.D.phases; let best = 0;
    ph.forEach((p, i) => { if (f <= p.hpBelow && p.hpBelow <= ph[best].hpBelow) best = i; });
    return best;
  }
  behave(dt, g) {
    this.arenaMax = Math.min(this.arenaMax, g.world); this.blink = Math.max(0, this.blink);
    const p = g.player;
    if (!this.engaged) { if (Math.abs(p.x - this.x) < this.D.triggerRange) this.engaged = true; else { this.vx = 0; return; } }
    const idx = this.phaseIndex();
    if (idx !== this.phaseIdx) {                                  // neue Phase: Zustände zurücksetzen, Meldung
      this.phaseIdx = idx; this.states = []; const ph = this.D.phases[idx]; if (ph.message) g.cb.onHint(ph.message);
    }
    this.D.phases[idx].behaviors.forEach((cfg, i) => BOSS_BEHAVIORS[cfg.type].update(this, dt, g, cfg, this.states[i] || (this.states[i] = {})));
  }
  hurt(n) { if (!this.engaged) this.engaged = true; return super.hurt(n); }
  draw(ctx) { if (this.blink > 0) ctx.globalAlpha = Math.floor(performance.now() / 70) % 2 ? 0.15 : 0.6; super.draw(ctx); ctx.globalAlpha = 1; }
}
