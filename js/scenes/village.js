// The village scene: loads the baked world, spawns everything and runs the frame loop.
// It knows nothing about specific villagers, props or zones — all of that comes from data.
import { CONFIG } from '../config.js';
import { bus } from '../core/events.js';
import { createCollision } from '../engine/collision.js';
import { Villager, Critter, ensureWalkAnims, faceFrame, dirFromVec } from '../engine/actors.js';
import { makeRuntimeTextures, applyFx, water, fog, sky } from '../engine/effects.js';
import { createInput } from '../engine/input.js';

export function createVillageScene(D, ui, music) {
  const M = D.map;
  const api = {};   // filled in create(); handed to the UI / dev tools

  class Village extends Phaser.Scene {
    constructor() { super('village'); }

    preload() {
      this.load.atlas('a', 'assets/gen/atlas.png', 'assets/gen/atlas.json');
      for (const g of M.ground) this.load.image(g.key, 'assets/gen/' + g.file);
      this.load.image('watermask', 'assets/gen/watermask.png');
      this.load.on('progress', p => ui.loading(p));
    }

    create() {
      const scene = this;
      this.cam = this.cameras.main;
      this.started = false; this.attract = true; this.resting = false;
      this.zone = null; this.nearest = null; this.walkTarget = null; this.walkTalk = null; this.stuckT = 0; this.stepT = 0;
      for (const g of M.ground) this.add.image(0, g.y, g.key).setOrigin(0).setDepth(-100);
      makeRuntimeTextures(this);
      this.col = createCollision(M.grid);

      // props + their effects
      for (const o of M.objects) {
        const img = this.add.image(o.x, o.y, 'a', o.k).setOrigin(0.5, 1).setDepth(o.d ?? o.y);
        const fx = M.props[o.k]?.fx;
        if (fx) applyFx(this, img, fx);
      }
      // people
      this.villagers = M.npcs.map(n => new Villager(this, n, D.villagers[n.id], this.col));
      // player
      ensureWalkAnims(this, 'lovag');
      this.player = this.add.sprite(M.start.x, M.start.y, 'a', faceFrame('lovag', M.start.face)).setOrigin(0.5, 1).setDepth(M.start.y);
      this.player.face = M.start.face;
      this.col.bodies.add(this.player);
      // animals, water, fog, sky
      this.waterAt = water(this, 'watermask');
      const env = { waterAt: this.waterAt, blocked: (x, y) => this.col.pointBlocked(x, y, this.player) };
      this.critters = M.critters.map(c => new Critter(this, c, M.critterKinds[c.k], env));
      this.fogStep = fog(this, M, D.zones);
      this.sky = sky(this, D.zones);
      this.restPetals = this.add.particles(0, 0, 'petal', {
        x: { min: -140, max: 140 }, y: -90, lifespan: 7000, speedY: { min: 6, max: 14 }, speedX: { min: -6, max: 10 }, frequency: 120, emitting: false
      }).setDepth(9600);

      // camera
      this.cam.setBounds(0, 0, M.w, M.h);
      this.cam.roundPixels = true;
      this.fitZoom();
      this.scale.on('resize', () => this.fitZoom());
      this.cam.centerOn(M.start.x, M.start.y - 300);
      this.attractT = 0;

      // input
      this.input_ = createInput(this, { canAct: () => this.started && !this.resting && !ui.isBusy() && !ui.justClosed() });
      this.input_.onAction(fromTouch => {
        if (fromTouch && ui.layer() === 'dialogue') return ui.advance();
        if (this.started && !this.resting && !ui.isBusy()) this.interact();
      });
      this.input_.onTap((wp, over) => this.onTap(wp, over));

      // talking ends → villager may move again
      bus.on('talk:end', ({ id }) => { const v = this.villagers.find(v => v.id === id); if (v) { v.talking = false; v.waitT = 2; } });

      Object.assign(api, {
        scene: this,
        drawPortrait: (ctx, key) => this.drawPortrait(ctx, key),
        goTo: id => this.goTo(id),
        teleport: (x, y) => this.teleport(x, y),
        player: () => this.player,
        zoom: () => this.zoomLevel
      });
      ui.ready(() => this.begin());
      bus.emit('game:ready', api);
    }

    fitZoom() {
      const c = CONFIG.camera;
      this.zoomLevel = Phaser.Math.Clamp(c.zoomFor(this.scale.width, this.scale.height), c.zoomMin, c.zoomMax);
      this.cam.setZoom(this.zoomLevel);
    }

    begin() {
      this.started = true; this.attract = false;
      this.cam.pan(this.player.x, this.player.y - 8, 1600, 'Sine.easeInOut', false, (c, p) => {
        if (p === 1) this.cam.startFollow(this.player, true, CONFIG.camera.lerp, CONFIG.camera.lerp, 0, 8);
      });
      this.time.delayedCall(900, () => this.checkZone(true));
    }

    // ---------------------------------------------------------- interaction
    findNearest() {
      const p = this.player;
      let best = null, bd = 1e9;
      for (const v of this.villagers) {
        const d = Math.hypot(v.x - p.x, (v.y - p.y) * 1.3);
        if (d < CONFIG.npc.talkRadius && d < bd) { bd = d; best = { villager: v }; }
      }
      for (const s of M.spots) {
        const d = Math.hypot(s.x - p.x, s.y - p.y);
        if (d < s.r + 6 && d < bd) { bd = d; best = { spot: s }; }
      }
      return best;
    }

    interact(target = this.nearest) {
      if (!target) return;
      this.walkTarget = null; this.walkTalk = null;
      const p = this.player;
      if (target.villager) {
        const v = target.villager;
        v.talking = true; v.target = null;
        v.faceTowards(p.x, p.y);
        p.face = dirFromVec(v.x - p.x, v.y - p.y);
        p.anims.stop(); p.setFrame(faceFrame('lovag', p.face));
        ui.talk(v.id);
      } else if (target.spot) {
        const def = D.spots[target.spot.id];
        if (def?.rest) return this.rest(target.spot);
        if (def?.action === 'rattle') { this.cam.shake(160, 0.002); music.rattle(); }
        p.anims.stop(); p.setFrame(faceFrame('lovag', 'up'));
        ui.spot(target.spot.id);
      }
    }

    onTap(wp, over) {
      let hit = over.length ? this.villagers.find(v => v.s === over[0]) : null;
      if (!hit) hit = this.villagers.find(v => Math.abs(v.x - wp.x) < 10 && wp.y < v.y + 2 && wp.y > v.y - 28);
      if (hit) { this.walkTarget = { x: hit.x, y: hit.y + 14 }; this.walkTalk = { villager: hit }; }
      else {
        const sp = M.spots.find(s => Math.hypot(s.x - wp.x, s.y - wp.y) < s.r);
        this.walkTarget = { x: wp.x, y: wp.y }; this.walkTalk = sp ? { spot: sp } : null;
      }
      this.stuckT = 0;
      const m = this.add.image(wp.x, wp.y, 'a', 'glow').setScale(0.25).setAlpha(0.8).setBlendMode(Phaser.BlendModes.ADD).setDepth(wp.y);
      this.tweens.add({ targets: m, scale: 0.05, alpha: 0, duration: 500, onComplete: () => m.destroy() });
    }

    rest(spot) {
      this.resting = true;
      const p = this.player;
      p.setVisible(false);
      const lie = this.add.image(spot.x - 2, spot.y + 2, 'a', 'lovag_lie').setOrigin(0.5, 1).setDepth(spot.y + 1);
      this.cam.stopFollow();
      this.cam.pan(spot.x, spot.y - 20, 1400, 'Sine.easeInOut');
      this.cam.zoomTo(this.zoomLevel + 1, 2200, 'Sine.easeInOut');
      this.restPetals.setPosition(spot.x, spot.y); this.restPetals.emitting = true;
      music.setResting(true);
      ui.prompt(null);
      ui.rest(() => {
        this.resting = false;
        lie.destroy(); p.setVisible(true);
        p.face = 'down'; p.setFrame(faceFrame('lovag', 'down'));
        this.restPetals.emitting = false;
        this.cam.zoomTo(this.zoomLevel, 900, 'Sine.easeInOut');
        this.cam.startFollow(p, true, CONFIG.camera.lerp, CONFIG.camera.lerp, 0, 8);
        music.setResting(false);
      });
    }

    checkZone(force) {
      const z = D.zoneAt(this.player.y);
      if (z === this.zone && !force) return;
      this.zone = z;
      this.sky.setZone(z);
      bus.emit('zone:enter', { zone: z });
    }

    // ---------------------------------------------------------- frame loop
    update(time, delta) {
      const dt = Math.min(delta, 50) / 1000;
      const view = this.cam.worldView;
      if (this.attract) {
        this.attractT += dt;
        this.cam.centerOn(M.w / 2 - 40 + Math.sin(this.attractT * 0.13) * 140, M.start.y - 340 - Math.sin(this.attractT * 0.08) * 260);
      }
      this.sky.follow(view);
      this.fogStep(dt);
      for (const c of this.critters) c.update(dt);
      for (const v of this.villagers) v.update(dt, this.started ? this.player : null);
      if (!this.started || this.resting) return;
      this.updatePlayer(dt);
      this.nearest = ui.isBusy() ? null : this.findNearest();
      if (this.nearest) {
        const n = this.nearest;
        const tx = n.villager ? n.villager.x : n.spot.x, ty = n.villager ? n.villager.y - 30 : n.spot.y - 22;
        const label = n.villager ? D.villagers[n.villager.id]?.name : D.spots[n.spot.id]?.title;
        ui.prompt(label, (tx - view.x) * this.zoomLevel, (ty - view.y) * this.zoomLevel);
      } else ui.prompt(null);
    }

    updatePlayer(dt) {
      const p = this.player;
      if (ui.isBusy()) { if (p.anims.isPlaying) { p.anims.stop(); p.setFrame(faceFrame('lovag', p.face)); } return; }
      let { x: ix, y: iy, run } = this.input_.read();
      if (ix || iy) { this.walkTarget = null; this.walkTalk = null; }
      if (this.walkTarget) {
        const dx = this.walkTarget.x - p.x, dy = this.walkTarget.y - p.y, d = Math.hypot(dx, dy);
        const arrive = this.walkTalk ? (this.walkTalk.villager ? 18 : 10) : 2;
        if (d < arrive) {
          const t = this.walkTalk; this.walkTarget = null; this.walkTalk = null;
          if (t) this.interact(t);
        } else { ix = dx / d; iy = dy / d; }
      }
      const len = Math.hypot(ix, iy);
      if (len > 0.1) {
        const sp = (run ? CONFIG.player.runSpeed : CONFIG.player.walkSpeed) * dt * Math.min(1, len);
        const moved = this.col.move(p, ix / Math.max(1, len) * sp, iy / Math.max(1, len) * sp);
        const d = dirFromVec(ix, iy);
        if (p.face !== d || !p.anims.isPlaying) { p.face = d; p.play(`lovag_walk_${d}`, true); }
        p.anims.timeScale = run ? 1.6 : 1;
        if (!moved && this.walkTarget) { this.stuckT += dt; if (this.stuckT > 0.5) { this.walkTarget = null; this.walkTalk = null; this.stuckT = 0; } }
        else this.stuckT = 0;
        this.stepT += dt * (run ? 1.6 : 1);
        if (moved && this.stepT > CONFIG.player.stepInterval) { this.stepT = 0; music.step(); }
        p.setDepth(p.y);
        this.checkZone();
      } else if (p.anims.isPlaying) { p.anims.stop(); p.setFrame(faceFrame('lovag', p.face)); }
    }

    // ---------------------------------------------------------- helpers for UI & dev tools
    drawPortrait(ctx, key) {
      const tex = this.textures.get('a');
      const name = tex.has('p_' + key) ? 'p_' + key : key;
      if (!name || !tex.has(name)) return;
      const fr = tex.get(name);
      ctx.imageSmoothingEnabled = false;
      const sc = name.startsWith('p_') ? 1 : Math.min(44 / fr.cutWidth, 44 / fr.cutHeight);
      const w = fr.cutWidth * sc, h = fr.cutHeight * sc;
      ctx.drawImage(tex.getSourceImage(), fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, Math.round((48 - w) / 2), Math.round((48 - h) / 2), w, h);
    }

    teleport(x, y) {
      const p = this.player;
      p.x = x; p.y = y; p.setDepth(y);
      this.cam.centerOn(x, y);
      this.checkZone();
    }

    goTo(id) {
      const v = this.villagers.find(v => v.id === id);
      if (!v) return false;
      for (const [dx, dy] of [[0, 16], [16, 4], [-16, 4], [0, -10]]) {
        if (!this.col.blockedAt(v.x + dx, v.y + dy, this.player)) { this.teleport(v.x + dx, v.y + dy); break; }
      }
      this.player.face = dirFromVec(v.x - this.player.x, v.y - this.player.y);
      this.player.setFrame(faceFrame('lovag', this.player.face));
      return true;
    }
  }

  return { Scene: Village, api };
}
