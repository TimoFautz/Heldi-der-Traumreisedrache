/**
 * london.js – "Die verschwundene Glocke von Big Ben" (Mission: reach – Verfolgungsjagd). Nur Daten.
 * Der Boggart flieht mit der Glocke durchs Level; Berühren beendet die Mission.
 */
import { say, actor } from './helpers.js';
import { londonLevel } from '../levels/london.js';
export const london = {
  id: 'london', title: 'Die verschwundene Glocke von Big Ben', place: 'London',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-london', color: '#8b93a8', label: 'London – Big Ben an der Themse' }, ground: '#555b6e'
  },
  spell: 'lightning',   // Drachenzauber aus spells.js (Traumsand sammeln, ab 50: R drücken / Gerät schütteln)
  characters: { 'Aufseher': { key: 'warden', color: '#5c6bc0', label: 'Aufseher' } },
  introDialogue: [
    say('Heldi', 'Hallo Jonah. Heute reisen wir nach London.'),
    say('Jonah', 'Das klingt spannend.')
  ],
  flight: { title: 'Animation: Flug nach London', emoji: '✈️' },
  flightDialogue: [
    say('Heldi', 'Der berühmte Uhrturm Big Ben steht in London.'),
    say('Heldi', 'London ist die Hauptstadt von England. Und dort fließt die Themse.')
  ],
  problemDialogue: [
    say('Aufseher', 'Hilfe! Ein Boggart hat die Glocke von Big Ben gestohlen!'),
    say('Erzähler', 'Der Boggart klemmt sich die Glocke unter den Arm und rennt davon!', { add: [actor('boggart', .45, .5, { vx: .5 })] }),
    say('Jonah', 'Hinterher! Den fangen wir!'),
    say('Heldi', 'Sammle Traumsand ✨. Mit genug davon wirke ich den Blitzdrachen-Zauber: Taste R oder Gerät schütteln!'),
    say('Heldi', 'Dann bist du blitzschnell und holst den Boggart ein.')
  ],
  level: londonLevel,   // vom Editor exportiert: js/levels/london.js (Plattformen, Boggart-Start, Traumsand, Ziel …)
  resolutionDialogue: [
    say('Erzähler', 'Der Boggart lässt die Glocke fallen und flitzt kichernd davon.'),
    say('Aufseher', 'Die Glocke ist wieder da! Vielen Dank, ihr zwei.'),
    say('Jonah', 'Gern geschehen.')
  ],
  question: { question: 'In welcher Stadt steht Big Ben?', answers: ['London', 'Paris', 'Rom'], correctAnswer: 0,
              explanation: 'Genau! Heldi hat gesagt: Big Ben steht in London.' },
  returnFlight: { dialogue: [say('Heldi', 'Jetzt fliegen wir wieder nach Hause.')] },
  goodbyeDialogue: [
    say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.'),
    say('Erzähler', 'Heldi verschwindet leise im Mondlicht.', { actors: [actor('jonah', .22, .5)] })
  ]
};
