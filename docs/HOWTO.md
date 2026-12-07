# How to…

Setup once: `pip install -r tools/requirements.txt && playwright install chromium`
Run locally: `python3 -m http.server` → http://localhost:8000 (add `?dev` for developer mode).

**The loop after any change:** `python3 tools/build.py` (only if looks, positions or the map changed) → `python3 tools/check.py` → refresh the browser. Before pushing: `python3 tools/smoke_test.py`.

---

## Change what someone says
Edit their `dialogue` in `data/villagers.json` and refresh. No build needed.

| key | when |
|---|---|
| `greet` | the first conversation (all lines, in order) |
| `again` | one random line on every later visit |
| `work` | after "Mutasd, min dolgoztunk!", followed by the project card |
| `self` | after "Mesélj magadról!" |
| `gossip` | one random line after "Mi újság a faluban?" |
| `heart` | one hint about the knight's heart, shown once, on the 3rd visit |
| `topics` | extra menu options: `[{"label": "…", "lines": [...], "if": {...}, "then": "close"}]` |

A line is a string or an object:
```json
{"t": "Majd. Nem most.", "who": "lovag"}           ← the knight speaks (italic)
{"t": "…", "if": {"visits": 2}}                     ← from the 3rd visit on
{"t": "…", "if": {"seen": "kutyas"}}                ← only if that project card was opened
{"t": "…", "if": {"flag": "gate_open"}}             ← only if a story flag is set ("notFlag" = opposite)
{"t": "…", "set": "talked_to_hermit"}               ← sets a flag when shown
```

## Add a new project
1. Copy the folder to `projektek/uj/<slug>/` (lowercase, no spaces or accents).
2. Add it to `data/projects.json`:
   ```json
   "slug": { "title": "…", "zone": "fields", "date": "2027. március", "tags": ["fetch"],
             "url": "projektek/uj/slug/index.html", "img": "projektek/kepek/slug.jpg",
             "task": "…", "learned": "…", "note": "optional: honest remark about a bug" }
   ```
3. Give it to someone: add `"slug"` to a villager's `projects` (and write `work` lines about it).
4. `python3 tools/shots.py slug` makes the screenshot. Use `"shotDelayMs": 3000` for pages that animate in.
5. `python3 tools/check.py`

## Add a new villager
1. Add an entry to `data/villagers.json → villagers` (copy one that's close). Find a free spot with `?dev`: walk there and read the panel, or Alt+click to copy `"zone", x, y`.
2. Design the `look` (all keys optional):

| key | values |
|---|---|
| `kind` | `adult` · `kid` · `old` · `big` |
| `skin` | `light` `fair` `tan` `brown` `dark` `pale`, or a hex colour |
| `hair`, `top`, `bottom`, `shoes` | hex colours |
| `hairstyle` | `short` `swept` `spiky` `long` `bob` `bun` `ponytail` `curly` `braids` `wild` `bald` |
| `hat` + `hatcol` | `wizard` `straw` `cap` `hood` `kerchief` `helmet` `flowers` `bandana` `chef` `crown` `beret` (straw also takes `bandcol`) |
| `beard` + `beardcol` | `full` `long` `mustache` |
| `dress` + `dresscol` · `robe` | long skirt / robe instead of trousers |
| `acc` | list: `apron` `scarf` `cape` `sword` `cane` `bag` `book` (+ `aproncol`, `scarfcol`, `capecol`, `bookcol`) |
| face | `glasses` `freckles` `scar` `blush` `closedeyes` (true/false) · `eyecol` · `mouth`: `smile` `grin` `flat` `frown` `open` `smirk` · `brows`: `calm` `angry` `worried` `raised` |

3. Optional: `"tags": ["kid"]` (runs around, different menu label), `"gossipOnly"`, `"scribe"`; `"voice": 300` (typing blip pitch); `"textStyle": "term"`; `"place": {"wander": 3}` (walks around within 3 tiles).
4. `python3 tools/build.py && python3 tools/check.py`

## Next semester: fill the North Road
**Small option: keep the map.** Turn the three empty pedestals into villagers. Place new villagers in zone `north` near the pedestals (local coordinates around `(26.6, 26)`, `(37.8, 22)`, `(25.6, 18.4)`), and remove the matching `jovo1..3` entries from `data/spots.json`. To remove the ghost statues, delete the pedestal loop in `tools/world/zones/north.py`. Set `"future": false` on the north zone and rename its `period` labels.

**Big option: open the gate and add a new zone above it.**
1. `data/world.json`: insert a new zone **first** in `zones` (e.g. `"id": "tower"`, `"height": 32`, titles, `period`, `music`, `tint`, `sky`). Move `"future": true` to it. Relabel the periods ("Tavaly", "Ez a félév"…) on the others.
2. Create `tools/world/zones/tower.py`: copy `north.py`, keep `GRASS`, `TREES`, `ROAD`, `RIVER` and a `build(ctx)`. The `ROAD` must end near `(32, height)` to meet the north zone's road, and `RIVER` must continue the north river (x ≈ 53).
3. In `north.py`: remove `c.block(28, 12, 36, …)` (the locked gate) and `c.block(0, 0, c.width, 13.8)`. Change the `ROAD` to start at `(32, 0)`. Remove the `kapu` spot from `data/spots.json`, or keep it with a new "the gate is open" text.
4. `python3 tools/build.py && python3 tools/check.py && python3 tools/smoke_test.py`

Everything below the new zone shifts down automatically. Positions are local to each zone, so nothing else needs editing.

## Add a new prop (building, object)
1. In `tools/art/props.py` write a function that draws on a `Canvas` and returns `(canvas, footprint)`. The footprint is the solid rectangle `(x, y, w, h)` in image pixels, or `None`. Fill shapes, and `reg()` outlines them automatically.
2. Register it in `build_all()`: `reg('well2', *well2(), fx=[dict(type='glow', x=0, y=-20, alpha=.4)])`.
   Available fx: `glow`, `smoke`, `fountain`, `float`, `sprite` (animated overlay), `alpha`. A `house(..., chimney=x)` smokes automatically.
3. Place it in a zone file: `c.put('well2', 20, 14)`. The anchor is the bottom-centre, in local tiles.
4. `python3 tools/build.py`. Look at `assets/gen/_preview_full.png` to see the whole map.

## Add an animal
In `props.py` draw 2 frames and register them with `anim('goat', [goat(0), goat(1)], face='L', behavior='walk', fps=4)`. Behaviours are `walk`, `swim` (stays on water), `fly`, `circle`, `none`. Then add `c.critter('goat', x, y, area=2, speed=10)` in a zone file.

## Add a zone mood (music)
In `js/audio/music.js → ZONES` copy a preset. Set `root` (MIDI note), `scale` (semitones), `bpm`, `prog` (chords as semitone triads per bar), and the instrument mix (`lute`, `flute`, `pad`, `drone`, `wind`, `reverb`). Reference it from the zone: `"music": "yourpreset"`.

## Tune the feel
Everything is in `js/config.js`: walk and run speed, talk radius, camera zoom rule, typing speed, which visit shows the heart hint.

## Change UI texts or translate
All UI labels are in `data/story.json → ui` (the static labels in `index.html` are only the first-load fallback). The title screen, rest poem and "how it was made" page are in the same file.

## Change the save format
Bump `CONFIG.save.version` in `js/config.js` and add a migration step in `migrate()` in `js/core/state.js`, so old visitors keep their progress.
