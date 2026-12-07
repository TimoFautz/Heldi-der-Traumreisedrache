/**
 * RewardScene.js – Zweck: Belohnungsbildschirm. Speichert den Fortschritt (ctx.commit) und führt zurück ins Menü.
 */
import { Scene } from './Scene.js';
export class RewardScene extends Scene {
  build(el) { el.innerHTML = `<div class="screen"><h1>Abenteuer abgeschlossen! 🌟</h1><p class="stars"></p><p class="info"></p><button class="back">Zum Hauptmenü</button></div>`; }
  start() {
    const d = this.ctx.commit(), q = s => this.el.querySelector(s);
    q('.stars').textContent = '⭐'.repeat(d.stars); q('.info').textContent = `${d.stars} Sterne · ${d.score} Punkte`;
    q('.back').onclick = () => this.finish();
  }
}
