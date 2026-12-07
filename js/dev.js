// Developer mode — open the site with ?dev  (e.g. http://localhost:8000/?dev)
//   panel     player position in ZONE-LOCAL tiles (the numbers you put in data/*.json and zone .py files)
//   G         show / hide the collision grid
//   Alt+click copy the clicked position as zone-local tiles, e.g.  "old", x: 31.5, y: 22.0
//   console   game.goTo('halasz') · game.teleport(x, y) · game.state.reset() · game.state.setFlag('gate_open')
export function initDev(D, api, state) {
  const scene = api.scene;
  const panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:99;font:12px/1.4 monospace;background:rgba(0,0,0,.75);color:#9f9;padding:8px 10px;pointer-events:none;white-space:pre';
  document.body.appendChild(panel);
  const local = (x, y) => {
    const z = D.map.zones.find(z => y < z.bottom) || D.map.zones.at(-1);
    return { zone: z.id, x: +(x / 16).toFixed(1), y: +((y - z.top) / 16).toFixed(1) };
  };
  let grid = null;
  function toggleGrid() {
    if (grid) { grid.destroy(); grid = null; return; }
    const G = D.map.grid;
    grid = scene.add.graphics().setDepth(20000).fillStyle(0xff0040, 0.35);
    for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (G.rows[y][x] === '1') grid.fillRect(x * G.cell, y * G.cell, G.cell, G.cell);
    for (const s of D.map.spots) grid.lineStyle(1, 0x40c0ff, 1).strokeCircle(s.x, s.y, s.r);
  }
  window.addEventListener('keydown', e => { if (e.key === 'g' || e.key === 'G') toggleGrid(); });
  scene.input.on('pointerdown', p => {
    if (!p.event.altKey) return;
    const w = scene.cameras.main.getWorldPoint(p.x, p.y);
    const l = local(w.x, w.y);
    const txt = `"${l.zone}", x: ${l.x}, y: ${l.y}`;
    console.log('[dev] position', txt);
    navigator.clipboard?.writeText(txt).catch(() => { });
  });
  scene.events.on('update', () => {
    const p = api.player();
    if (!p) return;
    const l = local(p.x, p.y);
    panel.textContent = `zone ${l.zone}  x ${l.x}  y ${l.y}  (px ${Math.round(p.x)}, ${Math.round(p.y)})\n` +
      `fps ${Math.round(scene.game.loop.actualFps)}  zoom ${api.zoom()}  seen ${state.seenCount(D.projectIds)}/${D.projectIds.length}\n` +
      `G grid · Alt+click copy position · game.goTo(id)`;
  });
  console.log('%c[dev] developer mode on', 'color:#9f9', { data: D, state: state.dump() });
}
