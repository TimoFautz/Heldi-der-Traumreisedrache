/**
 * entities.js – Zweck: generische Spielobjekte OHNE Verhalten: Entity (Basis), Sammelobjekt/Missionsobjekt, NPC, Hindernis (blockiert),
 * Gefahr (Schaden). Gegner mit Verhalten liegen getrennt in js/enemies/. Grafik bestimmt der `key` (Asset-System).
 */
import { Assets } from './assets.js';
export class Entity {
  constructor(x, y, w, h, key) { Object.assign(this, { x, y, w, h, key }); }
  draw(ctx) { Assets.draw(ctx, this.key, this.x, this.y, this.w, this.h); }
  /** AABB-Kollision (Rechteck gegen Rechteck) */
  hits(o) { return this.x < o.x + o.w && this.x + this.w > o.x && this.y < o.y + o.h && this.y + this.h > o.y; }
}
export class Collectible extends Entity { constructor(x, y, key, size = 34) { super(x, y, size, size, key); } }
export class Npc extends Entity { constructor(x, groundY, key) { super(x, groundY - 64, 50, 64, key); } }
/** Hindernis (Wand, Kiste, Fels): blockiert Bewegung wie eine Plattform, verursacht KEINEN Schaden. */
export class Obstacle extends Entity { constructor(x, w, h, y, key = 'obstacle') { super(x, y, w, h, key); } }
/** Gefahr ohne eigenes Verhalten (Falle): Berührung = Schaden. */
export class Hazard extends Entity { constructor(x, y, w, h, damage = 1) { super(x, y, w, h, 'trap'); this.damage = damage; } }
