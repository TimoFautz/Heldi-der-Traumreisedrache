/**
 * story.js – Zweck: Die Geschichte als DATEN. buildSequence() liefert die exakte Szenenfolge eines Levels;
 * der SceneManager spielt sie strikt nacheinander ab (immer nur eine Szene aktiv).
 * Dialogzeile: { speaker, text, audio: null, actors?: [...] }  – `actors` ersetzt die Figuren auf der Bühne
 * (x,y in Bruchteilen der Bühne, vx = Laufgeschwindigkeit in Bühnenbreiten/s).
 */
import { LEVELS } from './levels.js';
const L = (speaker, text, actors) => ({ speaker, text, audio: null, ...(actors ? { actors } : {}) });
const A = (key, x, y, extra = {}) => ({ key, x, y, ...extra });
const ROOM = { key: 'room', color: '#35306b', label: 'Jonahs Kinderzimmer' };

/** Platzhalter-Cutscenes; eigene Videos später über `media: 'assets/video/flug-1.mp4'`. */
export const CUTSCENES = {};
LEVELS.forEach(l => {
  CUTSCENES['flug-' + l.id] = { title: `Animation: Flug nach ${l.place}`, emoji: '✈️', color: l.sky, media: null };
  CUTSCENES['rueck-' + l.id] = { title: 'Animation: Rückflug nach Hause', emoji: '🏠', color: '#3a2d7a', media: null };
});

/** @returns {{type:string}[]} die Szenenfolge: Kinderzimmer → Flug → Ankunft → Level → Abschluss → Frage → Erfolg → Rückflug → Gute Nacht → Belohnung */
export function buildSequence(level) {
  const bg = { key: 'bg' + level.id, color: level.sky, label: level.place };
  const room = [A('heldi', .78, .35), A('jonah', .22, .5)];
  const stage = [A('heldi', .28, .4), A('jonah', .12, .5), A('merchant', .8, .45)];
  const left = 5 - level.lost;
  const task = { text: `Du hast 5 Käse. Der Händler braucht ${level.lost}. Wie viele Käse bleiben übrig?`,
                 answers: [left - 1, left, left + 1].map(String), correct: String(left) };
  return [
    { type: 'dialogue', bg: ROOM, lines: [
      L('Heldi', `Hallo Jonah, du brauchst keine Angst vor dem Gewitter zu haben. Zusammen reisen wir ${level.to}, das wird super.`, room),
      L('Jonah', 'Danke Heldi, das wäre super.')] },
    { type: 'cutscene', id: 'flug-' + level.id },
    { type: 'dialogue', bg, lines: [
      L('Heldi', level.landmark, stage),
      L('Händler', 'Wo ist denn mein Käse geblieben?'),
      L('Erzähler', 'Plötzlich huscht ein Boggart mit Käse in den Händen herbei!', [...stage, A('boggart', .45, .5)]),
      L('Erzähler', 'Hihi! Der Boggart rennt mit dem Käse davon!', [...stage, A('boggart', .45, .5, { vx: .5 })])] },
    { type: 'platformer' },
    { type: 'dialogue', bg, lines: [
      L('Jonah', 'Hier ist der Käse.', stage),
      L('Händler', `Danke, aber ich habe nur ${level.lost} verloren.`),
      L('Händler', 'Jetzt habe ich zu viel.'),
      L('Händler', 'Den Rest dürft ihr behalten.'),
      L('Händler', 'Weißt du, wie viele Käse übrig bleiben?')] },
    { type: 'question', task },
    { type: 'dialogue', bg, lines: [
      L('Händler', `Genau! Es bleiben ${left} Käse übrig.`, stage),
      L('Jonah', 'Die teilen wir uns.'),
      L('Heldi', 'Das klingt fair.')] },
    { type: 'cutscene', id: 'rueck-' + level.id },
    { type: 'dialogue', bg: ROOM, lines: [
      L('Heldi', 'Gute Nacht Jonah.', room),
      L('Jonah', 'Gute Nacht Heldi.'),
      L('Erzähler', 'Heldi verschwindet leise im Mondlicht.', [A('jonah', .22, .5)])] },
    { type: 'reward' }
  ];
}
