/**
 * recharge.js – Zweck: AUFLADEMECHANIKEN für Traumsand (modular, NICHT an die Zauberlogik gekoppelt).
 * Ein Level wählt sie über `recharge: ['sandRespawn', { type: 'enemySand', amount: 10 }]` (Standard: ['sandRespawn']).
 * Eine Mechanik darf (alles optional):
 *   update(g, dt, cfg, st)       pro Physikschritt (cfg = Einstellungen, st = eigener Zustand)
 *   on(event, g, data, cfg)      Ereignisse der Engine: 'enemyDefeated' | 'checkpoint' | (später) 'chestOpened' …
 *   guaranteesRefill: true       garantiert, dass verbrauchter Sand wieder beschaffbar ist (Softlock-Schutz)
 * Neue Mechanik = ein Eintrag hier – Engine, HUD, Zauber und Level bleiben unverändert.
 */
export const RECHARGE = {
  /** Sand erscheint NUR neu, wenn (1) alles eingesammelt, (2) kein Zauber aktiv, (3) kein Zauber bereit – dann nach kurzer Verzögerung vollständig. */
  sandRespawn: {
    guaranteesRefill: true, defaults: { delay: 1.5 },
    update(g, dt, cfg, st) {
      const all = g.sandItems.length > 0 && g.sandItems.every(s => s.got);
      const cond = all && !g.spellMgr.isActive && g.sand < g.spell.cost;       // alles eingesammelt, kein Zauber aktiv, keiner bereit
      st.t = cond ? (st.t || 0) + dt : 0;
      if (st.t >= cfg.delay) { g.respawnSand(); st.t = 0; }
    }
  },
  /** Besiegte Gegner hinterlassen Traumsand. */
  enemySand: { defaults: { amount: 10 }, on(ev, g, data, cfg) { if (ev === 'enemyDefeated') g.addSand(cfg.amount); } },
  /** Ein neu erreichter Checkpoint schenkt Traumsand. */
  checkpointSand: { defaults: { amount: 25 }, on(ev, g, data, cfg) { if (ev === 'checkpoint' && data.first) g.addSand(cfg.amount); } }
};
/** @returns {{type:string}[]} die gewählten Mechaniken eines Levels (Strings oder Objekte mit Einstellungen) */
export const rechargeOf = lv => (lv.recharge || ['sandRespawn']).map(e => typeof e === 'string' ? { type: e } : e);
