/**
 * loader.js – Zweck: Abenteuer ({story, level}) prüfen (validate) und Grafiken im Asset-System anmelden (prepare).
 * Die Prüfung meldet Fehler/Warnungen in der Konsole – Tippfehler in neuen Dateien fallen sofort auf.
 */
import { Assets } from '../assets.js';
import { MISSIONS, PLANNED } from '../missions.js';
import { SPELLS } from '../spells.js';
import { enemyRegistry } from '../enemies/index.js';
import { RECHARGE, rechargeOf } from '../recharge.js';
import { projectileRegistry } from '../projectiles/index.js';
import { platformRegistry } from '../platforms/index.js';
import { taskRegistry } from '../tasks/index.js';
import { PHASES } from '../story.js';

const BUILTIN_SPEAKERS = ['Heldi', 'Jonah', 'Boggart', 'Erzähler'];
const COLLECTION = { playerSpawn: lv => lv.playerSpawn, npc: lv => lv.npcs && lv.npcs[0], goal: lv => lv.goal, chaser: lv => lv.chaser,
                     boss: lv => (lv.enemies || []).find(e => enemyRegistry.defaults(e.type || 'boggart').boss) };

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
    // Lernaufgaben: jede muss einen registrierten Typ haben, gültige Daten und aus der Geschichte ableitbar sein
    const evs = s.learningEvents, all = [s.introDialogue, s.flightDialogue, s.problemDialogue, s.resolutionDialogue, s.goodbyeDialogue, s.returnFlight && s.returnFlight.dialogue]
      .flatMap(d => d || []).map(l => l.text).join(' ').toLowerCase();
    if (!Array.isArray(evs) || !evs.length) warn.push('story.learningEvents fehlt oder ist leer (keine Lernaufgaben)');
    else evs.forEach((ev, i) => {
      const n = `learningEvents[${i}]`, Cls = taskRegistry.get(ev.type);
      if (ev.phase && !PHASES.includes(ev.phase)) err.push(`${n}: unbekannte phase "${ev.phase}" (erlaubt: ${PHASES.join(', ')})`);
      if (!Cls) { err.push(`${n}: unbekannter Aufgabentyp "${ev.type}" (registriert: ${taskRegistry.list().join(', ')})`); return; }
      const e = Cls.validate(ev); if (e) { err.push(`${n} (${ev.type}): ${e}`); return; }
      const at = Cls.answerText(ev);
      if (at && !all.includes(String(at).toLowerCase())) warn.push(`${n}: Die Antwort "${at}" kommt in keinem Dialog vor – Aufgabe evtl. nicht aus der Geschichte ableitbar`);
    });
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
      ['playerSpawn', ...MISSIONS[m.type].requires(m)].forEach(t => { if (!COLLECTION[t](lv)) err.push(`level braucht ${t} (im Editor setzen)`); });
    }
    (lv.platforms || []).forEach(p => { if (p.type && !platformRegistry.has(p.type)) err.push(`level.platforms: unbekannter Plattformtyp "${p.type}" (registriert: ${platformRegistry.list().join(', ')})`); });
    (lv.enemies || []).forEach(e => { if (e.canShoot && e.projectile && !projectileRegistry.has(e.projectile)) err.push(`level.enemies: unbekanntes Projektil "${e.projectile}" (registriert: ${projectileRegistry.list().join(', ')})`); if (e.canShoot && !(e.shootCooldown >= 200 || e.shootCooldown === undefined)) err.push('level.enemies: shootCooldown in Millisekunden angeben (mindestens 200)'); });
    (lv.enemies || []).forEach(e => { if (!enemyRegistry.has(e.type || 'boggart')) err.push(`level.enemies: unbekannter Gegnertyp "${e.type}" (registriert: ${enemyRegistry.list().join(', ')})`); });
    // Softlock-Schutz: Ein Level mit Zauber braucht Traumsand UND mindestens eine Aufladung, die verbrauchten Sand garantiert wieder beschafft
    if (lv.spell) {
      const rs = rechargeOf(lv), bad = rs.find(r => !RECHARGE[r.type]);
      if (bad) err.push(`level.recharge: unbekannte Mechanik "${bad.type}" (vorhanden: ${Object.keys(RECHARGE).join(', ')})`);
      else if (!rs.some(r => RECHARGE[r.type].guaranteesRefill)) err.push('level.recharge: keine Mechanik mit garantierter Aufladung (z. B. sandRespawn) – Softlock-Gefahr');
      if (!(lv.sand || []).length) err.push('level mit Zauber braucht mindestens 1 Traumsand-Objekt (sonst ist der Zauber nie aufladbar)');
    }
    if (lv.spell === undefined) warn.push('level.spell fehlt – im Editor "Kein Zauber" oder einen Zauber wählen');
    else if (lv.spell !== null && !SPELLS[lv.spell]) err.push(`level.spell "${lv.spell}" ist nicht im Zauberregister (spells.js): ${Object.keys(SPELLS).join(', ')}`);
  }
  warn.forEach(w => console.warn(`[Abenteuer ${id}] ${w}`));
  err.forEach(e => console.error(`[Abenteuer ${id}] ${e}`));
  return err.length === 0;
}
/**
 * Asynchrone Prüfung (Dateien): z. B. existiert die SVG-Karte, gibt es das Ziel-Land, kommt sein Name in der Geschichte vor?
 * Meldungen nur in der Konsole; blockiert das Spiel nicht.
 */
export async function validateAdventureAsync(a) {
  const s = a.story, evs = s.learningEvents || [];
  const storyText = [s.introDialogue, s.flightDialogue, s.problemDialogue, s.resolutionDialogue, s.goodbyeDialogue, s.returnFlight && s.returnFlight.dialogue].flatMap(d => d || []).map(l => l.text).join(' ').toLowerCase();
  for (const [i, ev] of evs.entries()) {
    const Cls = taskRegistry.get(ev.type); if (!Cls || !Cls.validateAsync) continue;
    const r = await Cls.validateAsync(ev, { storyText });
    r.errors.forEach(e => console.error(`[Abenteuer ${a.id}] learningEvents[${i}] (${ev.type}): ${e}`));
    r.warnings.forEach(w => console.warn(`[Abenteuer ${a.id}] learningEvents[${i}] (${ev.type}): ${w}`));
  }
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
  projectileRegistry.list().forEach(t => { const d = projectileRegistry.get(t); jobs.push(Assets.register(d.key, { color: d.color, shape: 'circle', label: d.label })); });   // Projektil-Grafiken (Platzhalter/echte Bilder)
  if (lv.spell) jobs.push(Assets.register('dreamsand', { color: '#b388ff', shape: 'circle', label: '✨' }));   // Traumsand nur mit Zauber
  MISSIONS[lv.mission.type].assets(lv.mission).forEach(x => jobs.push(Assets.register(x.key, x.def)));
  return Promise.all(jobs);
}
