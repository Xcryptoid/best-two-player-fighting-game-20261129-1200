// Galebreak — game constants, the move table and the two stage definitions.
// Every number the fight balances on lives here so the rest of the code
// only reads it: reach in pixels, damage in health points, frames at 60fps.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620;
export const GRAVITY = 0.9;
export const WALK_SPEED = 4.2;
export const JUMP_SPEED = -15.5;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_HEALTH = 100;
export const MAX_METER = 100;

// One move entry: how long it winds up (startup), how long it can hit
// (active), how long the fighter is stuck after it (recovery), how far it
// reaches from the fighter's chest, how much damage it does, how much
// meter it builds on a hit, and how many frames the action freezes on a
// connect (hit-stop). Chip is the damage a blocked hit still deals.
export const MOVES = {
  jab:      { startup: 4,  active: 4,  recovery: 8,  reach: 78,  damage: 4,  meter: 6,  hitstop: 3, chip: 1, launch: 0,  air: false },
  heavy:    { startup: 10, active: 5,  recovery: 16, reach: 102, damage: 9,  meter: 9,  hitstop: 5, chip: 1, launch: 0,  air: false },
  launcher: { startup: 8,  active: 6,  recovery: 18, reach: 82,  damage: 7,  meter: 9,  hitstop: 5, chip: 1, launch: 15, air: false },
  air:      { startup: 3,  active: 99, recovery: 6,  reach: 86,  damage: 8,  meter: 8,  hitstop: 5, chip: 1, launch: 0,  air: true  },
  special:  { startup: 12, active: 8,  recovery: 20, reach: 158, damage: 14, meter: 0,  hitstop: 8, chip: 3, launch: 8,  air: false, cost: 25 },
  enhanced: { startup: 14, active: 10, recovery: 24, reach: 178, damage: 20, meter: 0,  hitstop: 12, chip: 4, launch: 12, air: false, cost: 100 },
};

// Per-fighter flavour: the same move table, slightly different numbers so
// the match-up reads. Kite is quicker and lighter; Bram hits harder and
// walks slower, with a touch more reach on the heavy.
export const FIGHTERS = {
  kite: {
    name: 'KITE', title: 'the Gale Runner', colour: '#19c2b8', dark: '#0d7d78',
    trim: '#ffe066', walk: 5.0, jump: -16.5, heavyDamage: 8, heavyReach: 96,
    specialName: 'Gale Rush', enhancedName: 'Stormbreak',
  },
  bram: {
    name: 'BRAM', title: 'the Stone Warden', colour: '#e07b39', dark: '#8f4a1d',
    trim: '#ffd9a0', walk: 3.6, jump: -14.5, heavyDamage: 11, heavyReach: 112,
    specialName: 'Quake Slam', enhancedName: 'Mountainfall',
  },
};

// Two stages. Same fighters, different palette and different platform
// layout, so the entry shows variety. Platforms are {x, y, w} ledges the
// fighters can stand on; the ground is always at GROUND_Y.
export const STAGES = [
  {
    name: 'Cliffside Gale', sky: ['#2b1e4f', '#c65d3b', '#f2a65a'],
    sun: { x: 1100, y: 270, r: 62, colour: '#ffd9a0' },
    far: '#5a3a6e', near: '#3a2447', ground: '#4a2c33', groundTop: '#7a4a3a',
    accent: '#19c2b8',
    platforms: [
      { x: 120, y: 470, w: 190 },
      { x: 970, y: 470, w: 190 },
    ],
  },
  {
    name: 'Moonlit Quarry', sky: ['#0b1030', '#1c2a5e', '#3d5a8a'],
    sun: { x: 1080, y: 240, r: 48, colour: '#e8ecff' },
    far: '#1a2348', near: '#121936', ground: '#232a3d', groundTop: '#4a5878',
    accent: '#e07b39',
    platforms: [
      { x: 505, y: 440, w: 270 },
    ],
  },
];

// Keys. Player 1 moves with A/D, jumps with W, blocks by holding S.
// Player 2 moves with the arrow keys and blocks by holding Down.
export const KEYS = {
  p1: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    jab: 'KeyF', heavy: 'KeyG', launcher: 'KeyH', special: 'KeyJ', enhanced: 'KeyK',
  },
  p2: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    jab: 'Comma', heavy: 'Period', launcher: 'Slash', special: 'KeyM', enhanced: 'KeyN',
  },
};
