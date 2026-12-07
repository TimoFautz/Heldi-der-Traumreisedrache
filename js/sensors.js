/**
 * sensors.js – Zweck: Device Orientation API (Gyroskop). Liefert tilt in [-1..1].
 * `active` wird erst true, wenn echte Messwerte ankommen (sonst greift der Button-Fallback).
 */
export class Sensors {
  constructor() { this.tilt = 0; this.active = false; this.supported = 'DeviceOrientationEvent' in window; this.listening = false; }

  /** Fragt (iOS) die Erlaubnis an – muss direkt in einer Nutzeraktion aufgerufen werden. @returns {Promise<boolean>} */
  async enable() {
    if (!this.supported) return false;
    try {
      const D = window.DeviceOrientationEvent;
      if (typeof D.requestPermission === 'function' && (await D.requestPermission()) !== 'granted') return false;
    } catch { return false; }
    if (!this.listening) { this.listening = true; window.addEventListener('deviceorientation', e => this.onData(e)); }
    return true;
  }
  /** Querformat: Achsen tauschen (gamma -> beta). Totzone ±5°, volle Wirkung bei ±30°. */
  onData(e) {
    const angle = (screen.orientation && screen.orientation.angle) || 0;
    const v = angle === 90 ? e.beta : angle === 270 ? -e.beta : e.gamma;
    if (v == null) return;
    this.active = true;
    this.tilt = Math.abs(v) < 5 ? 0 : Math.max(-1, Math.min(1, v / 30));
  }
  /** Wartet kurz auf erste Messwerte. @returns {Promise<boolean>} */
  waitForData(ms) {
    return new Promise(res => { const t = Date.now(); const i = setInterval(() => {
      if (this.active || Date.now() - t > ms) { clearInterval(i); res(this.active); } }, 50); });
  }
}
