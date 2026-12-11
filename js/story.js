/**
 * story.js – Zweck: Macht aus EINEM Abenteuer {story, level} die Szenenfolge. Keine Inhalte hier:
 * Texte, Cutscenes und Lernaufgaben stehen in *.story.js, Gameplay in *.level.js.
 * Lernaufgaben: story.learningEvents = [{ phase, type, … }] – beliebig viele, die `phase` bestimmt die Stelle im Ablauf.
 */
const DEFAULT_PORTRAITS = { Heldi: 'heldi', Jonah: 'jonah', Boggart: 'boggart' };
/** Erlaubte Phasen für Lernereignisse (Reihenfolge = Ablauf). Standard: afterGameplay. */
export const PHASES = ['beforeFlight', 'afterFlight', 'afterProblem', 'afterGameplay', 'afterReturn'];

/** @returns {string|null} Asset-Key für das Porträt eines Sprechers (null = kein Porträt, z. B. Erzähler) */
export function portraitKey(adv, speaker) {
  const c = adv.story.characters && adv.story.characters[speaker];
  return (c && c.key) || DEFAULT_PORTRAITS[speaker] || null;
}
/** @returns {{type:string}[]} Ablauf: Begrüßung → [beforeFlight] → Flug → [afterFlight] → Problem → [afterProblem] → Level → Abschluss → [afterGameplay] → Rückflug → [afterReturn] → Verabschiedung → Belohnung */
export function buildSequence(adv) {
  const s = adv.story, dest = s.visuals.destination;
  const flight = { title: `Animation: Flug nach ${s.place || s.title}`, emoji: '✈️', color: dest.color, media: null, ...(s.flight || {}) };
  const back = { title: 'Animation: Rückflug nach Hause', emoji: '🏠', color: '#3a2d7a', media: null, ...(s.returnFlight || {}) };
  const learn = phase => (s.learningEvents || []).filter(e => (e.phase || 'afterGameplay') === phase).map(event => ({ type: 'question', event }));
  return [
    { type: 'dialogue', section: 'room', lines: s.introDialogue },                         // 1 Begrüßung
    ...learn('beforeFlight'),                                                             // 2 Reise-Aufgabe (optional)
    { type: 'cutscene', cutscene: flight, lines: s.flightDialogue },                      // 3 Flug
    ...learn('afterFlight'),
    { type: 'dialogue', section: 'destination', lines: s.problemDialogue },               // 4 Problem
    ...learn('afterProblem'),
    { type: 'platformer' },                                                               // 5 Gameplay (Level-Datei)
    { type: 'dialogue', section: 'destination', lines: s.resolutionDialogue },            // 6 Abschluss
    ...learn('afterGameplay'),                                                            // 7 Lernfrage(n)
    { type: 'cutscene', cutscene: back, lines: (s.returnFlight && s.returnFlight.dialogue) || [] },   // 8 Rückflug
    ...learn('afterReturn'),
    { type: 'dialogue', section: 'room', lines: s.goodbyeDialogue },                      // 9 Verabschiedung
    { type: 'reward' }
  ];
}
