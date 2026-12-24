/**
 * schatz.story.js – "Der versunkene Schatz": NUR Geschichte (kurz gehalten). Das Level (hohe Welt, Wasserbecken,
 * Unterwasserhöhle) steht unabhängig in js/levels/schatz.level.js und dient als Technik-Demo für Kamera, Wasser und Fähigkeiten.
 */
import { say } from './helpers.js';
export const schatzStory = {
  id: 'schatz', title: 'Der versunkene Schatz', place: 'Schatzinsel',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-schatz', color: '#7ec8e3', label: 'Schatzinsel mit Wasserbecken' }
  },
  characters: {},
  flight: { title: 'Animation: Flug zur Schatzinsel', emoji: '🏝️' },
  introDialogue: [
    say('Heldi', 'Hallo Jonah. Heute suchen wir einen versunkenen Schatz.'),
    say('Jonah', 'Unter Wasser? Dafür brauche ich doch Luft!')
  ],
  flightDialogue: [
    say('Heldi', 'Mit dem Wasserdrachen-Zauber kann ich unter Wasser atmen und tauchen.'),
    say('Heldi', 'Erst wenn ich den Wasserdrachen mit Traumsand aktiviere (R oder schütteln), kann ich tauchen – und mit einem Zug einen schnellen Wasserschub machen.')
  ],
  problemDialogue: [
    say('Erzähler', 'Mitten auf der Insel liegt ein tiefes Wasserbecken. Dahinter beginnt eine Unterwasserhöhle.'),
    say('Jonah', 'Und dort unten liegt der Schatz?'),
    say('Heldi', 'Genau! Sammle Traumsand, dann tauchen wir.')
  ],
  resolutionDialogue: [
    say('Erzähler', 'Heldi und Jonah öffnen die alte Schatzkiste. Sie glitzert im Wasserlicht!'),
    say('Jonah', 'Wir haben den Schatz gefunden!')
  ],
  learningEvents: [
    { phase: 'afterGameplay', type: 'multipleChoice', question: 'Was braucht Heldi, um unter Wasser zu tauchen?', answers: ['Wasserdrachen-Zauber', 'Einen Regenschirm', 'Eine Taschenlampe'], correctAnswer: 0,
      explanation: 'Genau! Mit dem Wasserdrachen-Zauber kann Heldi unter Wasser atmen und tauchen.' }
  ],
  returnFlight: { dialogue: [say('Heldi', 'Zeit, nach Hause zu fliegen.')] },
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.')]
};
