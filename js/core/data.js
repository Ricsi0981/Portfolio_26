// Loads all content. Authored data lives in data/*.json; generated map data in assets/gen/world.json.
// Editing texts in data/ needs only a page refresh; editing looks or positions needs `python3 tools/build.py`.

async function getJSON(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  try { return await r.json(); } catch (e) { throw new Error(`${url}: invalid JSON (${e.message})`); }
}

export async function loadData() {
  const [world, projects, people, spots, story, map] = await Promise.all([
    getJSON('data/world.json'), getJSON('data/projects.json'), getJSON('data/villagers.json'),
    getJSON('data/spots.json'), getJSON('data/story.json'), getJSON('assets/gen/world.json')
  ]);
  const D = { world, projects, villagers: people.villagers, player: people.player, spots, story, map };

  // ---- indexes
  D.zones = world.zones;                                   // ordered north → south (future → past)
  D.zoneById = Object.fromEntries(world.zones.map(z => [z.id, z]));
  D.projectOwner = {};
  for (const [vid, v] of Object.entries(D.villagers)) for (const p of v.projects) D.projectOwner[p] ??= vid;
  for (const [sid, s] of Object.entries(spots)) if (s.project) D.projectOwner[s.project] ??= `spot:${sid}`;
  D.projectIds = Object.keys(projects);
  D.zoneAt = y => { for (const z of D.map.zones) if (y < z.bottom) return z.id; return D.map.zones.at(-1).id; };

  // ---- light sanity checks (python3 tools/check.py does the full job)
  const ids = new Set(D.map.npcs.map(n => n.id));
  for (const vid of Object.keys(D.villagers)) if (!ids.has(vid)) console.warn(`[data] villager "${vid}" is not in the built world — run python3 tools/build.py`);
  for (const [vid, v] of Object.entries(D.villagers)) for (const p of v.projects) if (!projects[p]) console.warn(`[data] ${vid}: unknown project "${p}"`);
  return D;
}
