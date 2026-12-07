/**
 * main.js – Zweck: Controller / Story-Ablauf.
 * Level: Hinflug-Szene -> Intro-Dialog -> Spiel -> (Händler) -> Abschlussdialog -> Aufgabe -> Rückflug-Szene -> Ergebnis.
 */
import { Storage } from './storage.js';
import { Sensors } from './sensors.js';
import { Input } from './input.js';
import { Game } from './game.js';
import { UI } from './ui.js';
import { LEVELS } from './levels.js';
import { Learning } from './learning.js';
import { Assets } from './assets.js';
import { DialogSystem } from './dialog.js';
import { SceneManager } from './scenes.js';
import { initDebug } from './debug.js';

const $ = id => document.getElementById(id);
const save = Storage.load(), ui = new UI(), sensors = new Sensors(), input = new Input(sensors);
const dialog = new DialogSystem(), scenes = new SceneManager();
let current = null;

const game = new Game($('canvas'), input, { onHud: g => ui.updateHud(g), onMerchant: g => talkToMerchant(g) });

/** Händler berührt: zu wenig Käse -> Hinweis, sonst Abschlussablauf. */
async function talkToMerchant(g) {
  game.setPaused(true);
  if (g.cheese < g.total) {
    await dialog.play(current.hint(g.total - g.cheese));
    game.setPaused(false); return;
  }
  await dialog.play(current.outro);
  game.stop(); ui.show('task');
  const correct = await new Promise(res => ui.renderTask(Learning.createTask(current.topic), res));
  save.learning.total++; if (correct) save.learning.correct++;
  save.stars += 3 + (correct ? 3 : 0); save.score += g.score + (correct ? 50 : 0);
  save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(LEVELS.length, current.id + 1)); Storage.save(save);
  ui.setPad(false); ui.show('scene'); await scenes.play(current.outroScene);
  ui.renderResult(`${current.name} geschafft! 🌟`, `Punkte: ${g.score}${correct ? ' +50 Bonus' : ''} · Sterne: ${3 + (correct ? 3 : 0)}`);
  ui.show('result');
}

async function startLevel(level) {
  current = level;
  if (Input.isTouch) {                       // Nutzeraktion -> Gyroskop-Erlaubnis (iOS) direkt anfragen
    await sensors.enable(); await sensors.waitForData(1200);
  }
  ui.setPad(Input.isTouch && !sensors.active);   // Buttons NUR wenn mobil und kein Gyroskop
  ui.show('scene'); await scenes.play(level.introScene);
  ui.show(null); await dialog.play(level.intro);
  game.start(level);
}
function menu() { game.stop(); ui.setPad(false); ui.renderMenu(save, LEVELS, startLevel); ui.show('menu'); }

$('btn-pause').addEventListener('click', () => { game.setPaused(true); ui.show('pause'); });
$('btn-resume').addEventListener('click', () => { game.setPaused(false); ui.show(null); });
$('btn-quit').addEventListener('click', menu);
$('btn-next').addEventListener('click', menu);
window.addEventListener('resize', () => game.resize());
window.addEventListener('orientationchange', () => setTimeout(() => game.resize(), 200));
initDebug(game);
Assets.preload().then(menu);
