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
import { validateAdventureAsync } from './adventures/loader.js';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { DialogueScene } from './scenes/DialogueScene.js';
import { CutsceneScene } from './scenes/CutsceneScene.js';
import { PlatformerScene } from './scenes/PlatformerScene.js';
import { QuestionScene } from './scenes/QuestionScene.js';
import { RewardScene } from './scenes/RewardScene.js';
import { EditorScene } from './scenes/EditorScene.js';
import { toLevelDef, testAdventure } from './editor/levelModel.js';

const SCENES = { dialogue: DialogueScene, cutscene: CutsceneScene, platformer: PlatformerScene, question: QuestionScene, reward: RewardScene };
const save = Storage.load(), sensors = new Sensors(), input = new Input(sensors);
const manager = new SceneManager(document.getElementById('scene-root'));

/** Spielt ein Abenteuer: jede Szene wird vollständig abgeschlossen, bevor die nächste existiert. */
async function playAdventure(adventure) {
  await prepareAdventure(adventure);                 // Grafiken des Abenteuers anmelden/laden (nicht sichtbar)
  const data = { score: 0, learning: [], stars: 0 };          // learning: Ergebnisse aller Lernaufgaben dieses Abenteuers
  const commit = () => {                             // Fortschritt speichern (aus der RewardScene aufgerufen)
    const total = data.learning.length, right = data.learning.filter(l => l.firstTry).length;   // richtig beim 1. Versuch
    data.stars = 3 + (total ? Math.round(3 * right / total) : 0); data.score += 50 * right;
    save.stars += data.stars; save.score += data.score;
    save.learning.total += total; save.learning.correct += right;
    save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(ADVENTURES.length, ADVENTURES.indexOf(adventure) + 2));
    Storage.save(save); return data;
  };
  const ctx = { save, input, sensors, adventure, data, commit };
  for (const step of buildSequence(adventure)) {
    const result = await manager.show(new SCENES[step.type](ctx, step));
    if (result && result.quit) return;               // Abbruch über Pause-Menü
  }
}
/** Entwickler-Editor: Bauen -> "Level testen" (spielt das Level direkt) -> zurück in den Editor. */
async function runEditor() {
  const base = { save, input, sensors }; let model = null;
  for (;;) {
    const r = await manager.show(new EditorScene(base, { model })); model = r.model;
    if (r.action !== 'test') return;
    const adv = testAdventure(toLevelDef(model));
    await prepareAdventure(adv);
    await manager.show(new PlatformerScene({ ...base, adventure: adv, data: { score: 0 } }));
  }
}
async function main() {
  await Assets.preload();
  initDebug();
  ADVENTURES.forEach(a => validateAdventureAsync(a));      // Dateien prüfen (SVG-Karten …), nur Konsolenmeldungen
  for (;;) {
    const choice = await manager.show(new MainMenuScene({ save, input, sensors }));
    if (choice && choice.editor) await runEditor();
    else if (choice) await playAdventure(choice);
  }
}
main();
