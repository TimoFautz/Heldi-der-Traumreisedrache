/**
 * missions.js – Zweck: MISSIONSTYPEN. Die Engine (game.js) kennt keine konkrete Mission, sie ruft nur diese Schnittstelle:
 *   validate(m)        -> Fehlertext | null     Prüfung der Abenteuerdaten
 *   assets(m)          -> [{key, def}]          Grafiken, die die Mission braucht (Platzhalter/echte Bilder)
 *   setup(g, m)        Entitäten der Mission anlegen (g = Game, m = adventure.level.mission)
 *   update(g, dt, m)   pro Physikschritt; ruft g.complete() (Mission erfüllt) bzw. g.hint(text) (Hinweisbanner)
 *   draw(ctx, g, m)    missionsspezifische Objekte zeichnen
 *   hud(g, m)          -> { count, text, go }   Zähler, Auftragstext, hervorheben?
 *   snapshot(g) / restore(g, s)  (optional) Missionsfortschritt für Checkpoints speichern/laden
 *
 * NEUEN MISSIONSTYP ergänzen: Objekt mit diesen 6 Funktionen unter einem neuen Namen in MISSIONS eintragen –
 * Engine, Szenen und Abenteuerformat bleiben unverändert. Geplant (noch nicht implementiert): PLANNED.
 */
import { Collectible, Entity } from './entities.js';
import { FleeingBoggart } from './enemies/Boggart.js';
import { enemyRegistry } from './enemies/index.js';

export const PLANNED = ['escort', 'deliver', 'repair', 'find', 'activate'];
const pct = g => Math.min(100, Math.round(100 * g.player.x / g.endX));

