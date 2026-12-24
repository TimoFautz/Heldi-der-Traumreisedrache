/**
 * tunnel.story.js – "Der Kriechtunnel": NUR Geschichte (kurz). Das Level steht unabhängig in js/levels/tunnel.level.js
 * (Technik-Demo: Schrumpfdrache (kleiner Durchgang)).
 */
import { say } from './helpers.js';
export const tunnelStory = {
  id: 'tunnel', title: 'Der Kriechtunnel', place: 'Felsenwelt',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-tunnel', color: '#b39ddb', label: 'Felsenwelt' }
  },
  characters: {},
  flight: { title: 'Animation: Flug nach Felsenwelt', emoji: '🪨' },
  introDialogue: [
    say('Heldi', 'Hallo Jonah. Heute erkunden wir die Felsenwelt.'),
    say('Jonah', 'Da ist ein ganz schmaler Tunnel!')
  ],
  flightDialogue: [
    say('Heldi', 'Mit dem Schrumpfdrachen-Zauber werde ich winzig klein. Dafür aktiviere ich ihn mit R oder Schütteln.'),
    say('Heldi', 'Dann passe ich durch schmale Tunnel und Spalten.')
  ],
  problemDialogue: [
    say('Erzähler', 'Ein großer Fels versperrt den Weg. Nur ein enger Kriechtunnel führt hindurch.'),
    say('Jonah', 'Da passen wir nie durch!'),
    say('Heldi', 'Sammle Traumsand für den Schrumpfdrachen. Dann krabbeln wir hindurch!')
  ],
  resolutionDialogue: [
    say('Erzähler', 'Durch den Tunnel geschafft!'),
    say('Jonah', 'Du warst ganz schön klein!')
  ],
  learningEvents: [
    { phase: 'afterGameplay', type: 'multipleChoice', question: 'Wie kommt Heldi durch schmale Tunnel?', answers: ['Winzig klein', 'Riesengroß', 'Unsichtbar'], correctAnswer: 0, explanation: 'Genau! Der Schrumpfdrache macht Heldi winzig klein.' }
  ],
  returnFlight: { dialogue: [say('Heldi', 'Jetzt geht es zurück nach Hause.')] },
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.')]
};
