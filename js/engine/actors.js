// People and animals. Each actor is a Phaser sprite plus a small controller with update(dt).
import { CONFIG } from '../config.js';

export const DIRS = { down: 0, left: 1, right: 2, up: 3 };
export const faceFrame = (id, d) => `${id}_${DIRS[d] * 3}`;
export const dirFromVec = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');

/** Walk animations for a character sheet (rows: down, left, right, up; frames: stand, step, step). */
export function ensureWalkAnims(scene, id) {
  if (scene.anims.exists(id + '_walk_down')) return;
  for (const d of Object.keys(DIRS)) {
    const r = DIRS[d] * 3;
    scene.anims.create({ key: `${id}_walk_${d}`, frames: [1, 0, 2, 0].map(f => ({ key: 'a', frame: `${id}_${r + f}` })), frameRate: 8, repeat: -1 });
  }
}

// ------------------------------------------------------------------ villagers
export class Villager {
  constructor(scene, def, data, collision) {
    this.id = def.id;
    this.data = data;                           // entry from data/villagers.json
    this.col = collision;
    ensureWalkAnims(scene, def.id);
    this.s = scene.add.sprite(def.x, def.y, 'a', faceFrame(def.id, def.face)).setOrigin(0.5, 1).setDepth(def.y);
    this.s.setInteractive({ useHandCursor: true });
    this.home = { x: def.x, y: def.y };
    this.face = this.baseFace = def.face;
    this.wander = (def.wander || 0) * 16;
    this.speed = (data?.tags || []).includes('kid') ? CONFIG.npc.kidSpeed : CONFIG.npc.walkSpeed;
    this.target = null; this.waitT = 1 + Math.random() * 3; this.stuck = 0;
    this.talking = false;
    collision.bodies.add(this.s);
  }
  get x() { return this.s.x; }
  get y() { return this.s.y; }

  look(d) { if (this.s.frame.name !== faceFrame(this.id, d)) { this.s.anims.stop(); this.s.setFrame(faceFrame(this.id, d)); } }
  faceTowards(x, y) { this.look(dirFromVec(x - this.s.x, y - this.s.y)); }

  update(dt, player) {
    if (this.talking) return;
    const near = player && Math.hypot(this.s.x - player.x, this.s.y - player.y) < CONFIG.npc.noticeRadius;
    if (near && !this.target) { this.faceTowards(player.x, player.y); return; }
    if (!this.wander) { if (!near && !this.s.anims.isPlaying) this.look(this.baseFace); return; }
    if (!this.target) {
      this.waitT -= dt;
      if (this.waitT <= 0) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * this.wander;
        this.target = { x: this.home.x + Math.cos(a) * r, y: this.home.y + Math.sin(a) * r * 0.7 };
        this.stuck = 0;
      }
      return;
    }
    const dx = this.target.x - this.s.x, dy = this.target.y - this.s.y, d = Math.hypot(dx, dy);
    if (d < 2 || this.stuck > 0.6 || near) {
      this.target = null; this.waitT = 1.5 + Math.random() * 4;
      this.s.anims.stop(); this.s.setFrame(faceFrame(this.id, this.face));
      return;
    }
    const sp = this.speed * dt;
    if (!this.col.move(this.s, dx / d * sp, dy / d * sp)) this.stuck += dt;
    const dir = dirFromVec(dx, dy);
    if (this.face !== dir || !this.s.anims.isPlaying) { this.face = dir; this.s.play(`${this.id}_walk_${dir}`, true); }
    this.s.setDepth(this.s.y);
  }
}

// ------------------------------------------------------------------ animals
// behaviors come from tools/art/props.py anim(..., behavior=...): walk | swim | fly | circle | none
export class Critter {
  constructor(scene, def, kind, env) {
    this.k = def.k; this.kind = kind; this.env = env;
    const key = def.k + '_a';
    if (!scene.anims.exists(key)) scene.anims.create({ key, frames: Array.from({ length: kind.frames }, (_, i) => ({ key: 'a', frame: `${def.k}_${i}` })), frameRate: kind.fps, repeat: -1 });
    this.anim = key;
    this.s = scene.add.sprite(def.x, def.y, 'a', `${def.k}_0`).setOrigin(0.5, 1).setDepth(def.y);
    this.home = { x: def.x, y: def.y };
    this.area = def.area; this.speed = def.speed;
    this.t = Math.random() * 10; this.waitT = Math.random() * 3; this.target = null;
    if (kind.behavior === 'fly' || kind.behavior === 'circle') { this.s.play(key); this.s.setDepth(5000); }
  }

  update(dt) {
    const b = this.kind.behavior, s = this.s;
    if (b === 'none') return;
    if (b === 'circle') {
      this.t += dt;
      const a = this.t * 0.6 + this.home.y;
      s.x = this.home.x + Math.cos(a) * this.area;
      s.y = this.home.y + Math.sin(a) * this.area * 0.45 - 30;
      s.flipX = Math.sin(a) > 0;
      return;
    }
    if (b === 'fly') {
      this.t += dt;
      s.x = this.home.x + Math.sin(this.t * 0.35 + this.home.x) * this.area + Math.sin(this.t * 2.1) * 6;
      s.y = this.home.y + Math.cos(this.t * 0.27 + this.home.y) * this.area * 0.6 + Math.sin(this.t * 3.3) * 4;
      return;
    }
    const ok = (x, y) => b === 'swim' ? this.env.waterAt(x, y) : !this.env.blocked(x, y);
    if (!this.target) {
      this.waitT -= dt;
      if (this.waitT > 0) return;
      for (let k = 0; k < 6; k++) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * this.area;
        const tx = this.home.x + Math.cos(a) * r, ty = this.home.y + Math.sin(a) * r * 0.6;
        if (ok(tx, ty)) { this.target = { x: tx, y: ty }; break; }
      }
      this.waitT = 1 + Math.random() * 4;
      if (this.target) s.play(this.anim, true);
      return;
    }
    const dx = this.target.x - s.x, dy = this.target.y - s.y, d = Math.hypot(dx, dy);
    if (d < 1.5) { this.target = null; s.anims.stop(); s.setFrame(`${this.k}_0`); return; }
    const nx = s.x + dx / d * this.speed * dt, ny = s.y + dy / d * this.speed * dt;
    if (ok(nx, ny)) { s.x = nx; s.y = ny; } else { this.target = null; s.anims.stop(); }
    s.flipX = this.kind.face === 'L' ? dx > 0 : dx < 0;
    s.setDepth(s.y);
  }
}