export const MISSIONS = {
  /** collect: { type:'collect', item:'cheese', itemLabel:'Käse', amount:5, returnToNpc:true, icon:'🧀', returnText? } */
  collect: {
    label: 'Sammeln (collect)',
    fields: [{ key: 'item', label: 'Objekttyp (Asset-Key)', type: 'text', def: 'cheese' }, { key: 'itemLabel', label: 'Anzeigename', type: 'text', def: 'Käse' },
             { key: 'amount', label: 'Anzahl', type: 'number', def: 5 }, { key: 'returnToNpc', label: 'Zurück zum NPC', type: 'checkbox', def: true },
             { key: 'icon', label: 'Icon', type: 'text', def: '🧀' }, { key: 'returnText', label: 'Rückkehr-Text', type: 'text', def: 'Gehe zurück zum Händler!' }],
    requires: m => m.returnToNpc === false ? [] : ['npc'],                       // Editor: nötige Objekttypen
    editorCheck: (model, m) => { const n = model.objects.filter(o => o.type === 'item' && o.itemType === m.item).length;
      return n < m.amount ? [`Nur ${n} von ${m.amount} ${m.itemLabel || m.item} platziert.`] : []; },
    validate: m => (m.item && m.amount >= 1) ? null : 'collect braucht item und amount >= 1',
    assets: m => [{ key: m.item, def: { color: m.itemColor || '#ffd93b', label: m.itemLabel || m.item } }],
    setup(g, m) {
      const list = g.S.items.filter(i => i.type === m.item), amount = Math.min(m.amount, list.length);
      g.items = list.slice(0, amount).map(i => new Collectible(i.x, i.y, m.item));
      g.collected = 0; g.total = amount;
    },
    update(g, dt, m) {
      for (const c of g.items) if (!c.got && c.hits(g.player)) { c.got = true; g.collected++; g.score += 10; }
      const done = g.collected >= g.total;
      if (done && m.returnToNpc === false) return g.complete();           // Ziel ohne Rückkehr zum NPC
      if (g.cd <= 0 && g.npc.hits(g.player)) {                             // NPC berührt
        g.cd = 3;
        if (done) g.complete(); else g.hint(`Es fehlen noch ${g.total - g.collected} ${m.itemLabel || m.item}!`);
      }
    },
    draw(ctx, g) { g.items.filter(c => !c.got).forEach(c => c.draw(ctx)); },
    /** Checkpoint-Speicher: welche Missionsobjekte sind schon eingesammelt? */
    snapshot: g => ({ got: g.items.map(c => !!c.got) }),
    restore(g, s) { g.items.forEach((c, i) => { c.got = !!s.got[i]; }); g.collected = g.items.filter(c => c.got).length; },
    hud(g, m) {
      const done = g.collected >= g.total, label = m.itemLabel || m.item;
      return { count: `${m.icon || '⭐'} ${g.collected}/${g.total}`, go: done,
        text: done ? (m.returnText || `Gehe zurück zu: ${g.S.npc ? g.S.npc.label : 'NPC'}`) : `Sammle ${g.total} ${label}` };
    }
  },
  /** reach: { type:'reach', target:'boggart'|'goal'|'npc', targetKey?, carry?, speed?, goalKey?, text?, icon? } – Berührung des Ziels beendet die Mission */
  reach: {
    label: 'Erreichen (reach)',
    fields: [{ key: 'target', label: 'Ziel', type: 'select', options: ['boggart', 'goal', 'npc'], def: 'goal' }, { key: 'carry', label: 'Boggart trägt (Asset-Key)', type: 'text', def: '' },
             { key: 'speed', label: 'Boggart-Tempo (px/s)', type: 'number', def: 360 }, { key: 'text', label: 'Auftragstext', type: 'text', def: 'Erreiche das Ziel!' },
             { key: 'icon', label: 'Icon', type: 'text', def: '📍' }],
    requires: m => m.target === 'boggart' ? ['chaser', 'goal'] : m.target === 'npc' ? ['npc'] : ['goal'],
    editorCheck: () => [],
    validate: m => ['boggart', 'goal', 'npc', 'place'].includes(m.target) ? null : "reach braucht target: 'boggart', 'goal', 'npc' oder 'place'",
    assets: m => [m.carry && { key: m.carry, def: { color: '#ffd54f', label: m.carry } },
                  m.target === 'boggart' && { key: m.targetKey || 'boggart', def: { color: '#c0392b', shape: 'circle', label: 'Boggart' } },
                  (m.target === 'goal' || m.target === 'place') && { key: m.goalKey || 'goal', def: { color: '#fdd835', label: m.goalLabel || 'Ziel' } }].filter(Boolean),
    setup(g, m) {
      const S = g.S, endX = g.endX = S.goal ? S.goal.x : g.world - 140;
      if (m.target === 'boggart') g.target = new FleeingBoggart(S.chaser ? S.chaser.x : 650, g.groundY, m.targetKey || 'boggart', endX, m.carry || null, m.speed);
      else if (m.target === 'npc') g.target = g.npc;                                          // NPC dort, wo er im Level steht
      else g.target = new Entity(S.goal ? S.goal.x : endX, S.goal ? S.goal.y : g.groundY - 90, 50, 90, m.goalKey || 'goal');   // Tor / Ort
    },
    update(g, dt) {
      if (g.target.update) g.target.update(dt, g);
      if (g.target.hits(g.player)) g.complete();
    },
    draw(ctx, g) { if (g.target !== g.npc) g.target.draw(ctx); },
    snapshot: g => (g.target && g.target.fleeSpeed ? { x: g.target.x, t: g.target.t } : null),   // fliehender Boggart: Position merken
    restore(g, s) { if (s && g.target && g.target.fleeSpeed) { g.target.x = s.x; g.target.t = s.t; } },
    hud(g, m) {
      const text = m.text || { boggart: 'Fange den Boggart!', npc: 'Lauf zum Ziel!' }[m.target] || 'Erreiche das Ziel!';
      return { count: `${m.icon || '📍'} ${pct(g)}%`, text, go: false };
    }
  },
  /**
   * boss: { type:'boss', target:'slenderman' (Boss-Typ), text?, icon? } – Mission "defeatBoss": KEIN Sammel-, KEIN Erreichen-Ziel.
   * Sie endet ausschließlich, wenn die Lebenspunkte des Bosses 0 erreichen (boss.hp <= 0). Der Boss steht als normaler Gegner im Level.
   */
  boss: {
    label: 'Bosskampf (boss)',
    fields: [{ key: 'target', label: 'Boss-Typ', type: 'select', options: () => enemyRegistry.list().filter(t => enemyRegistry.defaults(t).boss), def: 'slenderman' },
             { key: 'text', label: 'Auftragstext', type: 'text', def: 'Besiege den Boss!' }, { key: 'icon', label: 'Icon', type: 'text', def: '👤' }],
    requires: () => ['boss'], editorCheck: () => [],
    validate: m => (m.target && enemyRegistry.has(m.target) && enemyRegistry.defaults(m.target).boss) ? null : 'boss braucht target = registrierter Boss-Typ',
    assets: () => [],
    setup(g, m) { g.boss = g.enemies.find(e => e.isBoss && (!m.target || e.type === m.target)) || null; },
    update(g) { if (g.boss && g.boss.hp <= 0) g.complete(); },                   // einziges Missionsende: boss.health <= 0
    draw() {},
    hud(g, m) { const b = g.boss; return { count: `${m.icon || '👤'} ${b ? Math.max(0, b.hp) : 0}/${b ? b.maxHp : 0}`, text: m.text || 'Besiege den Boss!', go: false }; }
  }
};
