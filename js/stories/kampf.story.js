/**
 * kampf.story.js – "Die Schleimschlacht": NUR Geschichte (kurz). Das Level (Kampfdrache, schießende Boggarts, Bärwolf, eigener Startpunkt)
 * steht unabhängig in js/levels/kampf.level.js und dient als Technik-Demo für Kampfmodus, Projektile und PlayerSpawner.
 */
import { say } from './helpers.js';
export const kampfStory = {
  id: 'kampf', title: 'Die Schleimschlacht', place: 'Schleimwald',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-kampf', color: '#9ccc65', label: 'Schleimwald' }
  },
  characters: {},
  flight: { title: 'Animation: Flug zum Schleimwald', emoji: '🌲' },
  introDialogue: [
    say('Heldi', 'Hallo Jonah. Heute besuchen wir den Schleimwald.'),
    say('Jonah', 'Schleim? Iiih!')
  ],
  flightDialogue: [
    say('Heldi', 'Dort spucken Boggarts Schleim. Ausweichen ist klug!'),
    say('Heldi', 'Mit Traumsand lade ich den Kampfdrachen auf. Dann drücke ich R oder schüttle das Gerät. Zum Schießen ziehe ich entgegen der Richtung und lasse los – schon fliegt ein Feuerball.')
  ],
  problemDialogue: [
    say('Erzähler', 'Im Schleimwald lauern Boggarts hinter Kisten und Bäumen.', { add: [] }),
    say('Jonah', 'Wir müssen bis ans Ende des Waldes!'),
    say('Heldi', 'Sammle Traumsand für den Kampfdrachen und schieß die Schleimspucker ab!')
  ],
  resolutionDialogue: [
    say('Erzähler', 'Geschafft! Die Boggarts rennen kichernd davon.'),
    say('Jonah', 'Deine Feuerbälle waren super!')
  ],
  learningEvents: [
    { phase: 'afterGameplay', type: 'multipleChoice', question: 'Was verschießt Heldi mit dem Kampfdrachen-Zauber?', answers: ['Feuerbälle', 'Schneebälle', 'Wasserballons'], correctAnswer: 0,
      explanation: 'Genau! Der Kampfdrache verschießt Feuerbälle.' }
  ],
  returnFlight: { dialogue: [say('Heldi', 'Jetzt geht es zurück nach Hause.')] },
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.')]
};
