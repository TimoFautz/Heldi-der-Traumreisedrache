/** weltraum.js – "Die verschwundenen Raketenteile" (Mission: collect). Nur Daten. */
import { say, actor } from './helpers.js';
export const weltraum = {
  id: 'weltraum', title: 'Die verschwundenen Raketenteile', place: 'Weltraum',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-weltraum', color: '#12083a', label: 'Weltraum – Raumstation' }, ground: '#4b3f8f'
  },
  spell: null,   // kein Drachenzauber -> kein Traumsand, keine Zauberanzeige, kein R/Schütteln
  characters: { 'Astronautin': { key: 'astronaut', color: '#ff9f43', label: 'Astronautin' } },
  introDialogue: [say('Heldi', 'Hallo Jonah. Heute reisen wir ins Weltall.'), say('Jonah', 'Hoffentlich ist es dort nicht zu dunkel.')],
  flight: { title: 'Animation: Flug ins Weltall', emoji: '🚀' },
  flightDialogue: [say('Heldi', 'Schau, dort unten ist die Erde. Auf diesem Planeten wohnen wir.'), say('Heldi', 'Die Erde ist ein Planet, und die Sonne ist ein Stern.')],
  problemDialogue: [
    say('Astronautin', 'Mir fehlen Teile für meine Rakete!'),
    say('Erzähler', 'Ein Boggart schwebt kichernd mit einem Raketenteil davon!', { add: [actor('boggart', .45, .5, { vx: .5 })] }),
    say('Jonah', 'Wir bringen alle Teile zurück!')
  ],
  level: {
    mission: { type: 'collect', item: 'rocketpart', itemLabel: 'Raketenteile', itemColor: '#b0bec5', amount: 5, returnToNpc: true, icon: '🚀', returnText: 'Bring die Teile zur Astronautin!' },
    npc: { key: 'astronaut', label: 'Astronautin', color: '#ff9f43' }, enemies: 4
  },
  resolutionDialogue: [say('Astronautin', 'Jetzt kann meine Rakete wieder fliegen. Danke!'), say('Jonah', 'Gern geschehen.')],
  question: { question: 'Wie heißt der Planet, auf dem wir wohnen?', answers: ['Erde', 'Mars', 'Venus'], correctAnswer: 0,
              explanation: 'Genau! Heldi hat gesagt: Auf der Erde wohnen wir.' },
  returnFlight: { dialogue: [say('Heldi', 'Wir fliegen zurück zur Erde.')] },
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.'),
                    say('Erzähler', 'Heldi verschwindet leise im Mondlicht.', { actors: [actor('jonah', .22, .5)] })]
};
