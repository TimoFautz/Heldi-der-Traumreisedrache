/**
 * sensors.js – Zweck: Device Orientation API (Gyroskop).
 * Liefert tilt in [-1..1] (links..rechts). Erkennt fehlende Unterstützung.
 */
export class Sensors {
  constructor() { this.tilt = 0; this.active = false; this.supported = 'DeviceOrientationEvent' in window; }

  /** Fragt (iOS) Erlaubnis an und startet das Lauschen. @returns {Promise<boolean>} */
  async enable() {
    if (!this.supported) return false;
    try {
      const D = window.DeviceOrientationEvent;
      if (typeof D.requestPermission === 'function' && (await D.requestPermission()) !== 'granted') return false;
    } catch { return false; }
    window.addEventListener('deviceorientation', e => {
      if (e.gamma == null) return;            // Gerät hat keinen Sensor -> Fallback
      this.active = true;
      // gamma: -90..90°; ±30° genügen für volle Ausschläge, Totzone ±5° gegen Zittern
      const g = Math.abs(e.gamma) < 5 ? 0 : e.gamma;
      this.tilt = Math.max(-1, Math.min(1, g / 30));
    });
    return true;
  }
}
