/**
 * loader.js – Zweck: Abenteuer prüfen (validate) und ihre Grafiken im Asset-System anmelden (prepare).
 * Prüfung meldet Fehler/Warnungen in der Konsole – so findet man Tippfehler in neuen Abenteuer-Dateien sofort.
 */
import { Assets } from '../assets.js';
import { MISSIONS, PLANNED } from '../missions.js';
import { SPELLS } from '../spells.js';

/** Ergänzt abgeleitete Felder (z. B. level.npc aus level.npcs[0] bei Editor-Leveln). */
export function adaptAdventure(a) {
  if (a.level && a.level.npcs && !a.level.npc && a.level.npcs[0]) a.level.npc = a.level.npcs[0];
  return a;
}
/** @returns {boolean} true, wenn das Abenteuer spielbar ist */
export function validateAdventure(a) {
  const err = [], warn = [], id = a.id || '(ohne id)';
  ['introDialogue', 'flightDialogue', 'problemDialogue', 'resolutionDialogue', 'goodbyeDialogue']
    .forEach(k => { if (!Array.isArray(a[k]) || !a[k].length) err.push(`${k} fehlt oder ist leer`); });
  if (!a.title) err.push('title fehlt');
  if (!a.visuals || !a.visuals.room || !a.visuals.destination) err.push('visuals.room und visuals.destination fehlen');
  const lv = a.level, m = lv && lv.mission;
  if (!lv || !m || !m.type) err.push('level.mission.type fehlt');
  else if (PLANNED.includes(m.type)) err.push(`Missionstyp "${m.type}" ist geplant, aber noch nicht implementiert`);
  else if (!MISSIONS[m.type]) err.push(`Missionstyp "${m.type}" unbekannt (erlaubt: ${Object.keys(MISSIONS).join(', ')})`);
  else { const e = MISSIONS[m.type].validate(m); if (e) err.push(e); }
  if (lv && (!lv.npc || !lv.npc.key)) err.push('level.npc {key,label} fehlt');
  const spellId = lv && lv.spell !== undefined ? lv.spell : a.spell;
  if (spellId != null && !SPELLS[spellId]) err.push(`spell "${spellId}" ist nicht im Zauberregister (spells.js): ${Object.keys(SPELLS).join(', ')}`);
  if (a.spell === undefined && !(lv && lv.spell !== undefined)) warn.push('spell fehlt – bitte `spell: null` oder eine Zauber-ID angeben');
  const q = a.question;
  if (!q || !q.question || !Array.isArray(q.answers) || q.answers.length < 2 || !(q.correctAnswer in q.answers)) err.push('question: question, answers (>=2) und gültiger correctAnswer-Index nötig');
  else if (q.kind !== 'calculation') {   // Die Frage muss aus der Geschichte ableitbar sein: richtige Antwort sollte in einem Dialog vorkommen
    const all = [...(a.introDialogue || []), ...(a.flightDialogue || []), ...(a.problemDialogue || []), ...(a.resolutionDialogue || [])].map(l => l.text).join(' ').toLowerCase();
    if (!all.includes(String(q.answers[q.correctAnswer]).toLowerCase())) warn.push('Die richtige Antwort kommt in keinem Dialog vor – Frage ist evtl. nicht aus der Geschichte ableitbar');
  }
  warn.forEach(w => console.warn(`[Abenteuer ${id}] ${w}`));
  err.forEach(e => console.error(`[Abenteuer ${id}] ${e}`));
  return err.length === 0;
}
/** Meldet Figuren, Hintergründe, NPC und die Grafiken der Mission beim Asset-System an (lädt echte Bilder, sonst Platzhalter). */
export function prepareAdventure(a) {
  const v = a.visuals, lv = a.level, jobs = [];
  jobs.push(Assets.register(v.room.key, { color: v.room.color }), Assets.register(v.destination.key, { color: v.destination.color }));
  Object.values(a.characters || {}).forEach(c => jobs.push(Assets.register(c.key, { color: c.color, label: c.label, shape: c.shape })));
  (lv.npcs || (lv.npc ? [lv.npc] : [])).forEach(n => jobs.push(Assets.register(n.key, { color: n.color || '#c78a4b', label: n.label })));
  new Set((lv.items || []).map(i => i.type)).forEach(t => jobs.push(Assets.register(t, { color: '#ffd93b', label: t })));
  (lv.decorations || []).forEach(d => jobs.push(Assets.register(d.key || 'deco', { color: '#81c784', label: d.key || 'Deko' })));
  if (lv.enemyKey) jobs.push(Assets.register(lv.enemyKey, { color: '#c0392b', shape: 'circle', label: 'Boggart' }));
  if (lv.spell !== undefined ? lv.spell : a.spell) jobs.push(Assets.register('dreamsand', { color: '#b388ff', shape: 'circle', label: '✨' }));   // Traumsand nur mit Zauber
  MISSIONS[lv.mission.type].assets(lv.mission).forEach(x => jobs.push(Assets.register(x.key, x.def)));
  return Promise.all(jobs);
}
