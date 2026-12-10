/**
 * assets.js – Zweck: ZENTRALES Asset-System. Alle Grafiken werden nur hier geladen/gezeichnet.
 * Eigene Grafik: PNG nach assets/images/<key>.png legen. Fehlt die Datei -> automatisch Platzhalter (Form + Text).
 * Abenteuer registrieren ihre Figuren/Hintergründe/Items über Assets.register() (siehe adventures/loader.js).
 */
const MANIFEST = {
  heldi:   { color: '#4cd964', shape: 'circle', label: 'Heldi' },
  jonah:   { color: '#5ac8fa', shape: 'circle', label: 'Jonah' },
  boggart: { color: '#c0392b', shape: 'circle', label: 'Boggart' },
  trap:    { color: '#ff7043', shape: 'rect', label: 'Falle' },
  checkpoint:{ color: '#26a69a', shape: 'rect', label: 'Kontrollpunkt' },
  deco:    { color: '#81c784', shape: 'rect', label: 'Deko' },
  obstacle:{ color: '#8d6e63', shape: 'rect', label: 'Hindernis' },
  goal:    { color: '#fdd835', shape: 'rect', label: 'Ziel' },
  room:    { color: '#35306b', shape: 'rect', label: '' },
  menubg:  { color: '#2a2070', shape: 'rect', label: '' },
  logo:    { color: '#fff', shape: 'rect', label: '' }
};
const FILES = { menubg: 'menu-bg.png' };    // Sonderfälle bei Dateinamen; sonst <key>.png

export class Assets {
  static images = {};
  /** Lädt ein Bild, falls vorhanden; fehlende Dateien sind kein Fehler (-> Platzhalter). */
  static load(key) {
    if (Assets.images[key]) return Promise.resolve();
    return new Promise(res => {
      const img = new Image();
      img.onload = () => { Assets.images[key] = img; res(); };
      img.onerror = () => res();
      img.src = 'assets/images/' + (FILES[key] || key + '.png');
    });
  }
  static preload() { return Promise.all(Object.keys(MANIFEST).map(k => Assets.load(k))); }
  /** Registriert (falls neu) einen Platzhalter und lädt ggf. das echte Bild. @returns {Promise<void>} */
  static register(key, def = {}) {
    if (!MANIFEST[key]) MANIFEST[key] = { color: '#ccc', shape: 'rect', label: key, ...def };
    return Assets.load(key);
  }
  /** Zeichnet Sprite `key` in x,y,w,h – oder den Platzhalter. */
  static draw(ctx, key, x, y, w, h) {
    const img = Assets.images[key];
    if (img) return ctx.drawImage(img, x, y, w, h);
    const m = MANIFEST[key] || { color: '#f0f', shape: 'rect', label: key };
    ctx.fillStyle = m.color; ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
    if (m.shape === 'circle') { ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else { ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); }
    ctx.fillStyle = '#000'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(m.label, x + w / 2, y + h / 2); ctx.textAlign = 'left';
  }
  /** Hintergrund: Bild `key` oder einfarbiger Platzhalter mit Beschriftung. */
  static drawBg(ctx, key, w, h, color, label) {
    const img = Assets.images[key];
    if (img) return ctx.drawImage(img, 0, 0, w, h);
    ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
    if (label) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = '24px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('Hintergrund: ' + label, 16, 40); }
  }
}
