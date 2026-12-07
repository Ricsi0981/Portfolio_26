# Architecture

Hazatérés is a static site: no server, no bundler, no npm at runtime. It has three layers.

```
 data/*.json ─────────────┬─────────────────────────────►  js/  (runtime, ES modules + Phaser)
 (authored: texts,         │                                    reads data/ AND assets/gen/
  looks, positions)        ▼
 tools/world/zones/*.py ─► tools/build.py ─► assets/gen/*  (generated: atlas, ground, world.json)
 tools/art/*.py            (Python + Pillow + NumPy)
```

**Rule of thumb**
- Change a **text** (dialogue, project info, UI labels): edit `data/`, then refresh the browser.
- Change a **look, position or the map**: edit `data/` or `tools/`, run `python3 tools/build.py`, then refresh.
- Always run `python3 tools/check.py` afterwards. Run `python3 tools/smoke_test.py` before pushing.

---

## Folders

| Path | What | Edited by hand? |
|---|---|---|
| `data/world.json` | Zone order (north → south), heights, titles, period labels, music preset, tint, sky particles, fog, start position | yes |
| `data/villagers.json` | `player` + every villager: name, role, zone, place, look recipe, projects, dialogue, tags, voice | yes |
| `data/projects.json` | Every project: title, zone, date, tags, url, screenshot, task, learned, note | yes |
| `data/spots.json` | Interactive places that aren't people (gate, notice board, rest spot…) | yes |
| `data/story.json` | Title screen, rest poem, "how it was made" page, **all UI strings** | yes |
| `tools/art/` | `px.py` (pixel canvas + auto-outline), `characters.py` (people from recipes), `props.py` (every object, animal, effect) | yes |
| `tools/world/map.py` | Generic world builder: stacks zones, paints the ground, scatters flora, collision, export | rarely |
| `tools/world/zones/<id>.py` | One file per zone: palette, flora, paths, props, critters (local coordinates) | yes |
| `tools/build.py` · `check.py` · `shots.py` · `smoke_test.py` | Build · validate · screenshot projects · browser test | — |
| `assets/gen/` | **Generated.** Never edit; rebuild instead | no |
| `projektek/` | The original school projects, untouched | add new ones |
| `js/` | The game (see below) | yes |
| `lib/phaser.min.js` | Phaser 3.90.0, vendored so the site never depends on a CDN | no |

## Runtime modules (`js/`)

```
main.js            boot: loadData → createUI → Phaser.Game(scene) ; ?dev → dev.js
config.js          every tunable number (speeds, radii, zoom, typing speed, save key)
core/
  data.js          fetches data/*.json + assets/gen/world.json, builds indexes (zoneById, projectOwner, zoneAt)
  state.js         save game (versioned, with migration) + story flags + settings
  events.js        event bus: zone:enter, talk:start/end, project:seen, flag:set, ui:closed, game:ready
engine/
  collision.js     8px walkability grid + moving bodies, sliding movement
  actors.js        Villager (idle / wander / face the player), Critter (walk / swim / fly / circle)
  effects.js       prop fx (glow, smoke, fountain, float, sprite overlay), water twinkles, fog, sky particles
  input.js         keyboard, tap-to-walk, touch joystick → simple intents
scenes/village.js  the one Phaser scene: spawns everything from data, frame loop, interaction, rest scene
ui/
  index.js         UI facade + layer manager (only one overlay at a time) + keyboard routing
  dialogue.js      conversations: conditions, topics, flags, heart hints, gossip
  card.js          project card, live viewer (iframe), "how it was made"
  journal.js       the Krónika (all projects, grouped by zone)
  hud.js           title, zone banner/chip/tint, prompt, rest poem, help, sound
audio/music.js     procedural music presets (autumn / spring / mist) + sound effects
dev.js             developer overlay (only with ?dev)
```

**Dependency direction:** `main` → `ui`, `scenes` → `engine`, `core`. The scene never imports UI modules; it gets a small `ui` object (talk, spot, prompt, rest, isBusy…). The UI gets a small `game` API (drawPortrait, goTo, teleport) through `ui.setGame()`. Loose notifications go through the event bus.

**Nothing in `js/` knows a villager, prop or zone by name.** All of that comes from data:
- prop effects come from `map.props[name].fx` (defined next to the drawing code in `props.py`)
- animal behaviour and facing come from `map.critterKinds` (from `anim(..., face=, behavior=)`)
- zone look and sound come from `data/world.json` (`tint`, `vignette`, `sky`, `fog`, `music`)
- villager voice pitch and text style come from `data/villagers.json` (`voice`, `textStyle`)

## World building (`tools/`)

1. `World` reads `data/world.json` and stacks the zone modules top to bottom. A zone's `top` is the sum of the heights above it, so zones can be inserted or resized without touching the others.
2. Each zone's `build(ctx)` adds paths, ponds, gardens and props in **local** tile coordinates. Its `ROAD` and `RIVER` pieces are joined across zones into one main road and one river.
3. Villagers and spots are placed from `data/` (also in local coordinates).
4. The ground is painted with NumPy: grass palettes with dithered borders between zones, then features, water and details. It is saved in 512px strips, so map height is not limited by GPU texture size.
5. `decorate(ctx)` hooks run, then the **stable scatter** fills empty space with flora. Every candidate tree has its own seeded RNG, so editing one corner doesn't reshuffle the whole forest.
6. The collision grid (8px) combines water, prop footprints, `block()` and `clear()` rectangles.
7. Everything is packed into one atlas (2048px wide, max 4096 tall; the build stops with a message if it outgrows that).

## Save data

`localStorage['hazateres_save']` = `{ v, seen[], met{}, heart[], gossip{}, flags{} }`. When the format changes, bump `CONFIG.save.version` and add a step in `migrate()` in `js/core/state.js`. Saves from the first release (separate `hz_*` keys) are migrated automatically.

## Known limits / good next upgrades

- **One map, one scene.** Interiors (walking into the inn) would be a second scene. `createVillageScene` is a factory; a `createInteriorScene` could reuse `engine/*` unchanged.
- **No pathfinding.** Tap-to-walk goes in a straight line and gives up when blocked. A* over the 8px grid in `engine/collision.js` would be the place to add it.
- **Flags exist but nothing sets them yet** except dialogue lines with `"set"`. They're ready for quests, or for opening the gate.
- **The atlas is one page.** If it ever passes 4096px tall, split characters and props into two atlases in `build.py` and load both in `village.js`.
- **Texts are Hungarian only**, but every UI string lives in `data/story.json`. A second language means a second set of data files plus a language switch in `core/data.js`.
