/**
 * plattform.story.js – "Die Plattformwiese": NUR Geschichte (kurz). Das Level steht unabhängig in js/levels/plattform.level.js
 * (Technik-Demo: Riesendrache, alle Plattformtypen).
 */
import { say } from './helpers.js';
export const plattformStory = {
  id: 'plattform', title: 'Die Plattformwiese', place: 'Plattformwiese',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-plattform', color: '#a5d6a7', label: 'Plattformwiese' }
  },
  characters: {},
  flight: { title: 'Animation: Flug nach Plattformwiese', emoji: '🌼' },
  introDialogue: [
    say('Heldi', 'Hallo Jonah. Heute besuchen wir die Plattformwiese.'),
    say('Jonah', 'Da gibt es bestimmt viel zu hüpfen!')
  ],
  flightDialogue: [
    say('Heldi', 'Mit dem Riesendrachen-Zauber werde ich groß und stark. Dafür drücke ich R oder schüttle das Gerät, sobald genug Traumsand da ist. Dann kann ich sogar schwere Platten anheben.'),
    say('Heldi', 'Zerbrechliche Plattformen halten nicht lange, also nicht zu lange stehen bleiben!')
  ],
  problemDialogue: [
    say('Erzähler', 'Heldi und Jonah sind in einer kleinen Kammer gelandet. Die Decke ist mit einer schweren Platte verschlossen.'),
    say('Jonah', 'Wie kommen wir hier raus?'),
    say('Heldi', 'Sammle Traumsand für den Riesendrachen. Dann stemme ich die Platte nach oben!')
  ],
  resolutionDialogue: [
    say('Erzähler', 'Geschafft! Die Fahne weht über der Plattformwiese.'),
    say('Jonah', 'Der Riesendrache war richtig stark!')
  ],
  learningEvents: [
    { phase: 'afterGameplay', type: 'multipleChoice', question: 'Was kann der Riesendrache mit seiner Kraft anheben?', answers: ['Schwere Platten', 'Kleine Wolken', 'Dünne Blätter'], correctAnswer: 0, explanation: 'Genau! Der Riesendrache stemmt schwere Platten nach oben.' }
  ],
  returnFlight: { dialogue: [say('Heldi', 'Jetzt geht es zurück nach Hause.')] },
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.')]
};
