/**
 * dialogueBox.js – Zweck: Wiederverwendbare Sprechblase (Name, Text, Porträt, Audio, Events).
 * Wird von DialogueScene UND CutsceneScene (Erklärungen während des Flugs) genutzt.
 * Zeile: { speaker, text, audio: null | 'assets/audio/x.mp3' }. Hooks: 'dialog:line' / 'dialog:end' auf document.
 * Audio vorhanden -> abspielen, sonst nur Text.
 */
import { Assets } from './assets.js';
export const dialogueHtml = `<div class="dialog"><div class="dialog-box"><canvas class="portrait" width="72" height="72"></canvas>
  <div><strong class="spk"></strong><p class="txt"></p><small>Tippen zum Weiterlesen</small></div></div></div>`;

export class DialogueBox {
  /** @param {HTMLElement} el Element mit dialogueHtml @param {object[]} lines @param {(speaker:string)=>string|null} portraitOf
   *  @param {{onLine?:Function,onEnd:Function}} cb */
  constructor(el, lines, portraitOf, cb) { Object.assign(this, { el, lines, portraitOf, cb, i: 0, audio: null }); }
  start() { this.el.querySelector('.dialog').onclick = () => this.next(); this.next(); }
  next() {
    const q = s => this.el.querySelector(s); this.stopAudio();
    if (this.i >= this.lines.length) { document.dispatchEvent(new CustomEvent('dialog:end')); return this.cb.onEnd(); }
    const line = this.lines[this.i++], key = this.portraitOf(line.speaker), pc = q('.portrait'), x = pc.getContext('2d');
    q('.spk').textContent = line.speaker; q('.txt').textContent = line.text;
    x.clearRect(0, 0, 72, 72); pc.style.visibility = key ? 'visible' : 'hidden';
    if (key) Assets.draw(x, key, 4, 4, 64, 64);
    if (line.audio) { this.audio = new Audio(line.audio); this.audio.play().catch(() => { this.audio = null; }); }
    document.dispatchEvent(new CustomEvent('dialog:line', { detail: { line, audio: this.audio } }));
    if (this.cb.onLine) this.cb.onLine(line);
  }
  stopAudio() { if (this.audio) this.audio.pause(); this.audio = null; }
}
