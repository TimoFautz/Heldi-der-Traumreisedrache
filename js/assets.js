/**
 * assets.js – Zweck: ZENTRALES Asset-System. Alle Grafiken werden nur hier geladen/gezeichnet.
 * Eigene Grafik einsetzen: PNG nach assets/images/<file> legen (Namen siehe MANIFEST).
 * Fehlt die Datei, zeichnet Assets.draw() automatisch einen Platzhalter (Form + Text).
 */
const MANIFEST = {
  heldi:    { file: 'heldi.png',    color: '#4cd964', shape: 'circle', label: 'Heldi' },
  jonah:    { file: 'jonah.png',    color: '#5ac8fa', shape: 'circle', label: 'Jonah' },
  boggart:  { file: 'boggart.png',  color: '#c0392b', shape: 'circle', label: 'Boggart' },
  cheese:   { file: 'cheese.png',   color: '#ffd93b', shape: 'rect',   label: 'Käse' },
  merchant: { file: 'merchant.png', color: '#c78a4b', shape: 'rect',   label: 'Händler' }
};
MANIFEST.room = { file: 'room.png', color: '#35306b', shape: 'rect', label: '' };
MANIFEST.menubg = { file: 'menu-bg.png', color: '#2a2070', shape: 'rect', label: '' };
MANIFEST.logo = { file: 'logo.png', color: '#fff', shape: 'rect', label: '' };
for (let i = 1; i <= 5; i++) MANIFEST['bg' + i] = { file: `bg-${i}.png`, color: '#888', shape: 'rect', label: '' };

export class Assets {
  static images = {};
  /** Lädt alle vorhandenen Bilder; fehlende werden ohne Fehler übersprungen. @returns {Promise<void>} */
  static preload() {
    return Promise.all(Object.entries(MANIFEST).map(([key, m]) => new Promise(res => {
      const img = new Image();
      img.onload = () => { Assets.images[key] = img; res(); };
      img.onerror = () => res();                       // Datei fehlt -> Platzhalter
      img.src = 'assets/images/' + m.file;
    })));
  }
  /** Zeichnet Sprite `key` in das Rechteck x,y,w,h – oder den Platzhalter. */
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
  static drawBackground(ctx, level, w, h) { Assets.drawBg(ctx, 'bg' + level.id, w, h, level.sky, level.place); }
}
