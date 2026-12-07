/**
 * main.js – Zweck: Einstiegspunkt, verbindet alle Module (Controller).
 * Ablauf: Menü -> Level -> Aufgabe -> Ergebnis -> Menü.
 */
import { Storage } from './storage.js';
import { Sensors } from './sensors.js';
import { Input } from './input.js';
import { Game } from './game.js';
import { UI } from './ui.js';
import { LEVELS } from './levels.js';
import { Learning } from './learning.js';

const $ = id => document.getElementById(id);
const save = Storage.load(), ui = new UI(), sensors = new Sensors(), input = new Input(sensors);
let current = null;

const game = new Game($('canvas'), input, {
  onHud: g => ui.updateHud(g),
  onFinish: g => {                                  // Level geschafft -> Lernaufgabe
    save.stars += g.stars; save.score += g.score; Storage.save(save);
    ui.show('task');
    ui.renderTask(Learning.createTask(current.topic), ok => finishLevel(g, ok));
  }
});

function finishLevel(g, correct) {
  save.learning.total++;
  if (correct) { save.learning.correct++; save.stars += 3; save.score += 50; }
  save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(LEVELS.length, current.id + 1));
  Storage.save(save);
  ui.renderResult(`${current.name} geschafft! 🌟`, `Sterne: ${g.stars}${correct ? ' +3 Bonus' : ''} · Punkte: ${g.score}${correct ? ' +50' : ''}`);
  ui.show('result');
}
function menu() { game.stop(); ui.renderMenu(save, LEVELS, startLevel); ui.show('menu'); }
function startLevel(level) { current = level; ui.show(null); game.start(level); }

$('btn-pause').addEventListener('click', () => { game.setPaused(true); ui.show('pause'); });
$('btn-resume').addEventListener('click', () => { game.setPaused(false); ui.show(null); });
$('btn-quit').addEventListener('click', menu);
$('btn-next').addEventListener('click', menu);
$('btn-gyro').addEventListener('click', async e => {
  const ok = await sensors.enable();                // Muss durch Nutzeraktion ausgelöst werden (iOS)
  e.target.textContent = ok ? '📱 Neigung an (Tippen = springen)' : 'Kein Gyroskop – nutze Tastatur/Touch';
});
if (!sensors.supported) $('btn-gyro').classList.add('hidden');   // Automatischer Fallback
menu();
