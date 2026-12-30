# Dino King

The real chrome://dino runner — same shell, same CSS, same sprite sheet, same
sounds, same physics — with an optional roguelite layer that lives *inside*
the game canvas in strict 1-bit ink.

- **Classic / parity mode** (default on the web, `--classic` in the exe):
  byte-for-byte the Chrome offline dino game. The Dino King code is not even
  installed (`?classic=1`, or no query at all).
- **Dino King mode** (`?dk=1`, default in the exe): amber shards, ability
  relics, active-ability cues and a post-run King Score summary are drawn on
  the same 600x150 canvas with the same `#535353` ink. No DOM overlays, no
  colour, no icon rings — everything is diegetic.

## Run it

Web (any static server):

```bash
python3 -m http.server 8080
# http://localhost:8080/landing.html → landing page (play links, relics, records)
# http://localhost:8080/            → chrome://dino (exact parity)
# http://localhost:8080/?classic=1  → same, explicit
# http://localhost:8080/?dk=1       → Dino King (title screen → run)
# http://localhost:8080/?dk=1&mode=daily   → seeded daily run
# http://localhost:8080/?dk=1&seed=endless:demo&debug=1
```

Dino King mode opens on a title/landing overlay (mode buttons, controls,
relic legend, your saved records) with a slim HUD bar — pause and menu
buttons included. Press Space or hit a mode button to play; the overlay can
be reopened any time from the HUD's Menu button. None of this exists in
classic mode, which stays pixel-for-pixel chrome://dino.

Desktop (Windows exe):

```bash
npm install
npm run dist:win        # → release/DinoKing-Setup-1.0.0.exe + DinoKing-Portable-1.0.0.exe
```

Single-file build (one HTML file, everything embedded — double-click to play):

```bash
python3 tools/build_singlefile.py   # → dist/DinoKing.html (Dino King on by default)
```

The installed/portable exe launches in Dino King mode by default; run
`Dino King.exe --classic` for pure chrome://dino, `--debug` for demo keys.
`npm start` runs the same page in Electron for development.

### Building the Windows exe without wine (Linux CI boxes)

electron-builder normally runs the NSIS installer under wine once to generate
the uninstaller. On a wineless box set `DK_UNINSTALLER_JS=1` (the
`dist:win-nowine` script) — `tools/patch-electron-builder.js` (applied
automatically via `postinstall`) makes electron-builder use its pure-JS
NSIS runner instead. Note the exe resource edit (icon/version) still needs
wine, or build on Windows CI where everything runs natively.

## Controls

| Input                | Action                                        |
| -------------------- | --------------------------------------------- |
| Space / ArrowUp      | jump (again mid-air with Double Jump active)  |
| ArrowDown            | duck                                          |
| Enter                | restart                                       |
| P                    | pause / resume (Dino King mode)               |
| Touch buttons        | jump / duck on coarse-pointer devices (DK)    |
| 1..8                 | *debug only* (`?debug=1`): grant abilities    |

Debug grant order follows the ability table below:
`1` Link · `2` Invincibility · `3` Increased Speed · `4` Double Jump ·
`5` Time Slower · `6` Magnet · `7` Laser · `8` Gigantification.

## Launch ability set (implemented)

| Ability            | Rarity | Behaviour                                                        |
| ------------------ | ------ | ---------------------------------------------------------------- |
| Link               | common | 8 s, pickups chain a score multiplier up to ×2.0 and extend it; every 5th link smashes the next obstacle |
| Invincibility      | rare   | 6 s, pass through hazards; dotted ring flashes in warning window |
| Increased Speed    | rare   | 5 s, world at 1.35× and King Score ×1.25; conflicts with Time Slower |
| Double Jump        | common | 12 s, up to 3 jumps, budget refills on landing                   |
| Time Slower        | epic   | 5 s, world at 0.55× while ability timers stay real-time; conflicts with Increased Speed |
| Magnet             | common | 8 s, pulls amber/relics within 140 px along dotted pull lines    |
| Laser              | epic   | 3 charges, destroys the hazard that reaches you (armored targets cost 2) |
| Gigantification    | epic   | 6 s, destruction aura smashes hazards that reach you; conflicts with Invincibility |

Relics spawn roughly once a minute with a pity timer (a rare+ relic is forced
after 45 s without one). Amber spawns every 4–7 s in seeded patterns (jump
arc, low line, high line, zigzag); each shard is +25 King Score, chained
pickups build a streak bonus, and jumping clear of an obstacle pays a +50
near-miss bonus. The Game Over panel keeps the exact Chrome layout and adds
a 1-bit summary: `AMBER`, `KING`, `SEED` (plus `STREAK` on a good combo).

## Architecture

```
landing.html               Landing page (play links, relic guide, saved records)
index.html                 Chrome offline page shell (rebuilt from Chromium sources)
vendor/dino-game.js        upstream Chromium bundle + the only patch: a small
                           hook block that exposes window.DinoGame and forwards
                           preUpdate / resolveCollision / onGameOver / render
                           to window.__dinoKing when it exists
src/dk/dk.js               Dino King layer (installed only with ?dk=1):
                           canvas gameplay + the title-screen/HUD/touch DOM UI
src/dk/lib/abilities.js    data-driven ability schema + stack rules
src/dk/lib/collision.js    authoritative hit-resolution priority
src/dk/lib/pixel.js        1-bit drawing helpers (sprite digits mirror DistanceMeter)
src/dk/lib/rng.js          seeded RNG streams (obstacle-agnostic, relic, ambient)
src/dk/lib/store.js        versioned localStorage save
tools/extract.py           rebuilds index.html / bundle / assets from the mirror
tools/smoke.js             Electron smoke + parity test
```

`?dk=0` or `?classic=1` guarantees the stock game: `src/dk/dk.js` exits early
and never defines `window.__dinoKing`.

## Parity + smoke test

`tools/smoke.js` runs the real game inside a real Chromium (Electron):

```bash
npm install
npm run smoke              # xvfb-run -a electron tools/smoke.js
```

Checks (all must pass):

1. idle canvas of `?classic=1` is pixel-sampled-identical (≤1% tolerance,
   absorbs randomized blink timing) to `vendor/chrome-dino-baseline.html`;
2. classic/default pages never define `window.__dinoKing`;
3. Space starts runs on both classic and dk pages;
4. `?dk=1` shows the landing overlay, Space dismisses it and starts the run,
   debug keys grant all eight abilities with their conflict rules, pause
   toggles, pickups spawn, state advances, and the run stays alive under
   Invincibility, with no console errors;
5. `landing.html` renders its headline and play links cleanly.

CI (`.github/workflows/build.yml`) runs the smoke test on every push, then
builds the Windows installers; tagged commits publish the exes as a release.

## Licenses

- `vendor/dino-game.js`, `index.html`, `assets/*`, `vendor/chrome-dino-baseline.html`:
  Chromium code/assets, BSD-3-Clause, © The Chromium Authors
  (see `vendor/THIRD-PARTY-NOTICES`).
- Everything in `src/dk/`, `main.js`, tooling: MIT, © Dino King contributors.

The exe is unsigned; Windows SmartScreen may show "More info → Run anyway"
until the project is signed or has established reputation.
