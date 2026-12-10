/**
 * story.js – Zweck: Macht aus EINEM Abenteuer {story, level} die Szenenfolge (die 8 Abschnitte + Belohnung).
 * Keine Inhalte hier: Texte stehen in *.story.js, Gameplay in *.level.js.
 */
const DEFAULT_PORTRAITS = { Heldi: 'heldi', Jonah: 'jonah', Boggart: 'boggart' };

/** @returns {string|null} Asset-Key für das Porträt eines Sprechers (null = kein Porträt, z. B. Erzähler) */
export function portraitKey(adv, speaker) {
  const c = adv.story.characters && adv.story.characters[speaker];
  return (c && c.key) || DEFAULT_PORTRAITS[speaker] || null;
}
/** @returns {{type:string}[]} */
export function buildSequence(adv) {
  const s = adv.story, dest = s.visuals.destination;
  const flight = { title: `Animation: Flug nach ${s.place || s.title}`, emoji: '✈️', color: dest.color, media: null, ...(s.flight || {}) };
  const back = { title: 'Animation: Rückflug nach Hause', emoji: '🏠', color: '#3a2d7a', media: null, ...(s.returnFlight || {}) };
  return [
    { type: 'dialogue', section: 'room', lines: s.introDialogue },                         // 1 Begrüßung
    { type: 'cutscene', cutscene: flight, lines: s.flightDialogue },                      // 2 Hinflug
    { type: 'dialogue', section: 'destination', lines: s.problemDialogue },               // 3 Problem
    { type: 'platformer' },                                                               // 4 Gameplay (Level-Datei)
    { type: 'dialogue', section: 'destination', lines: s.resolutionDialogue },            // 5 Abschlussgespräch
    { type: 'question', question: s.question },                                           // 6 Lernfrage
    { type: 'cutscene', cutscene: back, lines: (s.returnFlight && s.returnFlight.dialogue) || [] },   // 7 Rückflug
    { type: 'dialogue', section: 'room', lines: s.goodbyeDialogue },                      // 8 Verabschiedung
    { type: 'reward' }
  ];
}
