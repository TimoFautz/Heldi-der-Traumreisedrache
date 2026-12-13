/**
 * input.js – Zweck: Vereinheitlicht Eingaben. Kennt KEINE konkreten Zauber – meldet nur "Zauber-Wunsch".
 * Bewegung: Gyroskop (useTilt+aktiv) > virtuelle Buttons (Fallback) > A/D.
 * Springen: Leertaste ODER jede Berührung. Zauber: Taste R ODER kräftiges Schütteln (oder Fallback-Button).
 */
import { PLAYER_CONFIG as C } from './config.js';
export class Input {
  static isTouch = navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  constructor(sensors) {
    this.sensors = sensors; this.keys = new Set(); this.virt = 0; this.jumpQueued = false; this.spellQueued = false; this.attackQueued = false; this.useTilt = true; this.touches = new Set();
    ['touchmove', 'gesturestart', 'contextmenu'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
    window.addEventListener('keydown', e => {
      if (e.target.matches && e.target.matches('input, textarea, select')) return;   // Tippen in Formularfeldern (Editor) nicht abfangen
      this.keys.add(e.code);
      if (e.code === 'Space') { this.jumpQueued = true; e.preventDefault(); }
      if (e.code === 'KeyR' && !e.repeat) this.spellQueued = true;
      if (e.code === 'KeyF') this.attackQueued = true;
    });
    window.addEventListener('keyup', e => this.keys.delete(e.code));
    document.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && !e.target.closest('.pad button, .hud button, .spellhud button, .atk, .screen')) { this.jumpQueued = true; this.touches.add(e.pointerId); }
    });
    ['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, e => this.touches.delete(e.pointerId)));
  }
  /** Bindet die Fallback-Buttons der aktuellen PlatformerScene (Elemente verschwinden mit der Szene). */
  attachPad(pad) {
    pad.querySelectorAll('button').forEach(b => {
      const dir = Number(b.dataset.dir);
      b.addEventListener('pointerdown', () => { this.virt = dir; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { if (this.virt === dir) this.virt = 0; }));
    });
  }
  detachPad() { this.virt = 0; }
  get direction() {
    if (this.useTilt && this.sensors.active) return C.analogTilt ? this.sensors.tilt : Math.sign(this.sensors.tilt);
    if (this.virt) return this.virt;
    return (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
  }
  /** Sprungtaste/Berührung wird gerade gehalten (unter Wasser: aufwärts schwimmen). */
  get jumpHeld() { return this.keys.has('Space') || this.touches.size > 0; }
  consumeJump() { const j = this.jumpQueued; this.jumpQueued = false; return j; }
  /** @returns {boolean} Angriff gewünscht (Taste F / Angriffsbutton)? (wirkt nur, wenn ein Zauber eine Waffe gewährt) */
  consumeAttack() { const a = this.attackQueued; this.attackQueued = false; return a; }
  /** @returns {boolean} wurde seit dem letzten Aufruf ein Zauber gewünscht (R, Schütteln, Button)? */
  consumeSpell() { const s = this.spellQueued | this.sensors.consumeShake(); this.spellQueued = false; return !!s; }
}
