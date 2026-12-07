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

- **Minden pixel kódból:** `tools/` – Python + Pillow rajzolja a házakat, fákat, állatokat, a 30+ falusit (receptekből: haj, ruha, kalap, szakáll…) és a teljes térképet.
- **Zene kódból:** `js/music.js` – Web Audio API, valós időben (Karplus–Strong lant, furulya, bordun). Minden területnek saját hangsora van.
- **Játékmotor:** [Phaser 3](https://phaser.io) · sima HTML/CSS/JS, nincs build lépés.
- **A régi munkák** a `projektek/` mappában vannak, eredeti formájukban, a hibáikkal együtt.

### Grafika újragenerálása
```bash
pip install pillow numpy
python3 tools/build.py      # assets/atlas.png, assets/ground.png, js/world-data.js
```

### Helyi futtatás
```bash
python3 -m http.server      # majd: http://localhost:8000
```

---
Betűtípusok: Pixelify Sans, Cormorant Garamond, Inter (SIL Open Font License) · Phaser 3 (MIT)
