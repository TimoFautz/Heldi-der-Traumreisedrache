/** london.js – Abenteuer "Die verschwundenen Teebeutel von London" (nur Daten). */
import { say, actor } from './helpers.js';
export const london = {
  id: 'london', title: 'Die verschwundenen Teebeutel von London', place: 'London',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-london', color: '#8b93a8', label: 'London – Big Ben' }, ground: '#555b6e'
  },
  characters: { 'Teehändlerin': { key: 'teaseller', color: '#c27ba0', label: 'Teehändlerin' } },
  introDialogue: [say('Heldi', 'Hallo Jonah. Heute reisen wir nach England.'), say('Jonah', 'Ich war noch nie dort!')],
  flightDialogue: [say('Heldi', 'Der Big Ben ist ein berühmter Uhrturm in London.'), say('Heldi', 'London ist die Hauptstadt von England.')],
  problemDialogue: [
    say('Teehändlerin', 'Oh nein, meine Teebeutel sind weg!'),
    say('Erzähler', 'Ein Boggart flitzt mit einem Teebeutel davon!', { add: [actor('boggart', .45, .5, { vx: .5 })] }),
    say('Jonah', 'Den schnappen wir uns!')
  ],
  level: { missionType: 'collect', targetItem: 'teabag', itemLabel: 'Teebeutel', itemColor: '#a0522d', amount: 5, icon: '🫖',
           npc: { key: 'teaseller', label: 'Teehändlerin', color: '#c27ba0' }, returnText: 'Bring die Teebeutel zur Teehändlerin!', enemies: 4 },
  resolutionDialogue: [say('Teehändlerin', 'Vielen Dank, jetzt gibt es endlich Tee!'), say('Jonah', 'Gern geschehen.')],
  question: { question: 'Wie heißt die Hauptstadt von England?', answers: ['London', 'Paris', 'Rom'], correctAnswer: 0,
              explanation: 'Genau! Heldi hat gesagt: London ist die Hauptstadt von England.' },
  returnFlight: { dialogue: [say('Heldi', 'Zeit, nach Hause zu fliegen.')] },
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.'),
                    say('Erzähler', 'Heldi verschwindet leise im Mondlicht.', { actors: [actor('jonah', .22, .5)] })]
};
