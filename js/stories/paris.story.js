/**
 * paris.story.js – NUR Geschichte: Dialoge, Erzähltexte, Cutscenes (Titel/Emoji/Video) und Lernfrage.
 * Kein Gameplay hier! Das Level steht unabhängig in js/levels/paris.level.js (vom Editor erzeugt).
 * Verknüpft werden beide in js/adventures/index.js.
 */
import { say, actor } from './helpers.js';
export const parisStory = {
  id: "paris",
  title: "Der verschwundene Käse von Paris",
  place: "Paris",
  visuals: {
    room: { key: "room", color: "#35306b", label: "Jonahs Kinderzimmer" },
    destination: { key: "bg-paris", color: "#6aa9ff", label: "Paris – Eiffelturm" }
  },
  characters: {
    "Käsehändler": { key: "merchant", color: "#c78a4b", label: "Händler", stage: "destination" }
  },
  flight: { title: "Animation: Flug nach Paris", emoji: "✈️" },
  introDialogue: [
    say("Heldi", "Hallo Jonah, du brauchst keine Angst vor dem Gewitter zu haben. Heute reisen wir nach Frankreich."),
    say("Jonah", "Das klingt spannend.")
  ],
  flightDialogue: [
    say("Heldi", "Der Eiffelturm steht in Paris."),
    say("Heldi", "Paris ist die Hauptstadt von Frankreich. Dort isst man besonders gern Käse.")
  ],
  problemDialogue: [
    say("Käsehändler", "Hilfe! Mein Käse wurde gestohlen!"),
    say("Erzähler", "Plötzlich huscht ein Boggart mit Käse in den Händen herbei!", { add: [actor("boggart", 0.45, 0.5)] }),
    say("Erzähler", "Hihi! Der Boggart rennt mit dem Käse davon!", { add: [actor("boggart", 0.45, 0.5, { vx: 0.5 })] }),
    say("Jonah", "Wir holen den Käse zurück!")
  ],
  resolutionDialogue: [
    say("Jonah", "Hier ist der Käse. Es sind 5 Stück."),
    say("Käsehändler", "Danke, aber ich habe nur 3 Käse verloren."),
    say("Käsehändler", "Den Rest dürft ihr behalten."),
    say("Käsehändler", "Weißt du, wie viele Käse übrig bleiben?")
  ],
  question: { kind: "calculation", question: "Ihr habt 5 Käse gefunden. Der Händler braucht 3 Käse zurück. Wie viele Käse bleiben übrig?", answers: ["1", "2", "3"], correctAnswer: 1, explanation: "Genau! 5 − 3 = 2. Es bleiben 2 Käse übrig." },
  returnFlight: { dialogue: [
    say("Heldi", "Jetzt geht es zurück nach Hause.")
  ] },
  goodbyeDialogue: [
    say("Heldi", "Gute Nacht Jonah."),
    say("Jonah", "Gute Nacht Heldi."),
    say("Erzähler", "Heldi verschwindet leise im Mondlicht.", { actors: [actor("jonah", 0.22, 0.5)] })
  ]
};
