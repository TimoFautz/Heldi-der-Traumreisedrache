/**
 * levelModel.js – Zweck: Datenmodell des Editors (Objektliste) und Umwandlung von/zu Leveldefinitionen. Keine DOM-Zugriffe.
 * model = { id, width, height, groundMargin, spell, mission, objects:[{type,x,y,w?,h?,…extra}] }
 */
import { OBJECT_TYPES } from './objectTypes.js';
import { MISSIONS } from '../missions.js';
import { normalizeLevel } from '../levels.js';
import { EDITOR_CONFIG as E } from '../config.js';

export const defaultMission = type => ({ type, ...Object.fromEntries(MISSIONS[type].fields.map(f => [f.key, f.def])) });
export const newModel = () => ({ id: 'neues-level', width: E.defaultWidth, height: E.defaultHeight, groundMargin: E.groundMargin, groundColor: '#4a8f3c', maxHp: 5, recharge: 'sandRespawn', spell: null,
  mission: defaultMission('collect'), objects: [] });
export const groundYOf = m => m.height - m.groundMargin;

/** Neues Objekt eines Typs mit Standardwerten (Position x,y wird gesetzt). */
export function makeObject(model, type, x, y) {
  const T = OBJECT_TYPES[type], o = { type, x, y };
  if (T.resizable) { o.w = T.w; o.h = T.h; }
  (T.extra || []).forEach(f => { o[f.key] = f.def == null ? (model.mission.item || 'cheese') : f.def; });
  return o;
}
/** Lädt das Level eines Abenteuers (aus einer .level.js-Datei) in den Editor. */
export function modelFromAdventure(adv) {
  const lv = adv.level, S = normalizeLevel(lv), gy = S.groundY, objs = [];
  const add = (type, o, extra = {}) => objs.push({ type, x: o.x, y: o.y, ...(OBJECT_TYPES[type].resizable ? { w: o.w, h: o.h } : {}), ...extra });
  add('playerSpawn', S.start || { x: 120, y: gy - 40 });
  S.platforms.forEach(p => add('platform', p, { platformType: p.type || 'solid', ...Object.fromEntries((OBJECT_TYPES.platform.extra).filter(f => f.key !== 'platformType').map(f => [f.key, f.fromLevel ? f.fromLevel(p[f.key]) : (p[f.key] ?? f.def)])) })); S.obstacles.forEach(o => add('obstacle', o));
  if (S.npc) add('npc', S.npc, { key: S.npc.key, label: S.npc.label });
  S.enemies.forEach(e => add('enemy', e, { arenaMin: e.arenaMin ?? 0, arenaMax: e.arenaMax ?? 0, range: e.max - e.min, enemyType: e.type, canShoot: !!e.canShoot, shootCooldown: e.shootCooldown ?? 3000, projectile: e.projectile || '' }));
  S.hazards.forEach(h => add('hazard', h, { damage: h.damage }));
  S.water.forEach(w => add('water', w, { requires: w.requires || 'underwater' }));
  S.items.forEach(i => add('item', i, { itemType: i.type })); S.sand.forEach(s => add('sand', s));
  S.decorations.forEach(d => add('decoration', d, { key: d.key || 'deco' })); S.checkpoints.forEach(c => add('checkpoint', c));
  if (S.goal) add('goal', S.goal);
  if (S.chaser) add('chaser', S.chaser);
  return { id: adv.id, width: S.width, height: S.height, groundMargin: S.height - gy, groundColor: lv.groundColor || '#4a8f3c', maxHp: lv.maxHp ?? 5, recharge: (lv.recharge || ['sandRespawn']).map(e => typeof e === 'string' ? e : e.type).join(','), spell: lv.spell || null,
    mission: structuredClone(lv.mission), objects: objs };
}
/** model -> Leveldefinition (genau das Format, das die Engine liest). */
export function toLevelDef(model) {
  const def = { id: model.id, width: model.width, height: model.height, groundMargin: model.groundMargin, groundColor: model.groundColor, maxHp: model.maxHp, ...(model.recharge && model.recharge !== 'sandRespawn' ? { recharge: model.recharge.split(',').map(s => s.trim()).filter(Boolean) } : {}), spell: model.spell || null, mission: model.mission };
  Object.entries(OBJECT_TYPES).forEach(([type, T]) => {
    const list = model.objects.filter(o => o.type === type);
    const pick = o => { const r = {}; (T.extra || []).forEach(f => { if (f.showIf && !f.showIf(o)) return; const v = f.toExport ? f.toExport(o[f.key]) : o[f.key]; if (v === undefined || (f.omitDefault && o[f.key] === f.def)) return; r[f.exportAs || f.key] = v; });
      const base = { x: o.x, y: o.y, ...(T.resizable ? { w: o.w, h: o.h } : {}) }; return { ...r, ...base }; };
    if (T.single) { if (list[0]) def[T.collection] = { x: list[0].x, y: list[0].y }; } else def[T.collection] = list.map(pick);
  });
  return def;
}
const camel = id => id.replace(/[^a-zA-Z0-9]+(.)?/g, (_, c) => (c || '').toUpperCase()).replace(/^(\d)/, '_$1') || 'neu';
/** Serialisiert Werte als lesbaren JS-Code (Schlüssel ohne Anführungszeichen, Strings unverändert). */
const js = v => v === null ? 'null' : typeof v === 'string' ? JSON.stringify(v) : typeof v !== 'object' ? String(v)
  : Array.isArray(v) ? `[${v.map(js).join(', ')}]`
  : `{ ${Object.entries(v).map(([k, x]) => `${/^[A-Za-z_]\w*$/.test(k) ? k : JSON.stringify(k)}: ${js(x)}`).join(', ')} }`;
/** @returns {{code:string,name:string,file:string}} kopierbare Leveldatei (ES-Modul) */
export function exportJs(model) {
  const def = toLevelDef(model), name = camel(model.id) + 'Level';
  const lines = Object.entries(def).map(([k, v]) => Array.isArray(v)
    ? `  ${k}: [${v.length ? '\n' + v.map(o => '    ' + js(o)).join(',\n') + '\n  ' : ''}]` : `  ${k}: ${js(v)}`);
  const code = `/** Vom Heldi-Editor exportiert. Speichern als js/levels/${model.id}.level.js */\nexport const ${name} = {\n${lines.join(',\n')}\n};\n`;
  return { code, name, file: `js/levels/${model.id}.level.js` };
}
/** Minimales Abenteuer { story, level }, um ein Editor-Level direkt zu spielen ("Level testen"). Die Story ist nur ein Platzhalter. */
export function testAdventure(def) {
  return { id: 'editor-test', title: 'Editor-Test', level: def, story: { id: 'editor-test', title: 'Editor-Test', characters: {},
    visuals: { room: { key: 'room', color: '#35306b', label: '' }, destination: { key: 'bg-editor', color: '#6aa9ff', label: 'Editor-Test' } } } };
}
