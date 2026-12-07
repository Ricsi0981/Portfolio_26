// Every tunable number of the game in one place.
export const CONFIG = {
  player: {
    walkSpeed: 72,          // px per second
    runSpeed: 118,
    hitbox: { w: 10, h: 5 }, // feet rectangle used for collisions
    stepInterval: 0.26      // seconds between footstep sounds
  },
  npc: {
    walkSpeed: 26,
    kidSpeed: 44,
    noticeRadius: 44,       // villagers turn towards you inside this distance
    talkRadius: 26          // how close you must be to talk
  },
  camera: {
    lerp: 0.12,
    zoomMin: 2,
    zoomMax: 5,
    zoomFor: (w, h) => Math.round(Math.min(w / 400, h / 250)) // integer zoom keeps pixels crisp
  },
  dialogue: {
    typeSpeedMs: 22,
    heartAfterVisits: 2     // the heart hint appears on this visit (0-based count) or later
  },
  save: {
    key: 'hazateres_save',
    version: 1
  },
  debug: new URLSearchParams(location.search).has('dev')
};
