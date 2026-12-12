/**
 * MainMenuScene.js – Zweck: Hauptmenü (Hintergrund, Logo, Levelauswahl, Einstellungen). Keine Spielwelt!
 * Liest die Abenteuerliste aus adventures/index.js. Ergebnis: das gewählte Abenteuer. sensors.enable() läuft direkt im Klick (iOS verlangt eine Nutzergeste).
 */
import { Scene } from './Scene.js';
import { Assets } from '../assets.js';
import { ADVENTURES } from '../adventures/index.js';
import { Storage } from '../storage.js';
import { EDITOR_CONFIG } from '../config.js';
import { CREDITS } from '../credits.js';

export class MainMenuScene extends Scene {
  build(el) {
    el.innerHTML = `<canvas class="stage"></canvas><div class="screen clear">
      <div class="logo-box"><h1>🐉 Heldi</h1></div><p>Der Traumreisedrache</p><p class="stats"></p>
      <div class="levels"></div><button class="secondary btn-set">⚙ Einstellungen</button>
      ${EDITOR_CONFIG.enabled ? '<button class="ed-open" title="Entwickler">🛠️</button>' : ''}
      <div class="ed-lock hidden"><div><p>Entwickler-Zugang</p><input type="password" class="ed-pw" autocomplete="off"><p class="ed-msg"></p>
        <div><button class="ed-ok">OK</button> <button class="ed-cancel secondary">Abbrechen</button></div></div></div>
      <div class="settings hidden"><label><input type="checkbox" class="chk-tilt"> Neigungssteuerung (Handy)</label>
        <button class="secondary btn-reset">Fortschritt zurücksetzen</button>
        <button class="secondary btn-credits">Credits</button><div class="credits hidden"></div></div></div>`;
  }
  start() {
    const { save, sensors, input } = this.ctx, q = s => this.el.querySelector(s);
    const paint = () => { const c = q('.stage'), d = devicePixelRatio || 1; c.width = c.clientWidth * d; c.height = c.clientHeight * d;
      const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); Assets.drawBg(x, 'menubg', c.clientWidth, c.clientHeight, '#2a2070', 'Menü-Hintergrund'); };
    paint(); this.onResize = paint; window.addEventListener('resize', paint);
    if (Assets.images.logo) q('.logo-box').innerHTML = `<img class="logo" src="${Assets.images.logo.src}" alt="Heldi">`;
    q('.stats').textContent = `⭐ ${save.stars} · Punkte ${save.score} · Aufgaben richtig ${save.learning.correct}/${save.learning.total}`;
    ADVENTURES.forEach((l, idx) => {
      const b = document.createElement('button'); b.textContent = l.title; b.disabled = idx + 1 > save.unlockedLevel && !l.alwaysOpen;
      b.onclick = () => { const p = Input_wants(input) ? sensors.enable() : Promise.resolve(); p.then(() => this.finish(l)); };
      q('.levels').appendChild(b);
    });
    if (EDITOR_CONFIG.enabled) {                                   // Passwortdialog für den Editor (nur Entwickler)
      const lock = q('.ed-lock'), pw = q('.ed-pw'), tryOpen = () => {
        if (pw.value === EDITOR_CONFIG.password) this.finish({ editor: true });
        else { q('.ed-msg').textContent = 'Zugriff verweigert'; pw.value = ''; } };
      q('.ed-open').onclick = () => { q('.ed-msg').textContent = ''; pw.value = ''; lock.classList.remove('hidden'); pw.focus(); };
      q('.ed-ok').onclick = tryOpen; q('.ed-cancel').onclick = () => lock.classList.add('hidden');
      pw.onkeydown = e => { if (e.key === 'Enter') tryOpen(); };
    }
    q('.credits').innerHTML = CREDITS.map(c => `<p><b>${c.title}:</b> ${c.text}<br><a href="${c.url}" target="_blank" rel="noopener">${c.url}</a><br>Lizenz: ${c.license}</p>`).join('');   // Daten: js/credits.js
    q('.btn-credits').onclick = () => q('.credits').classList.toggle('hidden');
    q('.btn-set').onclick = () => q('.settings').classList.toggle('hidden');
    q('.chk-tilt').checked = save.settings.tilt;
    q('.chk-tilt').onchange = e => { save.settings.tilt = e.target.checked; Storage.save(save); };
    let armed = false; const r = q('.btn-reset');
    r.onclick = () => {
      if (!armed) { armed = true; r.textContent = 'Sicher? Nochmal tippen'; return; }
      Object.assign(save, Storage.defaults()); Storage.save(save); this.finish(null);   // null -> Menü wird neu aufgebaut
    };
  }
  async exit() { window.removeEventListener('resize', this.onResize); await super.exit(); }
}
const Input_wants = input => input.constructor.isTouch;     // Neigung UND Schütteln brauchen die Sensor-Erlaubnis
