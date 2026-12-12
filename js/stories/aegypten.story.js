/**
 * aegypten.story.js – NUR Geschichte: Dialoge, Erzähltexte, Cutscenes (Titel/Emoji/Video) und Lernfrage.
 * Kein Gameplay hier! Das Level steht unabhängig in js/levels/aegypten.level.js (vom Editor erzeugt).
 * Verknüpft werden beide in js/adventures/index.js.
 */
import { say, actor } from './helpers.js';
export const aegyptenStory = {
  id: "aegypten",
  title: "Das verschlossene Tor der Pyramide",
  place: "Ägypten",
  visuals: {
    room: { key: "room", color: "#35306b", label: "Jonahs Kinderzimmer" },
    destination: { key: "bg-aegypten", color: "#f4c76a", label: "Ägypten – Wüste und Pyramiden" }
  },
  characters: {
    "Forscherin": { key: "explorer", color: "#7fb069", label: "Forscherin", stage: "destination" }
  },
  flight: { title: "Animation: Flug nach Ägypten", emoji: "✈️" },
  introDialogue: [
    say("Heldi", "Hallo Jonah. Heute reisen wir nach Ägypten."),
    say("Jonah", "Zu den Pyramiden? Cool!")
  ],
  flightDialogue: [
    say("Heldi", "Die Pyramiden stehen in der Wüste von Ägypten."),
    say("Heldi", "Das Land liegt am großen Fluss Nil.")
  ],
  problemDialogue: [
    say("Forscherin", "Ein Boggart hat das Tor zur Pyramide mit Sand verriegelt!"),
    say("Forscherin", "Das Tor steht am Ende der Wüste. Nur wer es erreicht, kann es öffnen!"),
    say("Jonah", "Dann laufen wir los!")
  ],
  resolutionDialogue: [
    say("Forscherin", "Das Tor ist offen! Vielen Dank, ihr zwei."),
    say("Jonah", "Gern geschehen.")
  ],
  learningEvents: [
    { phase: "beforeFlight", type: "mapClick", title: "Reise-Rätsel", say: "Weißt du, wo Ägypten liegt?", prompt: "Tippe auf Ägypten.", map: "africa.svg", target: "EG", difficulty: "medium",
      explanation: "Genau! Ägypten liegt im Norden von Afrika." },
    { phase: "afterGameplay", type: "multipleChoice", question: "Wie heißt der große Fluss in Ägypten?", answers: ["Nil", "Rhein", "Donau"], correctAnswer: 0, explanation: "Genau! Heldi hat gesagt: Ägypten liegt am Fluss Nil." }
  ],
  returnFlight: { dialogue: [
    say("Heldi", "Jetzt fliegen wir heim.")
  ] },
  goodbyeDialogue: [
    say("Heldi", "Gute Nacht Jonah."),
    say("Jonah", "Gute Nacht Heldi."),
    say("Erzähler", "Heldi verschwindet leise im Mondlicht.", { actors: [actor("jonah", 0.22, 0.5)] })
  ]
};
