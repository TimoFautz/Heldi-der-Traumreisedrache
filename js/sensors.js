/**
 * sensors.js – Zweck: Device Orientation API (Gyroskop). `tilt` in [-1..1], `active` erst bei echten Messwerten
 * (sonst greift der Button-Fallback).
 */
import { PLAYER_CONFIG as C } from './config.js';
export class Sensors {
  constructor() { this.tilt = 0; this.active = false; this.supported = 'DeviceOrientationEvent' in window; this.listening = false; }
  /** Erlaubnis (iOS) – muss direkt in einer Nutzeraktion laufen. @returns {Promise<boolean>} */
  async enable() {
    if (!this.supported) return false;
    try {
      const D = window.DeviceOrientationEvent;
      if (typeof D.requestPermission === 'function' && (await D.requestPermission()) !== 'granted') return false;
    } catch { return false; }
    if (!this.listening) { this.listening = true; window.addEventListener('deviceorientation', e => this.onData(e)); }
    return true;
  }
  /** Querformat: Achse wechselt (gamma -> beta). Totzone/Vollausschlag aus PLAYER_CONFIG. */
  onData(e) {
    const angle = (screen.orientation && screen.orientation.angle) || 0;
    const v = angle === 90 ? e.beta : angle === 270 ? -e.beta : e.gamma;
    if (v == null) return;
    this.active = true;
    const a = Math.abs(v);
    this.tilt = a < C.tiltDeadzoneDeg ? 0 : Math.sign(v) * Math.min(1, a / C.tiltFullDeg);
  }
  waitForData(ms) {
    return new Promise(res => { const t = Date.now(); const i = setInterval(() => {
      if (this.active || Date.now() - t > ms) { clearInterval(i); res(this.active); } }, 50); });
  }
}
