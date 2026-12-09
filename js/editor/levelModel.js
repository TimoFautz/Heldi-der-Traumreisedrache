/**
 * levelModel.js – Zweck: Datenmodell des Editors (Objektliste) und Umwandlung von/zu Leveldefinitionen. Keine DOM-Zugriffe.
 * model = { id, width, height, groundMargin, spell, mission, objects:[{type,x,y,w?,h?,…extra}] }
 */
import { OBJECT_TYPES } from './objectTypes.js';
import { MISSIONS } from '../missions.js';
import { normalizeLevel } from '../levels.js';
import { EDITOR_CONFIG as E } from '../config.js';

export const defaultMission = type => ({ type, ...Object.fromEntries(MISSIONS[type].fields.map(f => [f.key, f.def])) });
export const newModel = () => ({ id: 'neues-level', width: E.defaultWidth, height: E.defaultHeight, groundMargin: E.groundMargin, spell: null,
  mission: defaultMission('collect'), objects: [] });
export const groundYOf = m => m.height - m.groundMargin;

/** Neues Objekt eines Typs mit Standardwerten (Position x,y wird gesetzt). */
export function makeObject(model, type, x, y) {
  const T = OBJECT_TYPES[type], o = { type, x, y };
  if (T.resizable) { o.w = T.w; o.h = T.h; }
  (T.extra || []).forEach(f => { o[f.key] = f.def == null ? (model.mission.item || 'cheese') : f.def; });
  return o;
}
/** Lädt ein Abenteuer (altes ODER neues Level-Format) in den Editor. */
export function modelFromAdventure(adv) {
  const S = normalizeLevel(adv), lv = adv.level, gy = S.groundY, objs = [];
  const add = (type, o, extra = {}) => objs.push({ type, x: o.x, y: o.y, ...(OBJECT_TYPES[type].resizable ? { w: o.w, h: o.h } : {}), ...extra });
  add('playerStart', S.start || { x: 120, y: gy - 40 });
  S.platforms.forEach(p => add('platform', p)); S.obstacles.forEach(o => add('obstacle', o));
  if (S.npc) add('npc', S.npc, { key: S.npc.key, label: S.npc.label });
  S.enemies.forEach(e => add('enemy', e, { range: e.max - e.min }));
  S.items.forEach(i => add('item', i, { itemType: i.type })); S.sand.forEach(s => add('sand', s));
  S.decorations.forEach(d => add('decoration', d, { key: d.key || 'deco' })); S.checkpoints.forEach(c => add('checkpoint', c));
  const m = lv.mission;
  if (S.goal || (S.legacy && m.type === 'reach' && m.target !== 'npc')) add('goal', S.goal || { x: S.width - 140, y: gy - 90 });
  if (S.chaser || (S.legacy && m.type === 'reach' && m.target === 'boggart')) add('chaser', S.chaser || { x: 650, y: gy - 40 });
  return { id: adv.id, width: S.width, height: S.height, groundMargin: S.height - gy, spell: (lv.spell !== undefined ? lv.spell : adv.spell) || null,
    mission: structuredClone(m), objects: objs };
}
/** model -> Leveldefinition (genau das Format, das die Engine liest). */
export function toLevelDef(model) {
  const def = { id: model.id, width: model.width, height: model.height, groundMargin: model.groundMargin, spell: model.spell || null, mission: model.mission };
  Object.entries(OBJECT_TYPES).forEach(([type, T]) => {
    const list = model.objects.filter(o => o.type === type);
    const pick = o => { const r = {}; (T.extra || []).forEach(f => { r[f.exportAs || f.key] = o[f.key]; });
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
  const code = `/** Vom Heldi-Editor exportiert. Speichern als js/levels/${model.id}.js */\nexport const ${name} = {\n${lines.join(',\n')}\n};\n`;
  return { code, name, file: `js/levels/${model.id}.js` };
}
/** Minimales Abenteuer, um ein Editor-Level direkt zu spielen ("Level testen"). */
export function testAdventure(def) {
  return { id: 'editor-test', title: 'Editor-Test', place: 'Test', spell: def.spell, characters: {}, level: def,
    visuals: { room: { key: 'room', color: '#35306b', label: '' }, destination: { key: 'bg-editor', color: '#6aa9ff', label: 'Editor-Test' }, ground: '#4a8f3c' } };
}
