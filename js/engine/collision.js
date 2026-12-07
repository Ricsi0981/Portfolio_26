// Walkability: an 8px grid baked by tools/build.py, plus moving bodies (villagers, the player).
import { CONFIG } from '../config.js';

export function createCollision(grid) {
  const CELL = grid.cell;
  const bodies = new Set();   // anything with {x, y} that blocks others

  const blockedCell = (cx, cy) => {
    if (cx < 0 || cy < 0 || cx >= grid.w || cy >= grid.h) return true;
    return grid.rows[cy].charCodeAt(cx) === 49; // '1'
  };

  /** Is the feet rectangle at (x, y) blocked? `self` is ignored when checking bodies. */
  function blockedAt(x, y, self) {
    const { w, h } = CONFIG.player.hitbox;
    const x0 = Math.floor((x - w / 2) / CELL), x1 = Math.floor((x + w / 2 - 1) / CELL);
    const y0 = Math.floor((y - h) / CELL), y1 = Math.floor((y - 1) / CELL);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) if (blockedCell(cx, cy)) return true;
    for (const b of bodies) {
      if (b === self) continue;
      if (Math.abs(b.x - x) < 9 && Math.abs(b.y - y) < 5) return true;
    }
    return false;
  }

  /** Move with sliding: each axis separately. Returns true if it moved at all. */
  function move(obj, dx, dy) {
    let moved = false;
    if (dx && !blockedAt(obj.x + dx, obj.y, obj)) { obj.x += dx; moved = true; }
    if (dy && !blockedAt(obj.x, obj.y + dy, obj)) { obj.y += dy; moved = true; }
    return moved;
  }

  /** Small things (critters) only care about the grid and the player. */
  function pointBlocked(x, y, player) {
    if (blockedCell(Math.floor(x / CELL), Math.floor((y - 2) / CELL))) return true;
    return !!player && Math.abs(player.x - x) < 8 && Math.abs(player.y - y) < 5;
  }

  return { blockedCell, blockedAt, move, pointBlocked, bodies, cell: CELL, grid };
}
