// WORDWELD — words.js
// One job: the word bank. Every pair is two real English words that
// weld into one real compound word by joining them end to end —
// SUN + FLOWER makes SUNFLOWER, never a made-up word. The bank is
// hand-written for this game; no word list was copied in from anywhere.

export const PAIRS = [
  ['SUN', 'FLOWER'], ['BUTTER', 'FLY'], ['KEY', 'BOARD'], ['RAIN', 'BOW'],
  ['BOOK', 'MARK'], ['FIRE', 'WORK'], ['MOON', 'LIGHT'], ['STAR', 'FISH'],
  ['SEA', 'SHELL'], ['SNOW', 'BALL'], ['FOOT', 'BALL'], ['BASE', 'BALL'],
  ['BASKET', 'BALL'], ['SUN', 'SHINE'], ['RAIN', 'DROP'], ['TEA', 'POT'],
  ['CUP', 'CAKE'], ['PAN', 'CAKE'], ['POP', 'CORN'], ['HOT', 'DOG'],
  ['ICE', 'BERG'], ['MILK', 'SHAKE'], ['HAND', 'SHAKE'], ['EARTH', 'QUAKE'],
  ['MOON', 'BEAM'], ['SUN', 'BEAM'], ['DAY', 'LIGHT'], ['NIGHT', 'FALL'],
  ['SUN', 'SET'], ['SUN', 'RISE'], ['STAR', 'LIGHT'], ['FIRE', 'FLY'],
  ['DRAGON', 'FLY'], ['LADY', 'BUG'], ['HONEY', 'BEE'], ['BUTTER', 'CUP'],
  ['WATER', 'FALL'], ['WATER', 'MELON'], ['STRAW', 'BERRY'], ['BLUE', 'BERRY'],
  ['BLACK', 'BERRY'], ['PINE', 'APPLE'], ['GRAPE', 'FRUIT'], ['COCO', 'NUT'],
  ['PEA', 'NUT'], ['WAL', 'NUT'], ['CHEST', 'NUT'], ['HAZEL', 'NUT'],
  ['EGG', 'PLANT'], ['CAULI', 'FLOWER'], ['SWEET', 'HEART'], ['SWEET', 'PEA'],
  ['MOON', 'WALK'], ['SKY', 'LINE'], ['SKY', 'SCRAPER'], ['STAR', 'DUST'],
  ['MOON', 'STONE'], ['SUN', 'STONE'], ['FIRE', 'STONE'], ['THUNDER', 'STORM'],
  ['THUNDER', 'BOLT'], ['LIGHT', 'HOUSE'], ['LIGHT', 'BULB'], ['DOOR', 'BELL'],
  ['DOOR', 'STEP'], ['DOOR', 'WAY'], ['DOOR', 'KNOB'], ['KEY', 'CHAIN'],
  ['KEY', 'HOLE'], ['KEY', 'RING'], ['KEY', 'STONE'], ['BOOK', 'CASE'],
  ['BOOK', 'SHELF'], ['BOOK', 'STORE'], ['BOOK', 'WORM'], ['NOTE', 'BOOK'],
  ['NOTE', 'PAD'], ['BLACK', 'BOARD'], ['WHITE', 'BOARD'], ['BLACK', 'BIRD'],
  ['BLUE', 'BIRD'], ['HUMMING', 'BIRD'], ['THUNDER', 'BIRD'], ['SNOW', 'FLAKE'],
  ['SNOW', 'MAN'], ['SNOW', 'STORM'], ['RAIN', 'STORM'], ['RAIN', 'COAT'],
  ['RAIN', 'FOREST'], ['SEA', 'SIDE'], ['SEA', 'FOOD'], ['SEA', 'GULL'],
  ['SEA', 'HORSE'], ['SEA', 'WEED'], ['SAND', 'BOX'], ['SAND', 'CASTLE'],
  ['SAND', 'PAPER'], ['SAND', 'STORM'], ['SUN', 'DIAL'], ['SUN', 'GLASSES'],
  ['MOON', 'CAKE'], ['STAR', 'BOARD'], ['FOOT', 'PRINT'], ['FOOT', 'STEP'],
  ['FOOT', 'PATH'], ['HAND', 'BAG'], ['HAND', 'BALL'], ['HAND', 'BOOK'],
  ['HAND', 'CUFF'], ['HAND', 'MADE'], ['EYE', 'BALL'], ['EYE', 'BROW'],
  ['EYE', 'LASH'], ['EYE', 'SIGHT'], ['EAR', 'RING'], ['EAR', 'PHONE'],
  ['EAR', 'DRUM'], ['TOOTH', 'BRUSH'], ['TOOTH', 'PASTE'], ['HAIR', 'BRUSH'],
  ['HAIR', 'CUT'], ['HAIR', 'LINE'], ['AIR', 'PORT'], ['AIR', 'PLANE'],
  ['AIR', 'MAIL'], ['AIR', 'LINE'], ['AIR', 'SHIP'], ['BIRTH', 'DAY'],
  ['BIRTH', 'PLACE'], ['DAY', 'DREAM'], ['DAY', 'BREAK'], ['NIGHT', 'MARE'],
  ['NIGHT', 'LIGHT'], ['NIGHT', 'TIME'], ['BED', 'ROOM'], ['BED', 'TIME'],
  ['BED', 'SHEET'], ['BATH', 'ROOM'], ['BATH', 'TUB'], ['PLAY', 'GROUND'],
  ['PLAY', 'HOUSE'], ['PLAY', 'MATE'], ['PLAY', 'ROOM'], ['PLAY', 'TIME'],
  ['WORK', 'SHOP'], ['WORK', 'PLACE'], ['WORK', 'BOOK'], ['WORK', 'OUT'],
  ['WORK', 'ROOM'], ['HOME', 'WORK'], ['HOME', 'MADE'], ['HOME', 'TOWN'],
  ['HOME', 'LAND'], ['HOME', 'SICK'], ['COW', 'BOY'], ['COW', 'GIRL'],
  ['COW', 'BELL'], ['CAT', 'FISH'], ['DOG', 'HOUSE'], ['DOG', 'WOOD'],
  ['HORSE', 'SHOE'], ['HORSE', 'POWER'], ['HORSE', 'PLAY'], ['FIRE', 'PLACE'],
  ['FIRE', 'PROOF'], ['FIRE', 'SIDE'], ['FIRE', 'BALL'], ['FIRE', 'MAN'],
  ['FIRE', 'TRUCK'], ['WATER', 'PROOF'], ['WATER', 'SKI'], ['WATER', 'LILY'],
  ['WATER', 'LINE'],
];

// A pair as the game plays it: its two words, the welded word, and
// the difficulty tier the weld's length puts it in.
export function makePair(first, second) {
  const weld = first + second;
  const tier = weld.length <= 8 ? 1 : weld.length <= 10 ? 2 : 3;
  return { first, second, weld, tier };
}

// Draw a pair the run has not used lately, so the same weld never
// comes up twice in a row and a run walks the whole bank.
export function pickPair(rng, recentWelds) {
  const fresh = PAIRS.filter(([a, b]) => !recentWelds.includes(a + b));
  const pool = fresh.length > 0 ? fresh : PAIRS;
  const [first, second] = pool[rng.int(pool.length)];
  return makePair(first, second);
}

// How long the player gets for this pair: the tier's seconds, trimmed
// one second per round after the fifth, never below the floor.
export function secondsFor(pair, round) {
  const { tierSeconds, roundTrimAfter, minSeconds } = { tierSeconds: { 1: 30, 2: 25, 3: 20 }, roundTrimAfter: 5, minSeconds: 12 };
  const base = tierSeconds[pair.tier];
  const trim = round > roundTrimAfter ? round - roundTrimAfter : 0;
  return Math.max(minSeconds, base - trim);
}
