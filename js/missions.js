/**
 * missions.js – Zweck: MISSIONSTYPEN. Die Engine (game.js) kennt keine konkrete Mission, sie ruft nur diese Schnittstelle:
 *   validate(m)        -> Fehlertext | null     Prüfung der Abenteuerdaten
 *   assets(m)          -> [{key, def}]          Grafiken, die die Mission braucht (Platzhalter/echte Bilder)
 *   setup(g, m)        Entitäten der Mission anlegen (g = Game, m = adventure.level.mission)
 *   update(g, dt, m)   pro Physikschritt; ruft g.complete() (Mission erfüllt) bzw. g.hint(text) (Hinweisbanner)
 *   draw(ctx, g, m)    missionsspezifische Objekte zeichnen
 *   hud(g, m)          -> { count, text, go }   Zähler, Auftragstext, hervorheben?
 *
 * NEUEN MISSIONSTYP ergänzen: Objekt mit diesen 6 Funktionen unter einem neuen Namen in MISSIONS eintragen –
 * Engine, Szenen und Abenteuerformat bleiben unverändert. Geplant (noch nicht implementiert): PLANNED.
 */
import { Collectible, Entity, Chaser } from './boggart.js';

export const PLANNED = ['escort', 'deliver', 'repair', 'find', 'activate'];
const pct = g => Math.min(100, Math.round(100 * g.player.x / (g.world - 140)));

export const MISSIONS = {
  /** collect: { type:'collect', item:'cheese', itemLabel:'Käse', amount:5, returnToNpc:true, icon:'🧀', returnText? } */
  collect: {
    validate: m => (m.item && m.amount >= 1) ? null : 'collect braucht item und amount >= 1',
    assets: m => [{ key: m.item, def: { color: m.itemColor || '#ffd93b', label: m.itemLabel || m.item } }],
    setup(g, m) {
      const spots = g.layout.itemSpots, amount = Math.min(m.amount, spots.length);
      g.items = spots.slice(0, amount).map(([x, a]) => new Collectible(x, g.groundY - a - 34, m.item));
      g.collected = 0; g.total = amount;
    },
    update(g, dt, m) {
      for (const c of g.items) if (!c.got && c.hits(g.player)) { c.got = true; g.collected++; g.score += 10; }
      g.items = g.items.filter(c => !c.got);
      const done = g.collected >= g.total;
      if (done && m.returnToNpc === false) return g.complete();           // Ziel ohne Rückkehr zum NPC
      if (g.cd <= 0 && g.npc.hits(g.player)) {                             // NPC berührt
        g.cd = 3;
        if (done) g.complete(); else g.hint(`Es fehlen noch ${g.total - g.collected} ${m.itemLabel || m.item}!`);
      }
    },
    draw(ctx, g) { g.items.forEach(c => c.draw(ctx)); },
    hud(g, m) {
      const done = g.collected >= g.total, label = m.itemLabel || m.item;
      return { count: `${m.icon || '⭐'} ${g.collected}/${g.total}`, go: done,
        text: done ? (m.returnText || `Gehe zurück zu: ${g.adv.level.npc.label}`) : `Sammle ${g.total} ${label}` };
    }
  },
  /** reach: { type:'reach', target:'boggart'|'goal'|'npc', targetKey?, carry?, speed?, goalKey?, text?, icon? } – Berührung des Ziels beendet die Mission */
  reach: {
    validate: m => ['boggart', 'goal', 'npc', 'place'].includes(m.target) ? null : "reach braucht target: 'boggart', 'goal', 'npc' oder 'place'",
    assets: m => [m.carry && { key: m.carry, def: { color: '#ffd54f', label: m.carry } },
                  m.target === 'boggart' && { key: m.targetKey || 'boggart', def: { color: '#c0392b', shape: 'circle', label: 'Boggart' } },
                  (m.target === 'goal' || m.target === 'place') && { key: m.goalKey || 'goal', def: { color: '#fdd835', label: m.goalLabel || 'Ziel' } }].filter(Boolean),
    setup(g, m) {
      const endX = g.world - 140;
      if (m.target === 'boggart') g.target = new Chaser(650, g.groundY, m.targetKey || 'boggart', endX, m.carry, m.speed);
      else if (m.target === 'npc') { g.npc.x = endX; g.target = g.npc; }                       // NPC wartet am Levelende
      else g.target = new Entity(endX, g.groundY - 90, 50, 90, m.goalKey || 'goal');          // Tor / Ort
    },
    update(g, dt) {
      if (g.target.update) g.target.update(dt, g);
      if (g.target.hits(g.player)) g.complete();
    },
    draw(ctx, g) { if (g.target !== g.npc) g.target.draw(ctx); },
    hud(g, m) {
      const text = m.text || { boggart: 'Fange den Boggart!', npc: 'Lauf zum Ziel!' }[m.target] || 'Erreiche das Ziel!';
      return { count: `${m.icon || '📍'} ${pct(g)}%`, text, go: false };
    }
  }
};
