/**
 * dialog.js – Zweck: Dialogsystem, vorbereitet für Vertonung, Lippenanimation, Synchronisation.
 * Eintrag: { speaker: "Heldi", text: "Hallo Jonah...", audio: null | "assets/audio/x.mp3" }
 * Hooks: Events 'dialog:line' (detail: {line, audio}) und 'dialog:end' auf `document`.
 */
import { Assets } from './assets.js';
const PORTRAIT = { Heldi: 'heldi', Jonah: 'jonah', 'Händler': 'merchant' };
const $ = id => document.getElementById(id);

export class DialogSystem {
  /** Spielt Zeilen nacheinander; Klick/Tipp = weiter. @param {object[]} lines @returns {Promise<void>} */
  play(lines) {
    return new Promise(done => {
      let i = 0, audio = null;
      const box = $('dialog'), ctx = $('dialog-portrait').getContext('2d');
      const show = () => {
        if (audio) audio.pause();
        if (i >= lines.length) {
          box.classList.add('hidden'); box.onclick = null;
          document.dispatchEvent(new CustomEvent('dialog:end')); return done();
        }
        const line = lines[i++];
        $('dialog-speaker').textContent = line.speaker; $('dialog-text').textContent = line.text;
        ctx.clearRect(0, 0, 72, 72); Assets.draw(ctx, PORTRAIT[line.speaker] || 'jonah', 4, 4, 64, 64);
        audio = null;
        if (line.audio) {                              // Audio vorhanden -> abspielen, sonst nur Text
          audio = new Audio(line.audio); audio.play().catch(() => { audio = null; });
        }
        document.dispatchEvent(new CustomEvent('dialog:line', { detail: { line, audio } }));
      };
      box.classList.remove('hidden'); box.onclick = show; show();
    });
  }
}
