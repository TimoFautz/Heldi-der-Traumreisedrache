/**
 * paris.js – Abenteuer "Der verschwundene Käse von Paris" (nur Daten, keine Logik).
 * Grafiken: assets/images/<key>.png (fehlt = Platzhalter).
 */
import { say, actor } from './helpers.js';
export const paris = {
  id: 'paris',
  title: 'Der verschwundene Käse von Paris',
  place: 'Paris',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-paris', color: '#6aa9ff', label: 'Paris – Eiffelturm' },
    ground: '#4a8f3c'
  },
  characters: { 'Käsehändler': { key: 'merchant', color: '#c78a4b', label: 'Händler' } },

  // 1 Begrüßung (Kinderzimmer)
  introDialogue: [
    say('Heldi', 'Hallo Jonah, du brauchst keine Angst vor dem Gewitter zu haben. Heute reisen wir nach Frankreich.'),
    say('Jonah', 'Das klingt spannend.')
  ],
  // 2 Hinflug (Erklärung während der Animation)
  flight: { title: 'Animation: Flug nach Paris', emoji: '✈️' },
  flightDialogue: [
    say('Heldi', 'Der Eiffelturm steht in Paris.'),
    say('Heldi', 'Paris ist die Hauptstadt von Frankreich.')
  ],
  // 3 Problem (Zielort)
  problemDialogue: [
    say('Käsehändler', 'Hilfe! Mein Käse wurde gestohlen!'),
    say('Erzähler', 'Plötzlich huscht ein Boggart mit Käse in den Händen herbei!', { add: [actor('boggart', .45, .5)] }),
    say('Erzähler', 'Hihi! Der Boggart rennt mit dem Käse davon!', { add: [actor('boggart', .45, .5, { vx: .5 })] }),
    say('Jonah', 'Wir holen den Käse zurück!')
  ],
  // 4 Gameplay (datengetrieben)
  level: {
    missionType: 'collect', targetItem: 'cheese', itemLabel: 'Käse', amount: 5, icon: '🧀',
    npc: { key: 'merchant', label: 'Käsehändler' }, returnText: 'Gehe zurück zum Händler!', enemies: 4
  },
  // 5 Abschlussgespräch
  resolutionDialogue: [
    say('Käsehändler', 'Danke für eure Hilfe.'),
    say('Jonah', 'Gern geschehen.')
  ],
  // 6 Lernfrage (aus Abschnitt 2 ableitbar)
  question: {
    question: 'Wie heißt die Hauptstadt von Frankreich?',
    answers: ['Paris', 'Berlin', 'Madrid'], correctAnswer: 0,
    explanation: 'Genau! Heldi hat gesagt: Paris ist die Hauptstadt von Frankreich.'
  },
  // 7 Rückflug
  returnFlight: { title: 'Animation: Rückflug nach Hause', emoji: '🏠', dialogue: [say('Heldi', 'Jetzt geht es zurück nach Hause.')] },
  // 8 Verabschiedung (Kinderzimmer)
  goodbyeDialogue: [
    say('Heldi', 'Gute Nacht Jonah.'),
    say('Jonah', 'Gute Nacht Heldi.'),
    say('Erzähler', 'Heldi verschwindet leise im Mondlicht.', { actors: [actor('jonah', .22, .5)] })
  ]
};
