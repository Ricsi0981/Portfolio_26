// The player's progress, saved in localStorage. Versioned so future changes can migrate old saves.
import { CONFIG } from '../config.js';
import { bus } from './events.js';

const EMPTY = () => ({ v: CONFIG.save.version, seen: [], met: {}, heart: [], gossip: {}, flags: {} });

function read() {
  try {
    const raw = localStorage.getItem(CONFIG.save.key);
    if (raw) return migrate(JSON.parse(raw));
    // first release stored progress under separate hz_* keys
    const old = k => JSON.parse(localStorage.getItem('hz_' + k) || 'null');
    if (localStorage.getItem('hz_seen') || localStorage.getItem('hz_met')) {
      return { ...EMPTY(), seen: old('seen') || [], met: old('met') || {}, heart: old('heart') || [], gossip: old('gossip') || {} };
    }
  } catch (e) { /* storage blocked or corrupt: start fresh */ }
  return EMPTY();
}

function migrate(s) {
  if (!s || typeof s !== 'object') return EMPTY();
  // if (s.v === 1) { ...transform...; s.v = 2; }   ← add steps here when the format changes
  return { ...EMPTY(), ...s, v: CONFIG.save.version };
}

const s = read();
const persist = () => { try { localStorage.setItem(CONFIG.save.key, JSON.stringify(s)); } catch (e) { } };

export const state = {
  hasSeen: id => s.seen.includes(id),
  markSeen(id) { if (!s.seen.includes(id)) { s.seen.push(id); persist(); bus.emit('project:seen', { id }); } },
  seenCount: ids => ids.filter(id => s.seen.includes(id)).length,

  visits: id => s.met[id] || 0,
  addVisit(id) { s.met[id] = (s.met[id] || 0) + 1; persist(); return s.met[id] - 1; },

  heartShown: id => s.heart.includes(id),
  markHeart(id) { if (!s.heart.includes(id)) { s.heart.push(id); persist(); } },

  nextGossip(id) { const k = s.gossip[id] || 0; s.gossip[id] = k + 1; persist(); return k; },

  // story flags: free-form switches for dialogue conditions, unlocking the gate next semester, quests...
  flag: name => s.flags[name],
  setFlag(name, value = true) { s.flags[name] = value; persist(); bus.emit('flag:set', { name, value }); },

  reset() { Object.assign(s, EMPTY()); persist(); },
  dump: () => JSON.parse(JSON.stringify(s))
};

export const settings = {
  get muted() { try { return localStorage.getItem('hazateres_muted') === '1' || localStorage.getItem('hz_muted') === '1'; } catch (e) { return false; } },
  set muted(v) { try { localStorage.setItem('hazateres_muted', v ? '1' : '0'); localStorage.removeItem('hz_muted'); } catch (e) { } }
};
