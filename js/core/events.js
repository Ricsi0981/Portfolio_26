// Tiny event bus: lets the game, the UI and the audio talk without knowing each other.
//
// Events used today (add your own freely):
//   zone:enter      {zone}          the player walked into another zone
//   talk:start      {id}            a conversation with a villager opened
//   talk:end        {id}            ...and closed
//   project:seen    {id}            a project card was opened for the first time
//   flag:set        {name, value}   a story flag changed (see core/state.js)
//   ui:closed       {layer}         a dialogue / card / journal closed
//   game:ready      api             the scene is created (dev tools hook in here)
const handlers = new Map();

export const bus = {
  on(event, fn) {
    if (!handlers.has(event)) handlers.set(event, new Set());
    handlers.get(event).add(fn);
    return () => handlers.get(event).delete(fn);
  },
  emit(event, payload) {
    const set = handlers.get(event);
    if (set) for (const fn of [...set]) { try { fn(payload); } catch (e) { console.error(`[bus] ${event}:`, e); } }
  }
};
