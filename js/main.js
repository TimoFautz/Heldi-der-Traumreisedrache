/**
 * main.js – Zweck: Einstieg. Verbindet SceneManager, Abenteuer-Register und generische Szenen.
 * Ablauf: Menü -> Abenteuer wählen -> buildSequence(Abenteuer) strikt nacheinander -> Menü.
 */
import { Storage } from './storage.js';
import { Sensors } from './sensors.js';
import { Input } from './input.js';
import { Assets } from './assets.js';
import { SceneManager } from './sceneManager.js';
import { buildSequence } from './story.js';
import { ADVENTURES } from './adventures/index.js';
import { prepareAdventure } from './adventures/loader.js';
import { initDebug } from './debug.js';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { DialogueScene } from './scenes/DialogueScene.js';
import { CutsceneScene } from './scenes/CutsceneScene.js';
import { PlatformerScene } from './scenes/PlatformerScene.js';
import { QuestionScene } from './scenes/QuestionScene.js';
import { RewardScene } from './scenes/RewardScene.js';

const SCENES = { dialogue: DialogueScene, cutscene: CutsceneScene, platformer: PlatformerScene, question: QuestionScene, reward: RewardScene };
const save = Storage.load(), sensors = new Sensors(), input = new Input(sensors);
const manager = new SceneManager(document.getElementById('scene-root'));

/** Spielt ein Abenteuer: jede Szene wird vollständig abgeschlossen, bevor die nächste existiert. */
async function playAdventure(adventure) {
  await prepareAdventure(adventure);                 // Grafiken des Abenteuers anmelden/laden (nicht sichtbar)
  const data = { score: 0, correct: false, stars: 0 };
  const commit = () => {                             // Fortschritt speichern (aus der RewardScene aufgerufen)
    data.stars = 3 + (data.correct ? 3 : 0); data.score += data.correct ? 50 : 0;
    save.stars += data.stars; save.score += data.score;
    save.learning.total++; if (data.correct) save.learning.correct++;
    save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(ADVENTURES.length, ADVENTURES.indexOf(adventure) + 2));
    Storage.save(save); return data;
  };
  const ctx = { save, input, sensors, adventure, data, commit };
  for (const step of buildSequence(adventure)) {
    const result = await manager.show(new SCENES[step.type](ctx, step));
    if (result && result.quit) return;               // Abbruch über Pause-Menü
  }
}
async function main() {
  await Assets.preload();
  initDebug();
  for (;;) {
    const adventure = await manager.show(new MainMenuScene({ save, input, sensors }));
    if (adventure) await playAdventure(adventure);
  }
}
main();
