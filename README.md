# Hazatérés — Ricsi portfóliója

**Egy lovag hazatér. A falu emlékszik mindenre, amit valaha készített.**

Webdesign-portfólió sétálható középkori faluként. Minden lakó egy-egy munkámat őrzi:

| Terület | Időszak | Mi van ott |
|---|---|---|
| **Óváros** (ősz) | tavaly, 2025/26 | 30 munka: az első HTML-oldaltól a JavaScript-eseményekig |
| **Virágmezők** (tavasz) | ez a félév, 2026 ősz | 5 munka: fetch, API-k, filmkereső |
| **Északi út** (köd) | jövő félév | üres talapzatok, egy zárt kapu, és valami a ködön túl |

## Irányítás
`WASD` / nyilak: séta · `Shift`: futás · `E` / `Space`: beszélgetés · kattintás vagy érintés: odasétálás · `J`: Krónika (minden munka listája) · `M`: hang

## Hogyan készült
A feladat része volt, hogy **mesterséges intelligenciával** készüljön. Az ötlet, a hangulat, a történet és az összes munka az enyém. A kódot, a grafikát, a zenét és a falusiak szövegeit **Claude** (Anthropic) írta az ötleteim alapján.

- **Minden pixel kódból:** a `tools/` mappában Python + Pillow rajzolja a házakat, fákat, állatokat, a 30+ falusit (receptekből) és a teljes térképet.
- **Zene kódból:** `js/audio/music.js`, Web Audio API, valós időben.
- **Játékmotor:** [Phaser 3](https://phaser.io), sima HTML/CSS/JS (ES modulok), nincs build lépés a böngészőben.
- **A régi munkák** a `projektek/` mappában vannak, eredeti formájukban, a hibáikkal együtt.

## Fejlesztés

```bash
pip install -r tools/requirements.txt && playwright install chromium
python3 -m http.server          # http://localhost:8000   (?dev = fejlesztői mód)
python3 tools/build.py          # grafika + térkép újragenerálása (assets/gen/)
python3 tools/check.py          # adatok ellenőrzése
python3 tools/smoke_test.py     # böngészős teszt: minden falusi, minden hely
```

| Mit akarsz? | Hol? |
|---|---|
| Szöveg, párbeszéd, projektleírás | `data/*.json`, csak frissíteni kell |
| Új projekt / új falusi | `data/projects.json`, `data/villagers.json` → `build.py` |
| Térkép, épületek | `tools/world/zones/<zóna>.py` → `build.py` |
| Új tárgy, állat | `tools/art/props.py` |
| Sebesség, kamera, érzet | `js/config.js` |

Részletesen: **[docs/HOWTO.md](docs/HOWTO.md)** (receptek) · **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** (felépítés)

---
Betűtípusok: Pixelify Sans, Cormorant Garamond, Inter (SIL Open Font License) · Phaser 3.90 (MIT)
