/**
 * _template.js – VORLAGE für ein neues Abenteuer. So geht's:
 *  1. Datei kopieren (z. B. rom.js), alle Felder ausfüllen.
 *  2. In js/adventures/index.js importieren und in die Liste ADVENTURES eintragen (2 Zeilen).
 *  Fertig – keine weitere Programmierung nötig. Prüfmeldungen erscheinen in der Browser-Konsole.
 *
 * Dialogzeile: say('Sprecher', 'Text')  (audio später: say('Heldi','Hi',{audio:'assets/audio/x.mp3'}))
 * Optional pro Zeile: add:[actor('boggart',.45,.5,{vx:.5})] = zusätzliche Figur nur in dieser Zeile
 *                     actors:[actor('jonah',.22,.5)]        = Bühne komplett ersetzen
 * Sprecher außer Heldi/Jonah/Boggart/Erzähler müssen unter `characters` stehen (Porträt-Grafik).
 * Die Lernfrage MUSS aus den Abschnitten 1–5 ableitbar sein (richtige Antwort kommt dort vor; Rechenaufgaben: kind: 'calculation').
 * Die Geschichte bestimmt die Missionsart – wähle sie passend zum Ort und zum Problem.
 */
import { say } from './helpers.js';
export const template = {
  id: 'ort-id', title: 'Titel im Menü', place: 'Ortsname',
  visuals: {
    room: { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' },
    destination: { key: 'bg-ort', color: '#88aaff', label: 'Beschreibung des Ortes' },   // Bild: assets/images/bg-ort.png
    ground: '#4a8f3c'
  },
  spell: null,   // oder eine Zauber-ID aus js/spells.js, z. B. 'lightning' (dann gibt es Traumsand + Zauberanzeige)
  characters: { 'Händler': { key: 'npc-ort', color: '#c78a4b', label: 'Händler' } },
  introDialogue: [say('Heldi', '…'), say('Jonah', '…')],          // 1 Begrüßung
  flight: { title: 'Animation: Flug nach …', emoji: '✈️' },        // optional, ggf. media: 'assets/video/flug.mp4'
  flightDialogue: [say('Heldi', '…')],                             // 2 Hinflug (Wissen für die Lernfrage!)
  problemDialogue: [say('Händler', '…')],                          // 3 Problem
  level: {                                                         // 4 Gameplay – Missionsart wählen:
    // A) Sammeln:  mission: { type: 'collect', item: 'item-key', itemLabel: 'Dinge', amount: 5, returnToNpc: true, icon: '⭐', returnText: '…' }
    // B) Erreichen: mission: { type: 'reach', target: 'boggart' | 'goal' | 'npc', carry: 'bell', goalKey: 'gate', text: '…', icon: '📍' }
    //    boggart = fliehender Boggart (optional mit Objekt `carry`), goal = Tor am Levelende, npc = NPC wartet am Levelende
    // Später (noch nicht implementiert): escort, deliver, repair, find, activate – siehe js/missions.js
    mission: { type: 'collect', item: 'item-key', itemLabel: 'Dinge', amount: 5, returnToNpc: true, icon: '⭐' },
    npc: { key: 'npc-ort', label: 'Händler' },                       // Auftraggeber (steht am Levelstart; Ziel bei collect/returnToNpc)
    enemies: 4,                                                      // optional: Anzahl Patrouillen-Boggarts
    // layout: { obstacles: [{ x: 600, w: 50, h: 40 }], enemies: [[700, 1000]] }   // optional: Hindernisse/Plattformen/Gegner überschreiben
  },
  resolutionDialogue: [say('Händler', '…'), say('Jonah', '…')],   // 5 Abschlussgespräch
  question: { question: '…?', answers: ['richtig', 'falsch', 'falsch'], correctAnswer: 0, explanation: 'Genau! …' },   // 6
  returnFlight: { dialogue: [say('Heldi', '…')] },                 // 7 Rückflug
  goodbyeDialogue: [say('Heldi', 'Gute Nacht Jonah.'), say('Jonah', 'Gute Nacht Heldi.')]   // 8 Verabschiedung
};
