/**
 * physics.js – Zweck: EIN gemeinsamer Bewegungskern für Heldi und Gegner (feste Schrittweite, Achsentrennung).
 * Feste Objekte (solids) blockieren wie Wände/Böden in Mario: kein Schaden, kein Rückstoß, man läuft nicht hindurch.
 * solid = { x, y, w, h, oneWay? } – oneWay: nur von oben betretbar (von unten/seitlich durchlässig).
 */
const overlap = (a, s) => a.x < s.x + s.w && a.x + a.w > s.x && a.y < s.y + s.h && a.y + a.h > s.y;

/**
 * Bewegt einen Körper {x,y,w,h,vy} um einen Schritt: erst horizontal (mit Wandkollision), dann vertikal (Schwerkraft, Landen, Kopfstoß).
 * Setzt body.onGround und body.blockedX. @param {number} vx Horizontalgeschwindigkeit (px/s)
 */
export function stepBody(b, dt, vx, solids, floorY, world, gravity, maxFall) {
  const dx = vx * dt; b.blockedX = false;
  const nx = Math.max(0, Math.min(world - b.w, b.x + dx));
  if (nx !== b.x + dx) b.blockedX = true;                          // Levelrand
  b.x = nx;
  for (const s of solids) {
    if (s.oneWay || !overlap(b, s)) continue;
    if (dx > 0) b.x = s.x - b.w; else if (dx < 0) b.x = s.x + s.w; else continue;
    b.blockedX = true;
  }
  const prevFeet = b.y + b.h;
  b.vy = Math.min(b.vy + gravity * dt, maxFall); b.y += b.vy * dt; b.onGround = false; b.ground = null;
  if (b.y + b.h >= floorY) { b.y = floorY - b.h; b.vy = 0; b.onGround = true; }
  for (const s of solids) {
    if (!overlap(b, s)) continue;
    if (b.vy >= 0) { if (!s.oneWay || prevFeet <= s.y + 0.01) { b.y = s.y - b.h; b.vy = 0; b.onGround = true; b.ground = s; } }   // landen (ground = Objekt, auf dem der Körper steht)
    else if (!s.oneWay) { b.y = s.y + s.h; b.vy = 0; }                                                              // Kopf anstoßen
  }
}
