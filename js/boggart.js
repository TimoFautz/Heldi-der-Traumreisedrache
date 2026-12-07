/**
 * boggart.js – Zweck: Boggarts (lustige Kobolde) und Sammelobjekte.
 * Entity ist die gemeinsame Basisklasse (Vererbung).
 */
export class Entity {
  constructor(x, y, w, h, emoji) { Object.assign(this, { x, y, w, h, emoji }); }
  update(dt, speed) { this.x -= speed * dt; }
  draw(ctx) { ctx.font = `${this.h}px serif`; ctx.textBaseline = 'top'; ctx.fillText(this.emoji, this.x, this.y); }
  /** AABB-Kollision (Rechteck gegen Rechteck) */
  hits(o) { return this.x < o.x + o.w && this.x + this.w > o.x && this.y < o.y + o.h && this.y + this.h > o.y; }
}
export class Boggart extends Entity {
  constructor(x, groundY) { super(x, groundY - 36, 34, 36, ['👺', '💨', '🟢'][Math.floor(Math.random() * 3)]); }
}
export class Collectible extends Entity {
  /** @param {'star'|'shard'} type */
  constructor(x, y, type) { super(x, y, 28, 28, type === 'star' ? '⭐' : '💎'); this.type = type; }
}
