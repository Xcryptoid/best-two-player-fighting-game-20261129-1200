# Galebreak — Kite vs Bram

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![make.fun rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Xcryptoid/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![make.fun reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Xcryptoid/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Galebreak** is a complete two-player fighting game that plays offline in a
desktop browser from its own files. Kite the Gale Runner (teal, fast) duels
Bram the Stone Warden (ochre, heavy) in a best-of-3 match — first to 2 rounds
— across two stages: the sunset Cliffside Gale and the night-time Moonlit
Quarry.

## Moves

Each fighter has six moves with distinct reach and recovery:

- **Jab** — fast, short reach, 4 damage
- **Heavy** — slower, long reach, 8–11 damage
- **Launcher** — an uppercut that lifts the opponent off the ground
- **Air attack** — press jab in the air for a diving strike
- **Special** — costs 25 meter, long reach, 14 damage
- **Enhanced special** — costs a full meter bar, 20 damage, screen flash and
  a shockwave ring

Blocking (hold S / Down) stops a hit but still takes chip damage and builds
the defender's meter, so turtling is safe but never free. Hits freeze the
action for a few frames, throw sparks and floating damage numbers, and build
meter for the attacker.

## Controls

- **Player 1:** A/D move, W jump, S block, F jab, G heavy, H launcher,
  J special, K enhanced (full meter)
- **Player 2:** Arrow keys move, Down block, `,` jab, `.` heavy, `/`
  launcher, M special, N enhanced (full meter)
- **1 / 2** on the title screen picks the stage; **R** rematches after the
  match ends; **Enter** starts the fight.

## Play

Open `game/index.html` in a desktop browser, or serve `game/` with
`node serve.ts` and open http://localhost:8080. All art is procedural
canvas drawing and all sound is synthesized WebAudio — no network loads,
no external assets, fully original characters, names and stages.
