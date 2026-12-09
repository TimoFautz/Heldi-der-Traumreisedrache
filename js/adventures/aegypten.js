/** aegypten.js – "Das verschlossene Tor der Pyramide" (Mission: reach → Tor am Ende der Wüste). Nur Daten. */
import { say, actor } from './helpers.js';
export const aegypten = {
  id: 'aegypten', title: 'Das verschlossene Tor der Pyramide', place: 'Ägypten',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-aegypten', color: '#f4c76a', label: 'Ägypten – Wüste und Pyramiden' }, ground: '#d9a441'
  },
  spell: null,   // kein Drachenzauber -> kein Traumsand, keine Zauberanzeige, kein R/Schütteln
  characters: { 'Forscherin': { key: 'explorer', color: '#7fb069', label: 'Forscherin' } },
  introDialogue: [say('Heldi', 'Hallo Jonah. Heute reisen wir nach Ägypten.'), say('Jonah', 'Zu den Pyramiden? Cool!')],
  flight: { title: 'Animation: Flug nach Ägypten', emoji: '✈️' },
  flightDialogue: [say('Heldi', 'Die Pyramiden stehen in der Wüste von Ägypten.'), say('Heldi', 'Das Land liegt am großen Fluss Nil.')],
  problemDialogue: [
    say('Forscherin', 'Ein Boggart hat das Tor zur Pyramide mit Sand verriegelt!'),
    say('Forscherin', 'Das Tor steht am Ende der Wüste. Nur wer es erreicht, kann es öffnen!'),
    say('Jonah', 'Dann laufen wir los!')
  ],
  level: {
    mission: { type: 'reach', target: 'goal', goalKey: 'pyramid-gate', goalLabel: 'Pyramidentor', icon: '🔺', text: 'Erreiche das Tor der Pyramide!' },
    npc: { key: 'explorer', label: 'Forscherin', color: '#7fb069' },
    layout: { obstacles: [{ x: 600, w: 60, h: 40 }, { x: 1000, w: 50, h: 60 }, { x: 1500, w: 60, h: 45 }, { x: 1950, w: 50, h: 55 }], enemies: [[700, 950], [1600, 1850]] }
  },
  resolutionDialogue: [say('Forscherin', 'Das Tor ist offen! Vielen Dank, ihr zwei.'), say('Jonah', 'Gern geschehen.')],
  question: { question: 'Wie heißt der große Fluss in Ägypten?', answers: ['Nil', 'Rhein', 'Donau'], correctAnswer: 0,
              explanation: 'Genau! Heldi hat gesagt: Ägypten liegt am Fluss Nil.' },
  returnFlight: { dialogue: [say('Heldi', 'Jetzt fliegen wir heim.')] },
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.'),
                    say('Erzähler', 'Heldi verschwindet leise im Mondlicht.', { actors: [actor('jonah', .22, .5)] })]
};
