// Entry point: load data → create UI → start the game. Add ?dev to the URL for developer tools.
import { CONFIG } from './config.js';
import { bus } from './core/events.js';
import { loadData } from './core/data.js';
import { state, settings } from './core/state.js';
import { music } from './audio/music.js';
import { createUI } from './ui/index.js';
import { createVillageScene } from './scenes/village.js';

async function boot() {
  let D;
  try {
    D = await loadData();
  } catch (e) {
    console.error(e);
    document.getElementById('t-loading').textContent = location.protocol === 'file:'
      ? 'Helyi szerver kell: python3 -m http.server, majd http://localhost:8000'
      : 'Hiba a betöltéskor: ' + e.message;
    return;
  }
  const ui = createUI(D, state, music, settings);
  const { Scene, api } = createVillageScene(D, ui, music);
  ui.setGame(api);
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#1b1410',
    pixelArt: true,
    roundPixels: true,
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    input: { activePointers: 2 },
    scene: [Scene]
  });
  // handy for the browser console and automated tests: game.goTo('halasz')
  window.game = { ...api, goTo: id => api.goTo(id), teleport: (x, y) => api.teleport(x, y), data: D, state, ui };
  if (CONFIG.debug) bus.on('game:ready', () => import('./dev.js').then(m => m.initDev(D, api, state)));
}

boot();
