/**
 * story.js – Zweck: Macht aus EINEM Abenteuer-Objekt die Szenenfolge (die 8 Abschnitte + Belohnung).
 * Keine Abenteuer-Inhalte hier! Texte, Orte, Aufgaben stehen ausschließlich in js/adventures/*.js.
 */
const DEFAULT_PORTRAITS = { Heldi: 'heldi', Jonah: 'jonah', Boggart: 'boggart' };

/** @returns {string|null} Asset-Key für das Porträt eines Sprechers (null = kein Porträt, z. B. Erzähler) */
export function portraitKey(adv, speaker) {
  return (adv.characters && adv.characters[speaker] && adv.characters[speaker].key) || DEFAULT_PORTRAITS[speaker] || null;
}
/** @param {object} adv @returns {{type:string}[]} */
export function buildSequence(adv) {
  const dest = adv.visuals.destination;
  const flight = { title: `Animation: Flug nach ${adv.place || adv.title}`, emoji: '✈️', color: dest.color, media: null, ...(adv.flight || {}) };
  const back = { title: 'Animation: Rückflug nach Hause', emoji: '🏠', color: '#3a2d7a', media: null, ...(adv.returnFlight || {}) };
  return [
    { type: 'dialogue', section: 'room', lines: adv.introDialogue },                       // 1 Begrüßung
    { type: 'cutscene', cutscene: flight, lines: adv.flightDialogue },                    // 2 Hinflug
    { type: 'dialogue', section: 'destination', lines: adv.problemDialogue },             // 3 Problem
    { type: 'platformer' },                                                               // 4 Gameplay
    { type: 'dialogue', section: 'destination', lines: adv.resolutionDialogue },          // 5 Abschlussgespräch
    { type: 'question', question: adv.question },                                         // 6 Lernfrage
    { type: 'cutscene', cutscene: back, lines: adv.returnFlight?.dialogue || [] },        // 7 Rückflug
    { type: 'dialogue', section: 'room', lines: adv.goodbyeDialogue },                    // 8 Verabschiedung
    { type: 'reward' }
  ];
}
