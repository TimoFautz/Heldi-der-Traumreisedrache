/**
 * schlucht.story.js – "Die tiefe Schlucht": NUR Geschichte (kurz). Das Level steht unabhängig in js/levels/schlucht.level.js
 * (Technik-Demo: Winddrache (Gleiten)).
 */
import { say } from './helpers.js';
export const schluchtStory = {
  id: 'schlucht', title: 'Die tiefe Schlucht', place: 'Schlucht',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-schlucht', color: '#d7ccc8', label: 'Schlucht' }
  },
  characters: {},
  flight: { title: 'Animation: Flug nach Schlucht', emoji: '🏔️' },
  introDialogue: [
    say('Heldi', 'Hallo Jonah. Heute überqueren wir eine tiefe Schlucht.'),
    say('Jonah', 'Da unten sind spitze Dornen!')
  ],
  flightDialogue: [
    say('Heldi', 'Aktiviere ich den Winddrachen (R oder schütteln), kann ich gleiten und in der Luft noch einmal springen (ziehen und loslassen).'),
    say('Heldi', 'Beim Gleiten sinke ich nur ganz langsam. So kommen wir über große Schluchten.')
  ],
  problemDialogue: [
    say('Erzähler', 'Zwischen den beiden Klippen gähnt eine breite Schlucht.'),
    say('Jonah', 'Das ist zu weit zum Springen!'),
    say('Heldi', 'Sammle Traumsand und spring dann mit dem Winddrachen. Wir gleiten hinüber!')
  ],
  resolutionDialogue: [
    say('Erzähler', 'Sicher auf der anderen Seite gelandet.'),
    say('Jonah', 'Das Gleiten war toll!')
  ],
  learningEvents: [
    { phase: 'afterGameplay', type: 'multipleChoice', question: 'Was macht der Winddrache möglich?', answers: ['Gleiten', 'Tauchen', 'Schrumpfen'], correctAnswer: 0, explanation: 'Genau! Der Winddrache kann gleiten.' }
  ],
  returnFlight: { dialogue: [say('Heldi', 'Jetzt geht es zurück nach Hause.')] },
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.')]
};
