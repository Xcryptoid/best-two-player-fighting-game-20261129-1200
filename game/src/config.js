// EMBER CLASH — config.js
// Every number the fight runs on lives here: the arena, the two fighters,
// and each move's startup / active / recovery / reach / damage. Nothing in
// here is a copy of another game; the fighters, stage and moves are original.

export const ARENA = {
  width: 1280,
  height: 720,
  groundY: 600, // top of the bridge planks
  leftWall: 70, // how far a fighter may walk left
  rightWall: 1210, // how far a fighter may walk right
  gravity: 0.9, // pixels per frame squared
  roundSeconds: 60,
};

export const FIGHTERS = [
  {
    id: 'sola',
    name: 'SOLA',
    title: 'the Sun Duelist',
    // Slim, gold-and-orange duelist: fast feet, quick blade, lighter hits.
    body: '#f2a541',
    dark: '#b96a1b',
    light: '#ffd98a',
    accent: '#fff3c4',
    height: 132,
    width: 46,
    walkSpeed: 4.6,
    jumpSpeed: -16.5,
    health: 100,
    meterGain: 9, // meter gained per landed hit
  },
  {
    id: 'umbra',
    name: 'UMBRA',
    title: 'the Dusk Warden',
    // Broad, violet warden: slow feet, heavy gauntlet, harder hits.
    body: '#7b5cff',
    dark: '#4530a8',
    light: '#b9a5ff',
    accent: '#d9ccff',
    height: 148,
    width: 58,
    walkSpeed: 3.1,
    jumpSpeed: -15.0,
    health: 100,
    meterGain: 7,
  },
];

// Move table: frames at 60fps. startup = frames before the hit lands,
// active = frames the hitbox is live, recovery = frames before the fighter
// can act again, reach = hitbox length in pixels past the fighter's front,
// damage = health lost on a clean hit, chip = damage through a block.
export const MOVES = {
  jab: {
    startup: 4, active: 3, recovery: 8,
    reach: 78, damage: 5, chip: 1, knockback: 3,
    hitStop: 4, shake: 0, meterCost: 0,
  },
  heavy: {
    startup: 13, active: 4, recovery: 20,
    reach: 118, damage: 12, chip: 2, knockback: 9,
    hitStop: 8, shake: 7, meterCost: 0,
  },
  special: {
    // Ember Lunge: a forward dash carrying a wide strike. Costs meter.
    startup: 9, active: 5, recovery: 16,
    reach: 150, damage: 9, chip: 2, knockback: 7,
    hitStop: 6, shake: 5, meterCost: 25, lunge: 9,
  },
};

export const BLOCK = {
  chipMultiplier: 1, // chip damage is the move's chip value, never scaled
  pushback: 2,
};

export const CONTROLS = [
  {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    jab: 'KeyF', heavy: 'KeyG', special: 'KeyH',
    label: 'P1  A/D move · W jump · S block · F jab · G heavy · H lunge',
  },
  {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    jab: 'KeyK', heavy: 'KeyL', special: 'Semicolon',
    label: 'P2  ←/→ move · ↑ jump · ↓ block · K jab · L heavy · ; lunge',
  },
];

export const STAGE = {
  name: 'The Lantern Bridge',
  // Dusk palette for the bridge at sunset: the stage never fights the sprites.
  skyTop: '#2b1d4e',
  skyMid: '#7a3b5e',
  skyLow: '#e8804f',
  sunColor: '#ffd166',
  mountainFar: '#4a2d63',
  mountainNear: '#33204a',
  plank: '#6b4a2f',
  plankDark: '#4a2f1d',
  rope: '#c9a86a',
  lanternGlow: '#ffb347',
};
