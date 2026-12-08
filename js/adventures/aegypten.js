/** aegypten.js – Abenteuer "Die verschwundenen Goldmünzen von Ägypten" (nur Daten). */
import { say, actor } from './helpers.js';
export const aegypten = {
  id: 'aegypten', title: 'Die verschwundenen Goldmünzen von Ägypten', place: 'Ägypten',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-aegypten', color: '#f4c76a', label: 'Ägypten – Pyramiden' }, ground: '#d9a441'
  },
  characters: { 'Forscherin': { key: 'explorer', color: '#7fb069', label: 'Forscherin' } },
  introDialogue: [say('Heldi', 'Hallo Jonah. Heute reisen wir nach Ägypten.'), say('Jonah', 'Zu den Pyramiden? Cool!')],
  flightDialogue: [say('Heldi', 'Die Pyramiden stehen in Ägypten.'), say('Heldi', 'Das Land liegt am großen Fluss Nil.')],
  problemDialogue: [
    say('Forscherin', 'Meine Goldmünzen sind verschwunden!'),
    say('Erzähler', 'Ein Boggart rennt klimpernd davon!', { add: [actor('boggart', .45, .5, { vx: .5 })] }),
    say('Jonah', 'Wir finden sie wieder!')
  ],
  level: { missionType: 'collect', targetItem: 'coin', itemLabel: 'Goldmünzen', itemColor: '#ffc400', amount: 5, icon: '🪙',
           npc: { key: 'explorer', label: 'Forscherin', color: '#7fb069' }, returnText: 'Bring die Münzen zur Forscherin!', enemies: 4 },
  resolutionDialogue: [say('Forscherin', 'Danke, ihr habt alles gefunden!'), say('Jonah', 'Gern geschehen.')],
  question: { question: 'Wie heißt der große Fluss in Ägypten?', answers: ['Nil', 'Rhein', 'Donau'], correctAnswer: 0,
              explanation: 'Genau! Heldi hat gesagt: Ägypten liegt am Fluss Nil.' },
  returnFlight: { dialogue: [say('Heldi', 'Jetzt fliegen wir heim.')] },
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.'),
                    say('Erzähler', 'Heldi verschwindet leise im Mondlicht.', { actors: [actor('jonah', .22, .5)] })]
};
