/**
 * london.story.js – NUR Geschichte: Dialoge, Erzähltexte, Cutscenes (Titel/Emoji/Video) und Lernfrage.
 * Kein Gameplay hier! Das Level steht unabhängig in js/levels/london.level.js (vom Editor erzeugt).
 * Verknüpft werden beide in js/adventures/index.js.
 */
import { say, actor } from './helpers.js';
export const londonStory = {
  id: "london",
  title: "Die verschwundene Glocke von Big Ben",
  place: "London",
  visuals: {
    room: { key: "room", color: "#35306b", label: "Jonahs Kinderzimmer" },
    destination: { key: "bg-london", color: "#8b93a8", label: "London – Big Ben an der Themse" }
  },
  characters: {
    "Aufseher": { key: "warden", color: "#5c6bc0", label: "Aufseher", stage: "destination" }
  },
  flight: { title: "Animation: Flug nach London", emoji: "✈️" },
  introDialogue: [
    say("Heldi", "Hallo Jonah. Heute reisen wir nach London."),
    say("Jonah", "Das klingt spannend.")
  ],
  flightDialogue: [
    say("Heldi", "Der berühmte Uhrturm Big Ben steht in London."),
    say("Heldi", "London ist die Hauptstadt von England. Und dort fließt die Themse.")
  ],
  problemDialogue: [
    say("Aufseher", "Hilfe! Ein Boggart hat die Glocke von Big Ben gestohlen!"),
    say("Erzähler", "Der Boggart klemmt sich die Glocke unter den Arm und rennt davon!", { add: [actor("boggart", 0.45, 0.5, { vx: 0.5 })] }),
    say("Jonah", "Hinterher! Den fangen wir!"),
    say("Heldi", "Sammle Traumsand ✨. Mit genug Traumsand aktiviere ich den Blitzdrachen (R drücken oder schütteln) und sprinte blitzschnell!"),
    say("Heldi", "Dann bist du blitzschnell und holst den Boggart ein.")
  ],
  resolutionDialogue: [
    say("Erzähler", "Der Boggart lässt die Glocke fallen und flitzt kichernd davon."),
    say("Aufseher", "Die Glocke ist wieder da! Vielen Dank, ihr zwei."),
    say("Jonah", "Gern geschehen.")
  ],
  learningEvents: [
    { phase: "afterGameplay", type: "multipleChoice", question: "In welcher Stadt steht Big Ben?", answers: ["London", "Paris", "Rom"], correctAnswer: 0, explanation: "Genau! Heldi hat gesagt: Big Ben steht in London." }
  ],
  returnFlight: { dialogue: [
    say("Heldi", "Jetzt fliegen wir wieder nach Hause.")
  ] },
  goodbyeDialogue: [
    say("Heldi", "Gute Nacht Jonah."),
    say("Jonah", "Gute Nacht Heldi."),
    say("Erzähler", "Heldi verschwindet leise im Mondlicht.", { actors: [actor("jonah", 0.22, 0.5)] })
  ]
};
