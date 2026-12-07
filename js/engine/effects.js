// Visual effects. Props describe their own effects in tools/art/props.py (exported as map.props[name].fx),
// so nothing here knows about chimneys or lamps by name.
//
// fx types: glow {key,x,y,alpha,flicker,scale,tint,pulse} · smoke {x,y,tint} · fountain {x,y}
//           float {} · sprite {anim,x,y,fps} · alpha {value}

const hex = c => (typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c);

export function makeRuntimeTextures(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const tex = (key, w, h, draw) => { draw(g); g.generateTexture(key, w, h); g.clear(); };
  tex('spark', 2, 1, g => g.fillStyle(0xffffff, 1).fillRect(0, 0, 2, 1));
  tex('leaf', 2, 2, g => g.fillStyle(0xe8843a, 1).fillRect(0, 0, 2, 2).fillStyle(0xd0482e, 1).fillRect(1, 1, 1, 1));
  tex('petal', 2, 2, g => g.fillStyle(0xffb0c8, 1).fillRect(0, 0, 2, 2).fillStyle(0xffe0ec, 1).fillRect(0, 0, 1, 1));
  tex('mote', 1, 1, g => g.fillStyle(0xe8f0f4, 1).fillRect(0, 0, 1, 1));
  tex('drop', 1, 2, g => g.fillStyle(0x9ad8ff, 1).fillRect(0, 0, 1, 2));
  g.destroy();
}

export function glow(scene, x, y, { key = 'glow', alpha = .5, flicker = 0, scale = 1, tint, pulse } = {}) {
  const img = scene.add.image(x, y, 'a', key).setBlendMode(Phaser.BlendModes.ADD).setAlpha(alpha).setDepth(y + 400).setScale(scale);
  if (tint) img.setTint(hex(tint));
  if (flicker) scene.tweens.add({ targets: img, alpha: alpha * (1 - flicker), duration: 180 + Math.random() * 220, yoyo: true, repeat: -1, repeatDelay: Math.random() * 600 });
  if (pulse) scene.tweens.add({ targets: img, scale: scale * pulse, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  return img;
}

export function smoke(scene, x, y, tint) {
  return scene.add.particles(x, y, 'a', {
    frame: 'smoke', lifespan: 3200, speedY: { min: -9, max: -5 }, speedX: { min: -1, max: 4 },
    scale: { start: 0.35, end: 1.1 }, alpha: { start: 0.45, end: 0 }, frequency: 650, tint: tint ? hex(tint) : 0xffffff
  }).setDepth(y + 2000);
}

export function fountain(scene, x, y) {
  return scene.add.particles(x, y, 'drop', {
    lifespan: 700, speedY: { min: -30, max: -18 }, speedX: { min: -14, max: 14 }, gravityY: 70,
    alpha: { start: 0.9, end: 0.2 }, frequency: 45
  }).setDepth(y + 60);
}

/** Apply a prop's fx list to its placed image. */
export function applyFx(scene, img, fxList) {
  const x = img.x, y = img.y;
  for (const fx of fxList) {
    switch (fx.type) {
      case 'glow': glow(scene, x + fx.x, y + fx.y, fx); break;
      case 'smoke': smoke(scene, x + fx.x, y + fx.y, fx.tint); break;
      case 'fountain': fountain(scene, x + fx.x, y + fx.y); break;
      case 'alpha': img.setAlpha(fx.value); break;
      case 'float':
        scene.tweens.add({ targets: img, y: y - 3, alpha: (img.alpha || 1) * .55, duration: 2200 + Math.random() * 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        break;
      case 'sprite': {
        const key = fx.anim + '_loop';
        if (!scene.anims.exists(key)) {
          const frames = scene.textures.get('a').getFrameNames().filter(n => n.startsWith(fx.anim + '_')).sort();
          scene.anims.create({ key, frames: frames.map(frame => ({ key: 'a', frame })), frameRate: fx.fps || 6, repeat: -1 });
        }
        scene.add.sprite(x + fx.x, y + fx.y, 'a', fx.anim + '_0').setDepth(img.depth + 1).play(key);
        break;
      }
      default: console.warn('[fx] unknown effect type', fx.type);
    }
  }
}

/** Twinkles on deep water, read from the baked water mask. Returns waterAt(x, y). */
export function water(scene, maskKey) {
  const img = scene.textures.get(maskKey).getSourceImage();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const waterAt = (x, y) => {
    const ix = Math.floor(x / 8), iy = Math.floor(y / 8);
    return ix >= 0 && iy >= 0 && ix < c.width && iy < c.height && data[(iy * c.width + ix) * 4] > 128;
  };
  const pts = [];
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (data[(y * c.width + x) * 4] > 128 && Math.random() < 0.03) pts.push([x * 8 + Math.random() * 8, y * 8 + Math.random() * 8]);
  pts.slice(0, 260).forEach(([x, y]) => {
    const s = scene.add.image(x, y, 'spark').setDepth(-50).setAlpha(0);
    scene.tweens.add({ targets: s, alpha: 0.9, duration: 500 + Math.random() * 600, yoyo: true, repeat: -1, delay: Math.random() * 4000, repeatDelay: 1500 + Math.random() * 3000 });
  });
  return waterAt;
}

/** Drifting fog banks over zones that ask for it (zone.fog = true in data/world.json). */
export function fog(scene, map, zones) {
  const banks = [];
  for (const z of map.zones) {
    if (!zones.find(d => d.id === z.id)?.fog) continue;
    const n = Math.round((z.bottom - z.top) / 20);
    for (let i = 0; i < n; i++) {
      const s = scene.add.image(Math.random() * map.w, z.top - 20 + Math.random() * (z.bottom - z.top + 60), 'a', 'fog' + (i % 3))
        .setDepth(9000 + i).setAlpha(0.35 + Math.random() * 0.3).setScale(1 + Math.random() * 1.2);
      s.vx = 3 + Math.random() * 5;
      banks.push(s);
    }
  }
  return dt => { for (const f of banks) { f.x += f.vx * dt; if (f.x > map.w + 200) f.x = -200; } };
}

/** Things falling from the sky, per zone (zone.sky = 'leaf' | 'petal' | 'mote' | null). */
export function sky(scene, zones) {
  const rect = new Phaser.Geom.Rectangle(0, 0, 400, 2);
  const freq = { leaf: 300, petal: 380, mote: 140 };
  const emitters = {};
  for (const z of zones) {
    if (!z.sky) continue;
    emitters[z.id] = scene.add.particles(0, 0, z.sky, {
      emitZone: { type: 'random', source: rect }, lifespan: 9000, speedY: { min: 8, max: 16 }, speedX: { min: -8, max: 6 },
      frequency: freq[z.sky] || 300, alpha: { start: 1, end: 0.5 }, emitting: false
    }).setDepth(9500);
  }
  let current = null;
  return {
    setZone(id) { Object.values(emitters).forEach(e => e.emitting = false); current = emitters[id] || null; if (current) current.emitting = true; },
    follow(view) { rect.width = view.width + 80; Object.values(emitters).forEach(e => e.setPosition(view.x - 40, view.y - 6)); }
  };
}
