// WORDWELD — config.js
// One job: tuning, palette, layout constants and the seeded RNG.
// Nothing here reads the clock or the network; every run of the game
// that starts from the same seed plays the same pairs in the same order.

export const VIEW = { width: 1280, height: 720 };

export const BASE_SEED = 20261203;

export const COLORS = {
  steel: '#1b212b',
  steelDark: '#11151d',
  steelLight: '#2b3442',
  steelEdge: '#4a5a70',
  molten: '#ffb02e',
  gold: '#ffd23f',
  ember: '#ff6b2c',
  ice: '#7fe3ff',
  ink: '#eef3f8',
  dim: '#9fb0c3',
  good: '#4ade80',
  bad: '#ff5d5d',
  anvil: '#39465a',
};

// Rivets are the game's lives. The timer, the hint price and the
// difficulty ramp all live here so balancing is a one-file change.
export const TUNING = {
  startRivets: 3,
  hintCost: 15,
  pointsPerLetter: 10,
  maxChain: 9,
  // Seconds on the clock per tier: short words are relaxed, long
  // welds are a race. Every round after the fifth trims a second.
  tierSeconds: { 1: 30, 2: 25, 3: 20 },
  roundTrimAfter: 5,
  minSeconds: 12,
};

// The seeded RNG (mulberry32). One instance per run, fed only by the
// run's seed, so the build path never touches the wall clock or the
// unseeded random source.
export function makeRng(seed) {
  let a = seed >>> 0;
  return {
    next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(max) {
      return Math.floor(this.next() * max);
    },
    pick(list) {
      return list[this.int(list.length)];
    },
  };
}

export function clamp(value, low, high) {
  return value < low ? low : value > high ? value : value;
}

// Layout of the two word tiles and the answer slots, shared by the
// renderer and the click handling so they can never drift apart.
export const LAYOUT = {
  tileY: 218,
  tileHeight: 150,
  leftTile: { x: 90, y: 218, w: 470, h: 150 },
  rightTile: { x: 720, y: 218, w: 470, h: 150 },
  weldX: 560,
  weldY: 218,
  weldW: 160,
  weldH: 150,
  answerY: 430,
  slotH: 84,
  hintButton: { x: 1040, y: 560, w: 150, h: 52 },
  newButton: { x: 90, y: 560, w: 150, h: 52 },
};
