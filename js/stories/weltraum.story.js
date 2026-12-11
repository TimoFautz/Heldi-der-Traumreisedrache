/**
 * weltraum.story.js – NUR Geschichte: Dialoge, Erzähltexte, Cutscenes (Titel/Emoji/Video) und Lernfrage.
 * Kein Gameplay hier! Das Level steht unabhängig in js/levels/weltraum.level.js (vom Editor erzeugt).
 * Verknüpft werden beide in js/adventures/index.js.
 */
import { say, actor } from './helpers.js';
export const weltraumStory = {
  id: "weltraum",
  title: "Die verschwundenen Raketenteile",
  place: "Weltraum",
  visuals: {
    room: { key: "room", color: "#35306b", label: "Jonahs Kinderzimmer" },
    destination: { key: "bg-weltraum", color: "#12083a", label: "Weltraum – Raumstation" }
  },
  characters: {
    "Astronautin": { key: "astronaut", color: "#ff9f43", label: "Astronautin", stage: "destination" }
  },
  flight: { title: "Animation: Flug ins Weltall", emoji: "🚀" },
  introDialogue: [
    say("Heldi", "Hallo Jonah. Heute reisen wir ins Weltall."),
    say("Jonah", "Hoffentlich ist es dort nicht zu dunkel.")
  ],
  flightDialogue: [
    say("Heldi", "Schau, dort unten ist die Erde. Auf diesem Planeten wohnen wir."),
    say("Heldi", "Die Erde ist ein Planet, und die Sonne ist ein Stern.")
  ],
  problemDialogue: [
    say("Astronautin", "Mir fehlen Teile für meine Rakete!"),
    say("Erzähler", "Ein Boggart schwebt kichernd mit einem Raketenteil davon!", { add: [actor("boggart", 0.45, 0.5, { vx: 0.5 })] }),
    say("Jonah", "Wir bringen alle Teile zurück!")
  ],
  resolutionDialogue: [
    say("Astronautin", "Jetzt kann meine Rakete wieder fliegen. Danke!"),
    say("Jonah", "Gern geschehen.")
  ],
  learningEvents: [
    { phase: "afterGameplay", type: "multipleChoice", question: "Wie heißt der Planet, auf dem wir wohnen?", answers: ["Erde", "Mars", "Venus"], correctAnswer: 0, explanation: "Genau! Heldi hat gesagt: Auf der Erde wohnen wir." }
  ],
  returnFlight: { dialogue: [
    say("Heldi", "Wir fliegen zurück zur Erde.")
  ] },
  goodbyeDialogue: [
    say("Heldi", "Gute Nacht Jonah."),
    say("Jonah", "Gute Nacht Heldi."),
    say("Erzähler", "Heldi verschwindet leise im Mondlicht.", { actors: [actor("jonah", 0.22, 0.5)] })
  ]
};
