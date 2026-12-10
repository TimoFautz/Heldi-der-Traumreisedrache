/**
 * loader.js – Zweck: Abenteuer ({story, level}) prüfen (validate) und Grafiken im Asset-System anmelden (prepare).
 * Die Prüfung meldet Fehler/Warnungen in der Konsole – Tippfehler in neuen Dateien fallen sofort auf.
 */
import { Assets } from '../assets.js';
import { MISSIONS, PLANNED } from '../missions.js';
import { SPELLS } from '../spells.js';
import { enemyRegistry } from '../enemies/index.js';

const BUILTIN_SPEAKERS = ['Heldi', 'Jonah', 'Boggart', 'Erzähler'];
const COLLECTION = { playerStart: lv => lv.playerStart, npc: lv => lv.npcs && lv.npcs[0], goal: lv => lv.goal, chaser: lv => lv.chaser };

/** @returns {boolean} true, wenn Story UND Level zusammen spielbar sind */
export function validateAdventure(a) {
  const err = [], warn = [], id = a.id || '(ohne id)', s = a.story, lv = a.level;
  // ---- Story
  if (!s) err.push('story fehlt');
  else {
    if (!s.title) err.push('story.title fehlt');
    if (!s.visuals || !s.visuals.room || !s.visuals.destination) err.push('story.visuals.room und .destination fehlen');
    ['introDialogue', 'flightDialogue', 'problemDialogue', 'resolutionDialogue', 'goodbyeDialogue']
      .forEach(k => { if (!Array.isArray(s[k]) || !s[k].length) err.push(`story.${k} fehlt oder ist leer`); });
    const known = new Set([...BUILTIN_SPEAKERS, ...Object.keys(s.characters || {})]);
    [...(s.introDialogue || []), ...(s.flightDialogue || []), ...(s.problemDialogue || []), ...(s.resolutionDialogue || []), ...(s.goodbyeDialogue || [])]
      .forEach(l => { if (!known.has(l.speaker)) warn.push(`Sprecher "${l.speaker}" steht nicht unter story.characters (kein Porträt)`); });
    const q = s.question;
    if (!q || !q.question || !Array.isArray(q.answers) || q.answers.length < 2 || !(q.correctAnswer in q.answers)) err.push('story.question: question, answers (>=2) und gültiger correctAnswer-Index nötig');
    else if (q.kind !== 'calculation') {   // Die Frage muss aus der Geschichte ableitbar sein
      const all = [...(s.introDialogue || []), ...(s.flightDialogue || []), ...(s.problemDialogue || []), ...(s.resolutionDialogue || [])].map(l => l.text).join(' ').toLowerCase();
      if (!all.includes(String(q.answers[q.correctAnswer]).toLowerCase())) warn.push('Die richtige Antwort kommt in keinem Dialog vor – Frage ist evtl. nicht aus der Geschichte ableitbar');
    }
  }
  // ---- Level
  if (!lv || !Array.isArray(lv.platforms) || !(lv.width > 0) || !(lv.height > 0)) err.push('level: width, height und platforms[] fehlen (Datei mit dem Editor erzeugen)');
  else {
    const m = lv.mission;
    if (!m || !m.type) err.push('level.mission.type fehlt');
    else if (PLANNED.includes(m.type)) err.push(`Missionstyp "${m.type}" ist geplant, aber noch nicht implementiert`);
    else if (!MISSIONS[m.type]) err.push(`Missionstyp "${m.type}" unbekannt (erlaubt: ${Object.keys(MISSIONS).join(', ')})`);
    else {
      const e = MISSIONS[m.type].validate(m); if (e) err.push(e);
      ['playerStart', ...MISSIONS[m.type].requires(m)].forEach(t => { if (!COLLECTION[t](lv)) err.push(`level braucht ${t} (im Editor setzen)`); });
    }
    (lv.enemies || []).forEach(e => { if (!enemyRegistry.has(e.type || 'boggart')) err.push(`level.enemies: unbekannter Gegnertyp "${e.type}" (registriert: ${enemyRegistry.list().join(', ')})`); });
    if (lv.spell === undefined) warn.push('level.spell fehlt – im Editor "Kein Zauber" oder einen Zauber wählen');
    else if (lv.spell !== null && !SPELLS[lv.spell]) err.push(`level.spell "${lv.spell}" ist nicht im Zauberregister (spells.js): ${Object.keys(SPELLS).join(', ')}`);
  }
  warn.forEach(w => console.warn(`[Abenteuer ${id}] ${w}`));
  err.forEach(e => console.error(`[Abenteuer ${id}] ${e}`));
  return err.length === 0;
}
/** Meldet Hintergründe, Figuren, NPCs, Items und Mission-Grafiken beim Asset-System an (echtes Bild oder Platzhalter). */
export function prepareAdventure(a) {
  const v = a.story.visuals, lv = a.level, jobs = [];
  jobs.push(Assets.register(v.room.key, { color: v.room.color }), Assets.register(v.destination.key, { color: v.destination.color }));
  Object.values(a.story.characters || {}).forEach(c => jobs.push(Assets.register(c.key, { color: c.color, label: c.label, shape: c.shape })));
  (lv.npcs || []).forEach(n => jobs.push(Assets.register(n.key, { color: '#c78a4b', label: n.label })));
  new Set((lv.items || []).map(i => i.type)).forEach(t => jobs.push(Assets.register(t, { color: '#ffd93b', label: t })));
  (lv.decorations || []).forEach(d => jobs.push(Assets.register(d.key || 'deco', { color: '#81c784', label: d.key || 'Deko' })));
  new Set((lv.enemies || []).map(e => e.type || 'boggart')).forEach(t => { const d = enemyRegistry.defaults(t); jobs.push(Assets.register(d.key, { color: d.color, shape: 'circle', label: d.label })); });
  if (lv.spell) jobs.push(Assets.register('dreamsand', { color: '#b388ff', shape: 'circle', label: '✨' }));   // Traumsand nur mit Zauber
  MISSIONS[lv.mission.type].assets(lv.mission).forEach(x => jobs.push(Assets.register(x.key, x.def)));
  return Promise.all(jobs);
}
