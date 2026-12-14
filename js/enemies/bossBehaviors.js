/**
 * bossBehaviors.js – Zweck: BAUSTEINE für Bossphasen (Daten + kleine Funktionen). Eine Phase listet Verhaltensweisen:
 *   phases: [{ hpBelow: 0.66, message: '…', behaviors: [{ type: 'teleport', interval: 4 }, { type: 'chase', speed: 60 }] }]
 * Ein Baustein: { update(boss, dt, g, cfg, st) } – cfg = die Angaben der Phase, st = eigener Zustand (bleibt je Phase erhalten).
 * Neues Bossverhalten (Angriff, Flugmuster …) = ein Eintrag hier; Bosse beschreiben ihre Phasen nur noch per Name.
 */
import { enemyRegistry } from './registry.js';

export const BOSS_BEHAVIORS = {
  /** läuft auf Heldi zu */
  chase: { update(b, dt, g, cfg) { const p = g.player, dx = p.x + p.w / 2 - (b.x + b.w / 2); b.dir = dx >= 0 ? 1 : -1; b.vx = Math.abs(dx) > 6 ? b.dir * (cfg.speed ?? b.speed) : 0; } },
  /** verschwindet (Flackern, kurz unverwundbar) und erscheint neben Heldi wieder (abwechselnd links/rechts, innerhalb der Arena) */
  teleport: {
    update(b, dt, g, cfg, st) {
      st.t = (st.t ?? cfg.interval ?? 4) - dt;
      if (st.t > 0) return;
      if (!st.blink) { st.blink = cfg.blink ?? 0.6; b.blink = st.blink; b.vx = 0; }
      st.blink -= dt; b.vx = 0;
      if (st.blink > 0) return;
      const p = g.player, side = (st.side = -(st.side || 1)), lo = b.arenaMin, hi = b.arenaMax - b.w;
      let x = p.x + p.w / 2 + side * (cfg.distance ?? 280) - b.w / 2; if (x < lo || x > hi) x = p.x + p.w / 2 - side * (cfg.distance ?? 280) - b.w / 2;
      b.x = Math.max(lo, Math.min(hi, x)); b.y = b.spawnY; b.vy = 0; b.blink = 0; st.blink = 0; st.t = cfg.interval ?? 4;
    }
  },
  /** setzt zusätzliche Gegner frei (höchstens `max` gleichzeitig) */
  summon: {
    update(b, dt, g, cfg, st) {
      st.t = (st.t ?? (cfg.interval ?? 6) / 2) - dt; if (st.t > 0) return; st.t = cfg.interval ?? 6;
      const type = cfg.enemy || 'boggart', h = enemyRegistry.defaults(type).h, alive = g.enemies.filter(e => e.minion && !e.dead).length;
      for (let i = 0; i < (cfg.count ?? 2) && alive + i < (cfg.max ?? 4); i++) {
        const m = enemyRegistry.create({ type, x: Math.max(b.arenaMin, Math.min(b.arenaMax - 40, b.x + (i % 2 ? 90 : -90) * (1 + (i >> 1)))), y: b.spawnY + b.h - h, range: 160 });
        m.minion = true; g.enemies.push(m);
      }
    }
  }
};
