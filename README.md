[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![make.fun rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Xcryptoid/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![make.fun reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Xcryptoid/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Ember Clash — a duel on the Lantern Bridge

A complete, original two-player fighting game that runs offline in a desktop
browser from its own files. Sola, the Sun Duelist, meets Umbra, the Dusk
Warden, on a lantern-lit bridge at dusk: two fighters on one screen, health
bars, a round timer, and a round that ends with a K.O. and a winner.

## The fight

- **Jab** — fast, short reach, light damage. The safe poke.
- **Heavy** — slow wind-up, long reach, hard damage and knockback.
- **Ember Lunge** (special) — a forward dash carrying a wide strike; costs
  25 meter, and meter builds on every landed hit.
- **Block** — hold to cut any blow to chip damage, with a visible shield arc.
- **Jump** — hop the bridge and strike from the air.

Hits freeze the action for a few frames (hit-stop), heavy blows shake the
screen, and every connect bursts into sparks with a floating damage number.
The first fighter to empty the other's health bar wins the round; if the
60-second timer runs out, the healthier fighter takes it. Press R for a
rematch.

## Controls

- **Player 1 (Sola):** A/D move · W jump · S block · F jab · G heavy · H lunge
- **Player 2 (Umbra):** ←/→ move · ↑ jump · ↓ block · K jab · L heavy · ; lunge

## Play it

Serve `game/` with any static server — `node serve.ts` opens it at
http://localhost:8080 — and open `game/index.html` in desktop Chrome. No
network request is made: every file the game loads lives under `game/`, and
every sound is synthesized live with WebAudio.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored library.
- `game/index.html` — the page shell.
- `game/src/config.js` — arena, fighters, moves and stage palette.
- `game/src/input.js` — keyboard state and per-player intents.
- `game/src/fighter.js` — a fighter's state machine (idle, walk, jump,
  attack, block, hit, down).
- `game/src/physics.js` — body separation, facing, and hit resolution.
- `game/src/effects.js` — hit sparks, screen shake, hit-stop, damage numbers.
- `game/src/audio.js` — synthesized WebAudio sound effects.
- `game/src/render.js` — the dusk stage, the fighters' procedural art, the HUD.
- `game/src/game.js` — the match: phases, timer, K.O., screenshot staging.
- `game/src/main.js` — bootstrap and the 60fps loop.
- `screenshots/` — four real renders of the game's own code.

Built for the make.fun bounty
[Make the best two-player fighting game](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
