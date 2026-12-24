/**
 * schatten.story.js – "Der Schatten im Traumwald": NUR Geschichte (kurz). Das Level steht unabhängig in js/levels/schatten.level.js
 * (Bosslevel: Slenderman, Kampfdrache).
 */
import { say } from './helpers.js';
export const schattenStory = {
  id: 'schatten', title: 'Der Schatten im Traumwald', place: 'Traumwald',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-schatten', color: '#455a64', label: 'Traumwald' }
  },
  characters: {},
  flight: { title: 'Animation: Flug nach Traumwald', emoji: '🌲' },
  introDialogue: [
    say('Heldi', 'Hallo Jonah. Im Traumwald geht etwas Unheimliches vor.'),
    say('Jonah', 'Ich habe ein bisschen Angst …')
  ],
  flightDialogue: [
    say('Heldi', 'Der Slenderman bedroht die Traumwelt. Er ist groß und dünn und taucht plötzlich auf.'),
    say('Heldi', 'Aber ich habe den Kampfdrachen-Zauber. Damit verschieße ich Feuerbälle!')
  ],
  problemDialogue: [
    say('Erzähler', 'Zwischen den Bäumen steht eine hohe, dunkle Gestalt: der Slenderman.'),
    say('Jonah', 'Wir müssen ihn stoppen!'),
    say('Heldi', 'Sammle Traumsand, aktiviere den Kampfdrachen (R oder schütteln) und triff ihn dann mit Feuerbällen: ziehen und loslassen. Keine Angst, ich bin bei dir!')
  ],
  resolutionDialogue: [
    say('Erzähler', 'Der Slenderman löst sich in Nebel auf. Der Traumwald ist wieder friedlich.'),
    say('Jonah', 'Du warst richtig mutig, Heldi!')
  ],
  learningEvents: [
    { phase: 'afterGameplay', type: 'multipleChoice', question: 'Womit besiegt Heldi den Slenderman?', answers: ['Mit Feuerbällen', 'Mit Schneebällen', 'Mit Wasserballons'], correctAnswer: 0, explanation: 'Genau! Der Kampfdrache verschießt Feuerbälle.' }
  ],
  returnFlight: { dialogue: [say('Heldi', 'Jetzt geht es zurück nach Hause.')] },
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.')]
};
