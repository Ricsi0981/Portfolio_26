// The UI facade: owns which layer is open (title / dialogue / card / journal / help / rest)
// and routes keyboard input. The game only uses the methods returned at the bottom.
import { bus } from '../core/events.js';
import { $ } from './dom.js';
import { createDialogue } from './dialogue.js';
import { createCard } from './card.js';
import { createJournal } from './journal.js';
import { createHud } from './hud.js';

export function createUI(D, state, music, settings) {
  // ---- layers: only one overlay at a time
  let layer = null, closedAt = 0;
  const layers = {
    current: () => layer,
    open(name) { layer = name; $('#prompt').hidden = true; },
    close(name) { if (layer === name) { layer = null; closedAt = performance.now(); bus.emit('ui:closed', { layer: name }); } }
  };

  let game = null;   // set by main.js once the scene exists
  const actions = {
    drawPortrait: (ctx, key) => game?.drawPortrait(ctx, key),
    card: (ids, o) => card.open(ids, o),
    howto: o => card.howto(o),
    journal: () => journal.open()
  };
  const hud = createHud(D, state, music, settings, layers);
  const dialogue = createDialogue(D, state, music, layers, actions);
  const card = createCard(D, state, music, layers);
  const journal = createJournal(D, state, layers, actions);

  bus.on('zone:enter', ({ zone }) => hud.zone(zone));
  bus.on('project:seen', () => journal.updateProgress());
  journal.updateProgress();

  function closeTop() {
    if (layer === 'card') { const back = card.close(); if (back === 'journal') journal.open(); }
    else if (layer === 'journal') journal.close();
    else if (layer === 'help') hud.help(false);
    else if (layer === 'dialogue') dialogue.close();
  }

  // ---- wiring
  $('#c-close').onclick = closeTop;
  $('#j-close').onclick = () => journal.close();
  $('#h-close').onclick = () => hud.help(false);
  $('#card-wrap').addEventListener('click', e => { if (e.target.id === 'card-wrap') closeTop(); });
  $('#journal-wrap').addEventListener('click', e => { if (e.target.id === 'journal-wrap') journal.close(); });
  $('#help-wrap').addEventListener('click', e => { if (e.target.id === 'help-wrap') hud.help(false); });
  $('#dialogue').addEventListener('click', () => dialogue.advance());
  $('#btn-journal').onclick = () => { if (!layer) journal.open(); else if (layer === 'journal') journal.close(); };
  $('#btn-help').onclick = () => { if (!layer) hud.help(true); else if (layer === 'help') hud.help(false); };
  $('#btn-sound').onclick = () => hud.sound();

  let startFn = null;
  document.addEventListener('keydown', e => {
    const k = e.key;
    if (layer === 'title') { if (startFn && ['Enter', ' ', 'e', 'E'].includes(k)) { e.preventDefault(); startFn(); } return; }
    if (layer === 'rest') return hud.leaveRest();
    if (k === 'Escape') return closeTop();
    if (layer === 'dialogue') {
      if (['e', 'E', ' ', 'Enter'].includes(k)) { e.preventDefault(); dialogue.advance(); }
      else if (['ArrowRight', 'ArrowDown', 's', 'd'].includes(k)) dialogue.moveChoice(1);
      else if (['ArrowLeft', 'ArrowUp', 'w', 'a'].includes(k)) dialogue.moveChoice(-1);
      else if (/^[1-9]$/.test(k)) dialogue.pickNumber(+k - 1);
      return;
    }
    if (k === 'j' || k === 'J') $('#btn-journal').click();
    if (k === 'h' || k === 'H') $('#btn-help').click();
    if (k === 'm' || k === 'M') hud.sound();
  });
  document.addEventListener('pointerdown', () => { if (layer === 'rest') hud.leaveRest(); });

  return {
    setGame(g) { game = g; },
    isBusy: () => !!layer,
    justClosed: () => performance.now() - closedAt < 250,
    layer: () => layer,
    advance: () => dialogue.advance(),
    talk: id => dialogue.talk(id),
    spot: id => dialogue.spot(id),
    card: (ids, o) => card.open(ids, o),
    journal: () => journal.open(),
    howto: () => card.howto(),
    prompt: hud.prompt,
    rest: hud.rest,
    loading: hud.loading,
    /** called by the scene when assets are loaded; onStart runs when the player presses "Indulás" */
    ready(onStart) { startFn = hud.title(onStart, () => journal.open()); }
  };
}
