/**
 * player.js – Zweck: Heldi, der Drache (Physik + Zeichnen).
 */
export class Player {
  constructor(groundY) {
    this.w = 44; this.h = 36; this.x = 150; this.y = groundY - this.h;
    this.vy = 0; this.groundY = groundY; this.onGround = true;
  }
  /** Springt nur vom Boden aus. */
  jump() { if (this.onGround) { this.vy = -620; this.onGround = false; } }
  /**
   * @param {number} dt Sekunden seit letztem Frame
   * @param {number} dir -1..1 Seitwärtsbewegung
   */
  update(dt, dir) {
    this.x = Math.max(40, Math.min(500, this.x + dir * 260 * dt));
    this.vy += 1600 * dt;                       // Schwerkraft
    this.y += this.vy * dt;
    if (this.y >= this.groundY - this.h) { this.y = this.groundY - this.h; this.vy = 0; this.onGround = true; }
  }
  draw(ctx) {
    ctx.font = '40px serif'; ctx.textBaseline = 'top'; ctx.fillText('🐉', this.x, this.y - 4);
  }
}
