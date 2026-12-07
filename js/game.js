/* ============================================================
   HAZATÉRÉS — the walkable village (Phaser 3)
   ============================================================ */
(function () {
  const W = window.WORLD;
  const GRID = W.grid;
  const CELL = GRID.cell;
  const DIRROW = { down: 0, left: 1, right: 2, up: 3 };
  const FACE_DEFAULT = { fox: 'L', pelican: 'L', gator: 'L', leopard: 'L', camel: 'L', cat: 'L', dog_a: 'L', dog_b: 'L', dog_c: 'L',
    chicken: 'R', duck: 'R', pigeon: 'R', horse_red: 'R', horse_orange: 'R', horse_white: 'R', horse_black: 'R' };
  // chimney offsets (relative to the prop's bottom-centre anchor)
  const CHIMNEYS = { inn: [35, -57], house_a: [17, -49], house_e: [-12, -49], cottage: [-19, -47], smithy: [19, -49], house_b: [-17, -45] };
  const ZONE_OF = y => y < W.zones.fields[0] ? 'north' : (y < W.zones.old[0] ? 'fields' : 'old');

  let scene, player, cam, keys, npcs = [], critters = [], spots = W.spots, zone = null;
  let walkTarget = null, walkTalk = null, stuckT = 0, started = false, attract = true;
  let nearest = null, resting = false, restSprite = null, stepT = 0;
  let joy = null;   // {sx, sy, dx, dy, id}
  let zoom = 3;
  let leafEmitter = null;

  const blockedCell = (cx, cy) => {
    if (cx < 0 || cy < 0 || cx >= GRID.w || cy >= GRID.h) return true;
    return GRID.rows[cy].charCodeAt(cx) === 49;
  };
  function blockedAt(x, y, who) {
    // feet hitbox: 10 x 5 px
    const x0 = Math.floor((x - 5) / CELL), x1 = Math.floor((x + 4) / CELL);
    const y0 = Math.floor((y - 5) / CELL), y1 = Math.floor((y - 1) / CELL);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) if (blockedCell(cx, cy)) return true;
    // other people
    for (const n of npcs) {
      if (n === who) continue;
      if (Math.abs(n.s.x - x) < 9 && Math.abs(n.s.y - y) < 5) return true;
    }
    if (who && who !== player && player && Math.abs(player.x - x) < 9 && Math.abs(player.y - y) < 5) return true;
    return false;
  }

  function moveEntity(spr, dx, dy, who) {
    let moved = false;
    if (dx && !blockedAt(spr.x + dx, spr.y, who)) { spr.x += dx; moved = true; }
    if (dy && !blockedAt(spr.x, spr.y + dy, who)) { spr.y += dy; moved = true; }
    return moved;
  }

  function animKeys(id) {
    if (scene.anims.exists(id + '_walk_down')) return;
    ['down', 'left', 'right', 'up'].forEach(d => {
      const r = DIRROW[d] * 3;
      scene.anims.create({ key: `${id}_walk_${d}`, frames: [1, 0, 2, 0].map(f => ({ key: 'a', frame: `${id}_${r + f}` })), frameRate: 8, repeat: -1 });
    });
  }
  function faceFrame(id, d) { return `${id}_${DIRROW[d] * 3}`; }
  function dirFromVec(dx, dy) { return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }

  // =========================================================== scene
  class Village extends Phaser.Scene {
    constructor() { super('village'); }

    preload() {
      this.load.atlas('a', 'assets/atlas.png', 'assets/atlas.json');
      this.load.image('ground', 'assets/ground.png');
      this.load.image('watermask', 'assets/watermask.png');
      const lbl = document.getElementById('t-loading');
      this.load.on('progress', p => { if (lbl) lbl.textContent = `A falu ébredezik… ${Math.round(p * 100)}%`; });
    }

    create() {
      scene = this;
      cam = this.cameras.main;
      this.add.image(0, 0, 'ground').setOrigin(0).setDepth(-100);
      this.makeTextures();
      this.placeObjects();
      this.placeNpcs();
      this.placeCritters();
      this.makeWater();
      this.makeFog();
      this.makeParticles();
      // player
      animKeys('lovag');
      player = this.add.sprite(W.start.x, W.start.y, 'a', faceFrame('lovag', 'up')).setOrigin(0.5, 1);
      player.face = 'up';
      player.setDepth(player.y);
      // camera
      cam.setBounds(0, 0, W.w, W.h);
      cam.roundPixels = true;
      this.fitZoom();
      this.scale.on('resize', () => this.fitZoom());
      cam.centerOn(W.start.x, W.start.y - 300);
      // input
      keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT,E,SPACE,ENTER');
      this.input.keyboard.on('keydown', ev => {
        if (!started || UI.isBusy() || UI.justClosed()) return;
        if (['e', 'E', ' ', 'Enter'].includes(ev.key)) this.interact();
      });
      this.setupPointer();
      // attract mode: slow camera drift over the village behind the title screen
      this.attractT = 0;
      UI.ready();
      UI.title(() => this.begin());
    }

    fitZoom() {
      const w = this.scale.width, h = this.scale.height;
      zoom = Phaser.Math.Clamp(Math.round(Math.min(w / 400, h / 250)), 2, 5);
      cam.setZoom(zoom);
    }

    begin() {
      started = true;
      attract = false;
      cam.pan(player.x, player.y - 8, 1600, 'Sine.easeInOut', false, (c, p) => {
        if (p === 1) cam.startFollow(player, true, 0.12, 0.12, 0, 8);
      });
      if ('ontouchstart' in window || navigator.maxTouchPoints > 0) document.getElementById('touch').hidden = false;
      this.time.delayedCall(900, () => this.checkZone(true));
    }

    // ------------------------------------------------- runtime textures
    makeTextures() {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xffffff, 1).fillRect(0, 0, 2, 1).generateTexture('spark', 2, 1); g.clear();
      g.fillStyle(0xe8843a, 1).fillRect(0, 0, 2, 2).fillStyle(0xd0482e, 1).fillRect(1, 1, 1, 1).generateTexture('leaf', 2, 2); g.clear();
      g.fillStyle(0xffb0c8, 1).fillRect(0, 0, 2, 2).fillStyle(0xffe0ec, 1).fillRect(0, 0, 1, 1).generateTexture('petal', 2, 2); g.clear();
      g.fillStyle(0xe8f0f4, 1).fillRect(0, 0, 1, 1).generateTexture('mote', 1, 1); g.clear();
      g.fillStyle(0x9ad8ff, 1).fillRect(0, 0, 1, 2).generateTexture('drop', 1, 2); g.clear();
      g.fillStyle(0x000000, 0.25).fillEllipse(6, 2, 12, 4).generateTexture('shadow', 12, 4); g.clear();
      g.destroy();
    }

    placeObjects() {
      this.objSprites = [];
      W.objects.forEach(o => {
        if (o.k === 'windmill_blades') {
          if (!this.anims.exists('blades')) this.anims.create({ key: 'blades', frames: [0, 1, 2, 3].map(i => ({ key: 'a', frame: `windmill_blades_${i}` })), frameRate: 5, repeat: -1 });
          this.add.sprite(o.x, o.y, 'a', 'windmill_blades_0').setOrigin(0.5).setDepth(o.d).play('blades');
          return;
        }
        const s = this.add.image(o.x, o.y, 'a', o.k).setOrigin(0.5, 1).setDepth(o.d !== undefined ? o.d : o.y);
        if (o.k === 'ghost') {
          s.setAlpha(0.55);
          this.tweens.add({ targets: s, y: o.y - 3, alpha: 0.3, duration: 2200 + Math.random() * 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
        if (o.k === 'tower_far') s.setAlpha(0.85);
        if (o.k === 'lamp') this.glow(o.x, o.y - 26, 'glow', 0.45, 0.35);
        if (o.k === 'smithy') { const gl = this.glow(o.x + 21, o.y - 8, 'glow_fire', 0.6, 0.5); gl.setScale(0.8); }
        if (o.k === 'crystal') { const gl = this.glow(o.x, o.y - 14, 'glow_green', 0.7, 0.35); this.tweens.add({ targets: gl, scale: 1.25, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); }
        if (o.k === 'tower') { this.glow(o.x - 13, o.y - 30, 'glow_green', 0.25, 0.15).setScale(0.5); this.smoke(o.x - 14, o.y - 10, 0x9aff9a); }
        if (o.k === 'tent') this.glow(o.x, o.y - 6, 'glow', 0.35, 0.25).setTint(0x9ad8ff).setScale(0.5);
        if (CHIMNEYS[o.k]) this.smoke(o.x + CHIMNEYS[o.k][0], o.y + CHIMNEYS[o.k][1]);
        if (o.k === 'fountain') this.fountain(o.x, o.y - 38);
        if (o.k === 'tower_far') this.glow(o.x, o.y - 85, 'glow', 0.5, 0.3).setScale(0.45);
      });
    }

    glow(x, y, key, a, flick) {
      const g = this.add.image(x, y, 'a', key).setBlendMode(Phaser.BlendModes.ADD).setAlpha(a).setDepth(y + 400);
      if (flick) this.tweens.add({ targets: g, alpha: a * (1 - flick), duration: 180 + Math.random() * 220, yoyo: true, repeat: -1, repeatDelay: Math.random() * 600 });
      return g;
    }

    smoke(x, y, tint) {
      const p = this.add.particles(x, y, 'a', {
        frame: 'smoke', lifespan: 3200, speedY: { min: -9, max: -5 }, speedX: { min: -1, max: 4 },
        scale: { start: 0.35, end: 1.1 }, alpha: { start: 0.45, end: 0 }, frequency: 650, tint: tint || 0xffffff
      });
      p.setDepth(y + 2000);
    }

    fountain(x, y) {
      const p = this.add.particles(x, y, 'drop', {
        lifespan: 700, speedY: { min: -30, max: -18 }, speedX: { min: -14, max: 14 }, gravityY: 70,
        alpha: { start: 0.9, end: 0.2 }, frequency: 45, quantity: 1
      });
      p.setDepth(y + 60);
    }

    placeNpcs() {
      W.npcs.forEach(n => {
        animKeys(n.id);
        const s = this.add.sprite(n.x, n.y, 'a', faceFrame(n.id, n.face)).setOrigin(0.5, 1).setDepth(n.y);
        s.setInteractive({ useHandCursor: true, pixelPerfect: false });
        // wander radius is stored in tiles
        npcs.push({ id: n.id, s, home: { x: n.x, y: n.y }, face: n.face, baseFace: n.face, wander: (n.wander || 0) * 16, target: null, waitT: 1 + Math.random() * 3, zone: n.zone, talking: false });
      });
    }

    placeCritters() {
      W.critters.forEach(c => {
        const key = c.k;
        if (!this.anims.exists(key + '_a')) this.anims.create({ key: key + '_a', frames: [0, 1].map(i => ({ key: 'a', frame: `${key}_${i}` })), frameRate: key.startsWith('butterfly') ? 10 : (key === 'pigeon' ? 8 : 4), repeat: -1 });
        const s = this.add.sprite(c.x, c.y, 'a', `${key}_0`).setOrigin(0.5, 1).setDepth(c.y);
        const flying = key.startsWith('butterfly') || key === 'pigeon';
        const cr = { k: key, s, home: { x: c.x, y: c.y }, area: c.area, speed: c.speed, target: null, waitT: Math.random() * 3, flying, t: Math.random() * 10, water: key === 'duck' };
        if (flying) { s.play(key + '_a'); s.setDepth(5000); }
        critters.push(cr);
      });
    }

    makeWater() {
      // twinkles placed only on deep water (mask baked by tools/world.py)
      const img = this.textures.get('watermask').getSourceImage();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      this.waterAt = (x, y) => {
        const ix = Math.floor(x / 8), iy = Math.floor(y / 8);
        if (ix < 0 || iy < 0 || ix >= c.width || iy >= c.height) return false;
        return data[(iy * c.width + ix) * 4] > 128;
      };
      const pts = [];
      for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) if (data[(y * c.width + x) * 4] > 128 && Math.random() < 0.03) pts.push([x * 8 + Math.random() * 8, y * 8 + Math.random() * 8]);
      pts.slice(0, 260).forEach(([x, y]) => {
        const s = this.add.image(x, y, 'spark').setDepth(-50).setAlpha(0);
        this.tweens.add({ targets: s, alpha: 0.9, duration: 500 + Math.random() * 600, yoyo: true, repeat: -1, delay: Math.random() * 4000, repeatDelay: 1500 + Math.random() * 3000 });
      });
    }

    makeFog() {
      this.fogs = [];
      const top = W.zones.fields[0];
      for (let i = 0; i < 26; i++) {
        const x = Math.random() * W.w, y = Math.random() * (top + 60) - 20;
        const s = this.add.image(x, y, 'a', 'fog' + (i % 3)).setDepth(9000 + i).setAlpha(0.35 + Math.random() * 0.3).setScale(1 + Math.random() * 1.2);
        s.vx = 3 + Math.random() * 5;
        this.fogs.push(s);
      }
    }

    makeParticles() {
      this.skyRect = new Phaser.Geom.Rectangle(0, 0, 400, 2);
      this.skyEmitters = {};
      [['old', 'leaf', 300], ['fields', 'petal', 380], ['north', 'mote', 140]].forEach(([z, tex, f]) => {
        this.skyEmitters[z] = this.add.particles(0, 0, tex, {
          emitZone: { type: 'random', source: this.skyRect }, lifespan: 9000, speedY: { min: 8, max: 16 }, speedX: { min: -8, max: 6 },
          frequency: f, alpha: { start: 1, end: 0.5 }, emitting: false
        }).setDepth(9500);
      });
      leafEmitter = this.skyEmitters.old;
      this.restPetals = this.add.particles(0, 0, 'petal', {
        x: { min: -140, max: 140 }, y: -90, lifespan: 7000, speedY: { min: 6, max: 14 }, speedX: { min: -6, max: 10 },
        frequency: 120, emitting: false
      }).setDepth(9600);
    }

    // ------------------------------------------------- pointer: tap to walk / drag joystick
    setupPointer() {
      const stick = document.getElementById('stick'), knob = document.getElementById('knob');
      this.input.on('pointerdown', (p, over) => {
        if (!started || UI.isBusy() || resting || UI.justClosed()) return;
        joy = { sx: p.x, sy: p.y, dx: 0, dy: 0, t: this.time.now, active: false, over };
      });
      this.input.on('pointermove', p => {
        if (!joy || !p.isDown) return;
        const dx = p.x - joy.sx, dy = p.y - joy.sy;
        if (!joy.active && Math.hypot(dx, dy) > 14 && p.wasTouch) {
          joy.active = true; walkTarget = null; walkTalk = null;
          stick.style.left = joy.sx + 'px'; stick.style.top = joy.sy + 'px'; stick.classList.add('on');
        }
        if (joy.active) {
          const len = Math.min(44, Math.hypot(dx, dy));
          const a = Math.atan2(dy, dx);
          joy.dx = Math.cos(a) * len / 44; joy.dy = Math.sin(a) * len / 44;
          knob.style.transform = `translate(${Math.cos(a) * len}px, ${Math.sin(a) * len}px)`;
        }
      });
      this.input.on('pointerup', (p) => {
        if (!joy) return;
        const wasJoy = joy.active;
        stick.classList.remove('on'); knob.style.transform = '';
        const over = joy.over;
        joy = null;
        if (wasJoy || !started || UI.isBusy() || resting) return;
        const wp = cam.getWorldPoint(p.x, p.y);
        // tapped a villager?
        let hit = null;
        if (over && over.length) hit = npcs.find(n => n.s === over[0]);
        if (!hit) hit = npcs.find(n => Math.abs(n.s.x - wp.x) < 10 && wp.y < n.s.y + 2 && wp.y > n.s.y - 28);
        if (hit) { walkTarget = { x: hit.s.x, y: hit.s.y + 14 }; walkTalk = { npc: hit }; }
        else {
          const sp = spots.find(s => Math.hypot(s.x - wp.x, s.y - wp.y) < s.r);
          walkTarget = { x: wp.x, y: wp.y };
          walkTalk = sp ? { spot: sp } : null;
        }
        stuckT = 0;
        this.clickMarker(wp.x, wp.y);
      });
      document.getElementById('touch-act').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (UI.layer() === 'dialogue') UI.advance(); else if (!UI.isBusy()) this.interact(); });
    }

    clickMarker(x, y) {
      const m = this.add.image(x, y, 'a', 'glow').setScale(0.25).setAlpha(0.8).setBlendMode(Phaser.BlendModes.ADD).setDepth(y);
      this.tweens.add({ targets: m, scale: 0.05, alpha: 0, duration: 500, onComplete: () => m.destroy() });
    }

    // ------------------------------------------------- interaction
    findNearest() {
      let best = null, bd = 1e9;
      for (const n of npcs) {
        const d = Math.hypot(n.s.x - player.x, (n.s.y - player.y) * 1.3);
        if (d < 26 && d < bd) { bd = d; best = { npc: n }; }
      }
      for (const s of spots) {
        if (!window.SPOTS_TEXT[s.id]) continue;
        const d = Math.hypot(s.x - player.x, s.y - player.y);
        if (d < s.r + 6 && d < bd) { bd = d; best = { spot: s }; }
      }
      return best;
    }

    interact(target) {
      const t = target || nearest;
      if (!t) return;
      walkTarget = null; walkTalk = null;
      if (t.npc) {
        const n = t.npc;
        n.talking = true; n.target = null;
        const d = dirFromVec(player.x - n.s.x, player.y - n.s.y);
        n.s.anims.stop(); n.s.setFrame(faceFrame(n.id, d));
        player.face = dirFromVec(n.s.x - player.x, n.s.y - player.y);
        player.anims.stop(); player.setFrame(faceFrame('lovag', player.face));
        UI.talk(n.id);
      } else if (t.spot) {
        if (t.spot.id === 'piheno') return this.rest(t.spot);
        if (t.spot.id === 'kapu') cam.shake(160, 0.002);
        player.anims.stop(); player.setFrame(faceFrame('lovag', 'up'));
        UI.spot(t.spot.id);
      }
    }

    rest(spot) {
      resting = true;
      player.setVisible(false);
      restSprite = this.add.image(spot.x - 2, spot.y + 2, 'a', 'lovag_lie').setOrigin(0.5, 1).setDepth(spot.y + 1);
      cam.stopFollow();
      cam.pan(spot.x, spot.y - 20, 1400, 'Sine.easeInOut');
      cam.zoomTo(zoom + 1, 2200, 'Sine.easeInOut');
      this.restPetals.setPosition(spot.x, spot.y);
      this.restPetals.emitting = true;
      Music.setResting(true);
      UI.prompt(null);
      UI.rest(() => {
        resting = false;
        restSprite.destroy(); restSprite = null;
        player.setVisible(true);
        player.setFrame(faceFrame('lovag', 'down')); player.face = 'down';
        this.restPetals.emitting = false;
        cam.zoomTo(zoom, 900, 'Sine.easeInOut');
        cam.startFollow(player, true, 0.12, 0.12, 0, 8);
        Music.setResting(false);
      });
    }

    checkZone(force) {
      const z = ZONE_OF(player.y);
      if (z !== zone || force) {
        zone = z;
        UI.banner(z);
        Music.setZone(z);
        Object.values(this.skyEmitters).forEach(e => e.emitting = false);
        leafEmitter = this.skyEmitters[z];
      }
    }

    // ------------------------------------------------- update loop
    update(time, delta) {
      const dt = Math.min(delta, 50) / 1000;
      if (attract) {
        this.attractT += dt;
        const y = W.start.y - 340 - Math.sin(this.attractT * 0.08) * 260;
        cam.centerOn(W.w / 2 - 40 + Math.sin(this.attractT * 0.13) * 140, y);
      }
      // leaves follow the camera
      const v = cam.worldView;
      if (started && !leafEmitter.emitting) leafEmitter.emitting = true;
      this.skyRect.width = v.width + 80;
      Object.values(this.skyEmitters).forEach(e => e.setPosition(v.x - 40, v.y - 6));
      // fog drift
      for (const f of this.fogs) { f.x += f.vx * dt; if (f.x > W.w + 200) f.x = -200; }

      this.updateCritters(dt, time);
      this.updateNpcs(dt);
      if (!started || resting) return;
      this.updatePlayer(dt);
      // prompt
      nearest = UI.isBusy() ? null : this.findNearest();
      if (nearest) {
        const tx = nearest.npc ? nearest.npc.s.x : nearest.spot.x;
        const ty = nearest.npc ? nearest.npc.s.y - 30 : nearest.spot.y - 22;
        const sx = (tx - v.x) * zoom, sy = (ty - v.y) * zoom;
        const label = nearest.npc ? (window.VILLAGERS[nearest.npc.id] || {}).name : (window.SPOTS_TEXT[nearest.spot.id] || {}).title;
        UI.prompt(nearest.npc ? `${label}` : label, sx, sy);
      } else UI.prompt(null);
    }

    updatePlayer(dt) {
      if (UI.isBusy()) { if (player.anims.isPlaying) { player.anims.stop(); player.setFrame(faceFrame('lovag', player.face)); } return; }
      let ix = 0, iy = 0;
      if (keys.A.isDown || keys.LEFT.isDown) ix -= 1;
      if (keys.D.isDown || keys.RIGHT.isDown) ix += 1;
      if (keys.W.isDown || keys.UP.isDown) iy -= 1;
      if (keys.S.isDown || keys.DOWN.isDown) iy += 1;
      if (joy && joy.active) { ix = joy.dx; iy = joy.dy; }
      if (ix || iy) { walkTarget = null; walkTalk = null; }
      if (walkTarget) {
        const dx = walkTarget.x - player.x, dy = walkTarget.y - player.y;
        const d = Math.hypot(dx, dy);
        const arriveR = walkTalk ? (walkTalk.npc ? 18 : 10) : 2;
        if (d < arriveR) {
          const wt = walkTalk; walkTarget = null; walkTalk = null;
          if (wt) { const tgt = wt.npc ? { npc: wt.npc } : { spot: wt.spot }; this.interact(tgt); }
        } else { ix = dx / d; iy = dy / d; }
      }
      const len = Math.hypot(ix, iy);
      const run = keys.SHIFT.isDown;
      if (len > 0.1) {
        const sp = (run ? 118 : 72) * dt * Math.min(1, len);
        const mx = ix / Math.max(1, len) * sp, my = iy / Math.max(1, len) * sp;
        const moved = moveEntity(player, mx, my, player);
        const d = dirFromVec(ix, iy);
        if (player.face !== d || !player.anims.isPlaying) { player.face = d; player.play(`lovag_walk_${d}`, true); }
        player.anims.timeScale = run ? 1.6 : 1;
        if (!moved && walkTarget) { stuckT += dt; if (stuckT > 0.5) { walkTarget = null; walkTalk = null; stuckT = 0; } }
        else stuckT = 0;
        stepT += dt * (run ? 1.6 : 1);
        if (moved && stepT > 0.26) { stepT = 0; Music.step(); }
        player.setDepth(player.y);
        this.checkZone();
      } else if (player.anims.isPlaying) {
        player.anims.stop(); player.setFrame(faceFrame('lovag', player.face));
      }
    }

    updateNpcs(dt) {
      for (const n of npcs) {
        if (n.talking) continue;
        const near = player && started && Math.hypot(n.s.x - player.x, n.s.y - player.y) < 44;
        if (near && !n.target) {
          const d = dirFromVec(player.x - n.s.x, player.y - n.s.y);
          if (n.s.frame.name !== faceFrame(n.id, d)) { n.s.anims.stop(); n.s.setFrame(faceFrame(n.id, d)); }
          continue;
        }
        if (!n.wander) {
          if (!near && n.s.frame.name !== faceFrame(n.id, n.baseFace) && !n.s.anims.isPlaying) n.s.setFrame(faceFrame(n.id, n.baseFace));
          continue;
        }
        if (!n.target) {
          n.waitT -= dt;
          if (n.waitT <= 0) {
            const a = Math.random() * Math.PI * 2, r = Math.random() * n.wander;
            n.target = { x: n.home.x + Math.cos(a) * r, y: n.home.y + Math.sin(a) * r * 0.7 };
            n.stuck = 0;
          }
          continue;
        }
        const dx = n.target.x - n.s.x, dy = n.target.y - n.s.y, d = Math.hypot(dx, dy);
        if (d < 2 || n.stuck > 0.6 || near) {
          n.target = null; n.waitT = 1.5 + Math.random() * 4;
          n.s.anims.stop(); n.s.setFrame(faceFrame(n.id, n.face));
          continue;
        }
        const sp = (n.id.startsWith('gyerek') ? 44 : 26) * dt;
        const moved = moveEntity(n.s, dx / d * sp, dy / d * sp, n);
        if (!moved) n.stuck += dt;
        const dir = dirFromVec(dx, dy);
        if (n.face !== dir || !n.s.anims.isPlaying) { n.face = dir; n.s.play(`${n.id}_walk_${dir}`, true); }
        n.s.setDepth(n.s.y);
      }
    }

    updateCritters(dt, time) {
      for (const c of critters) {
        if (c.flying) {
          c.t += dt;
          if (c.k === 'pigeon') {
            c.s.x = c.home.x + Math.cos(c.t * 0.6 + c.home.y) * c.area;
            c.s.y = c.home.y + Math.sin(c.t * 0.6 + c.home.y) * c.area * 0.45 - 30;
            c.s.flipX = Math.sin(c.t * 0.6 + c.home.y) > 0;
          } else {
            c.s.x = c.home.x + Math.sin(c.t * 0.35 + c.home.x) * c.area + Math.sin(c.t * 2.1) * 6;
            c.s.y = c.home.y + Math.cos(c.t * 0.27 + c.home.y) * c.area * 0.6 + Math.sin(c.t * 3.3) * 4;
          }
          continue;
        }
        if (!c.target) {
          c.waitT -= dt;
          if (c.waitT <= 0) {
            for (let k = 0; k < 6; k++) {
              const a = Math.random() * Math.PI * 2, r = Math.random() * c.area;
              const tx = c.home.x + Math.cos(a) * r, ty = c.home.y + Math.sin(a) * r * 0.6;
              if (c.water ? this.waterAt(tx, ty) : !blockedAt(tx, ty, c)) { c.target = { x: tx, y: ty }; break; }
            }
            c.waitT = 1 + Math.random() * 4;
            if (c.target) c.s.play(c.k + '_a', true);
          }
          continue;
        }
        const dx = c.target.x - c.s.x, dy = c.target.y - c.s.y, d = Math.hypot(dx, dy);
        if (d < 1.5) { c.target = null; c.s.anims.stop(); c.s.setFrame(`${c.k}_0`); continue; }
        const sp = c.speed * dt;
        const nx = c.s.x + dx / d * sp, ny = c.s.y + dy / d * sp;
        const ok = c.water ? this.waterAt(nx, ny) : !this.critterBlocked(nx, ny);
        if (ok) { c.s.x = nx; c.s.y = ny; } else { c.target = null; c.s.anims.stop(); }
        const def = FACE_DEFAULT[c.k] || 'L';
        c.s.flipX = def === 'L' ? dx > 0 : dx < 0;
        c.s.setDepth(c.s.y);
      }
    }

    critterBlocked(x, y) {
      const cx = Math.floor(x / CELL), cy = Math.floor((y - 2) / CELL);
      if (blockedCell(cx, cy)) return true;
      if (player && Math.abs(player.x - x) < 8 && Math.abs(player.y - y) < 5) return true;
      return false;
    }
  }

  // =========================================================== public API for the UI
  const portraitCache = {};
  window.Game = {
    drawPortrait(ctx, id) {
      if (!scene) return;
      const tex = scene.textures.get('a');
      const SPOT_ICON = { kapu: 'gate', otthon: 'cottage', tabla: 'notice', merfold: 'milestone', jovo1: 'ghost', jovo2: 'pedestal', jovo3: 'ghost', piheno: 'tree_blossom_hero' };
      const key = tex.has('p_' + id) ? 'p_' + id : SPOT_ICON[id];
      if (!key || !tex.has(key)) return;
      const fr = tex.get(key);
      ctx.imageSmoothingEnabled = false;
      const sc = key.startsWith('p_') ? 1 : Math.min(44 / fr.cutWidth, 44 / fr.cutHeight);
      const w = fr.cutWidth * sc, h = fr.cutHeight * sc;
      ctx.drawImage(tex.getSourceImage(), fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, Math.round((48 - w) / 2), Math.round((48 - h) / 2), w, h);
    },
    _tp(x, y) { player.x = x; player.y = y; player.setDepth(y); cam.centerOn(x, y); scene.checkZone(); },
    goTo(id) {
      const n = npcs.find(n => n.id === id);
      if (!n || !player) return;
      const opts = [[0, 16], [16, 4], [-16, 4], [0, -10]];
      for (const [dx, dy] of opts) {
        if (!blockedAt(n.s.x + dx, n.s.y + dy, player)) { player.x = n.s.x + dx; player.y = n.s.y + dy; break; }
      }
      player.face = dirFromVec(n.s.x - player.x, n.s.y - player.y);
      player.setFrame(faceFrame('lovag', player.face));
      player.setDepth(player.y);
      cam.centerOn(player.x, player.y);
      scene.checkZone();
    },
    onDialogueClosed(id) {
      const n = npcs.find(n => n.id === id);
      if (n) { n.talking = false; n.waitT = 2; }
    }
  };

  // =========================================================== boot
  window.addEventListener('load', () => {
    new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      backgroundColor: '#1b1410',
      pixelArt: true,
      roundPixels: true,
      scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
      input: { activePointers: 2 },
      fps: { target: 60 },
      scene: [Village]
    });
  });
})();
