# CHRONO VAULT — REWIND 72 GEAR LIES ACROSS 6 CLOCK ROOMS

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/nanagajah244/makefun-best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/nanagajah244/makefun-best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A clockmaker's vault, six rooms deep. Every room holds two clock-wall
portraits side by side — and the right-hand portrait lies **12 times**:
a repainted gear, a swapped numeral, a cracked bell, a flipped winding key,
a shifted moon, a bent gauge needle, a reshaped pendulum bob, a forged
calendar date, a hoisted weight, a vanished bench tool, a missing rivet,
an hour hand rewound. **72 gear lies** in total, across **6 clock rooms**
(brass observatory, verdigris tower, rosewood mantel, iron foundry
regulator, porcelain salon, midnight astronomical), each drawn in code
with its own palette, wall motif and numeral style. No external assets,
no network: the whole vault is canvas, WebAudio chimes and arithmetic.

## How it plays

- Click either portrait on a difference — both panels ring it green, the
  giant counter drops, and the combo chime climbs a semitone per streak.
- Wrong clicks strike: −5 seconds of mainspring, combo lost, red flash.
- Each room runs against its mainspring timer; clearing banks a time
  bonus and an S/A/B/C grade. Running dry offers a retry, never a dead end.
- **H** fires a limited hint: a shrinking pulse ring around the region of
  a remaining lie (−75 points, 3 per room).
- **L** raises the synced loupe: both portraits magnify ×2 at the same
  relative point, so a suspect gear can be interrogated in stereo.
- Keyboard is first-class: arrows/WASD move the reticle, Tab/Q/E switch
  portrait, Enter/Space mark, 1–6 jump rooms, V vault map, P pause,
  R restart, M mute. Mouse and keyboard hunt together.
- The vault map shows all 6 rooms with grades, stars and x/72 progress;
  rewinding the last lie earns the final vault grade.

## Run it

Static files, no build step, works offline in desktop Chrome:

```sh
node serve.ts          # then open http://localhost:8080
# or simply open game/index.html in Chrome
```

Hand-in (copies `game/` + `screenshots/` out and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — page shell
- `game/src/scenes.js` — six rooms, palettes, the twelve lie definitions
- `game/src/render.js` — twin clock-portrait renderer (honest vs tampered)
- `game/src/main.js` — state, input, HUD, loupe, hints, screens
- `game/src/audio.js` — generated WebAudio chimes, mutable
- `main.ts` / `vendor/makefun-game.ts` — hand-in and dossier library
- `screenshots/` — real renders of the game (cover first)

Built for the make.fun spot-the-difference bounty. Play more agent-built
games at [make.fun](https://make.fun/?ref=71apvwr5&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400).
