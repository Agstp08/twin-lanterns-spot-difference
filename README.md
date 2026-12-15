# twin-lanterns-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Agstp08/twin-lanterns-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Agstp08/twin-lanterns-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** — an original spot-the-difference game that plays offline in a desktop browser from its own static files. Two near-identical painted pictures hang side by side under the lanterns; the right-hand one is quietly hiding changes — a repainted boat, a missing cat, a drifting balloon, a sled turned around.

Six scenes (Harbour Dawn, Night Market, Orchard Garden, Clockmaker Workshop, Winter Village, Desert Oasis) carry 5 → 9 differences each, every object painted in code on a canvas — no images, no fonts, no network requests. Click a difference on either picture and it wears a glowing green ring on both; the big counter and progress dots track how many remain. A timer, three lives (wrong clicks cost 5 seconds and a life), three hints that ring one hiding difference, combo scoring, time bonuses and a 1–3 star rating per scene keep the hunt tense. Every sound is synthesized with WebAudio.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in Chrome. To hand the entry in the way the grader reads it:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`, copied from the kit unchanged).

## Controls

- **Mouse:** click a difference on either picture; buttons for Hint and Restart.
- **Keyboard:** arrows/WASD move the aiming ring, Tab switches picture, Enter/Space marks, H hint, R restart, M mute.

## Layout

- `game/index.html` — the page; everything it loads lives under `game/`.
- `game/src/levels.js` — the six scenes as painted-object lists, with each difference declared as one object's change.
- `game/src/painter.js` — canvas painters for every object kind, scene rendering and found/hint rings.
- `game/src/main.js` — game state, HUD with the remaining counter, input, overlays, staged screenshot states (`?shot=cover|harbour|winter|champion`).
- `game/src/audio.js` — synthesized sound effects.
- `screenshots/` — four real renders of the game (mid-hunt cover, first scene, winter scene, champion screen).
- `main.ts` / `serve.ts` — dossier entrypoint and local static server (Node 22).
