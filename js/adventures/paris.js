/**
 * paris.js – "Der verschwundene Käse von Paris" (Mission: collect). Nur Daten, keine Logik.
 * Grafiken: assets/images/<key>.png (fehlt = Platzhalter).
 */
import { say, actor } from './helpers.js';
export const paris = {
  id: 'paris', title: 'Der verschwundene Käse von Paris', place: 'Paris',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-paris', color: '#6aa9ff', label: 'Paris – Eiffelturm' }, ground: '#4a8f3c'
  },
  spell: null,   // kein Drachenzauber -> kein Traumsand, keine Zauberanzeige, kein R/Schütteln
  characters: { 'Käsehändler': { key: 'merchant', color: '#c78a4b', label: 'Händler' } },
  // 1 Begrüßung
  introDialogue: [
    say('Heldi', 'Hallo Jonah, du brauchst keine Angst vor dem Gewitter zu haben. Heute reisen wir nach Frankreich.'),
    say('Jonah', 'Das klingt spannend.')
  ],
  // 2 Hinflug
  flight: { title: 'Animation: Flug nach Paris', emoji: '✈️' },
  flightDialogue: [
    say('Heldi', 'Der Eiffelturm steht in Paris.'),
    say('Heldi', 'Paris ist die Hauptstadt von Frankreich. Dort isst man besonders gern Käse.')
  ],
  // 3 Problem
  problemDialogue: [
    say('Käsehändler', 'Hilfe! Mein Käse wurde gestohlen!'),
    say('Erzähler', 'Plötzlich huscht ein Boggart mit Käse in den Händen herbei!', { add: [actor('boggart', .45, .5)] }),
    say('Erzähler', 'Hihi! Der Boggart rennt mit dem Käse davon!', { add: [actor('boggart', .45, .5, { vx: .5 })] }),
    say('Jonah', 'Wir holen den Käse zurück!')
  ],
  // 4 Gameplay: Käse sammeln und zurück zum Händler
  level: {
    mission: { type: 'collect', item: 'cheese', itemLabel: 'Käse', amount: 5, returnToNpc: true, icon: '🧀', returnText: 'Gehe zurück zum Händler!' },
    npc: { key: 'merchant', label: 'Käsehändler' }, enemies: 4
  },
  // 5 Abschlussgespräch
  resolutionDialogue: [
    say('Jonah', 'Hier ist der Käse. Es sind 5 Stück.'),
    say('Käsehändler', 'Danke, aber ich habe nur 3 Käse verloren.'),
    say('Käsehändler', 'Den Rest dürft ihr behalten.'),
    say('Käsehändler', 'Weißt du, wie viele Käse übrig bleiben?')
  ],
  // 6 Lernfrage (Rechnung aus dem Gespräch: 5 gefunden, 3 verloren)
  question: {
    kind: 'calculation',
    question: 'Ihr habt 5 Käse gefunden. Der Händler braucht 3 Käse zurück. Wie viele Käse bleiben übrig?',
    answers: ['1', '2', '3'], correctAnswer: 1, explanation: 'Genau! 5 − 3 = 2. Es bleiben 2 Käse übrig.'
  },
  returnFlight: { dialogue: [say('Heldi', 'Jetzt geht es zurück nach Hause.')] },
  goodbyeDialogue: [
    say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.'),
    say('Erzähler', 'Heldi verschwindet leise im Mondlicht.', { actors: [actor('jonah', .22, .5)] })
  ]
};
