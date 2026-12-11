/**
 * _template.story.js – VORLAGE für eine neue Geschichte. NUR Texte, Cutscenes und Lernfrage – kein Gameplay.
 *  1. Kopieren nach js/stories/<id>.story.js und ausfüllen.
 *  2. Level im Editor bauen und als js/levels/<id>.level.js speichern.
 *  3. In js/adventures/index.js beides importieren und in ADVENTURE_LIST eintragen.
 *
 * Dialogzeile: say('Sprecher', 'Text')  (Audio später: say('Heldi','Hi',{audio:'assets/audio/x.mp3'}))
 * Optional pro Zeile: add:[actor('boggart',.45,.5,{vx:.5})] = zusätzliche Figur nur in dieser Zeile;
 *                     actors:[actor('jonah',.22,.5)]        = Bühne komplett ersetzen.
 * Sprecher außer Heldi/Jonah/Boggart/Erzähler stehen unter `characters` (stage:'destination' = steht am Zielort auf der Bühne).
 * Jede Lernaufgabe MUSS aus den Texten ableitbar sein (die Antwort kommt in den Dialogen vor). Neue Aufgabentypen: js/tasks/.
 */
import { say } from './helpers.js';
export const templateStory = {
  id: 'ort-id', title: 'Titel im Menü', place: 'Ortsname',
  visuals: {   // Bilder: assets/images/<key>.png (fehlt = Platzhalter)
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-ort', color: '#88aaff', label: 'Beschreibung des Ortes' }
  },
  characters: { 'Händler': { key: 'npc-ort', color: '#c78a4b', label: 'Händler', stage: 'destination' } },
  flight: { title: 'Animation: Flug nach …', emoji: '✈️' },           // optional, ggf. media: 'assets/video/flug.mp4'
  introDialogue: [say('Heldi', '…'), say('Jonah', '…')],             // 1 Begrüßung (Kinderzimmer)
  flightDialogue: [say('Heldi', '…')],                               // 2 Hinflug (Wissen für die Lernfrage!)
  problemDialogue: [say('Händler', '…')],                            // 3 Problem
  resolutionDialogue: [say('Händler', '…'), say('Jonah', '…')],     // 5 Abschlussgespräch (Level = .level.js)
  learningEvents: [                                                  // Lernaufgaben (beliebig viele, mit der Geschichte verbunden!)
    // phase: beforeFlight | afterFlight | afterProblem | afterGameplay (Standard) | afterReturn
    // type: multipleChoice { question, answers[], correctAnswer }  ·  numberInput { prompt, facts[], answer }  ·  mapClick { prompt, map, target }
    { phase: 'afterGameplay', type: 'multipleChoice', question: '…?', answers: ['richtig', 'falsch', 'falsch'], correctAnswer: 0, explanation: 'Genau! …' }
  ],
  returnFlight: { dialogue: [say('Heldi', '…')] },                   // 7 Rückflug
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.')]   // 8 Verabschiedung
};
