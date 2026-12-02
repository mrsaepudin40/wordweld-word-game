// WORDWELD — weld.js
// One job: the weld itself — where the two words join, whether a typed
// word is the real weld, and what a weld is worth. The seam is the
// join: the last letter of the first word and the first letter of the
// second. Those two letters glow gold when a weld lands, and they are
// what a hint reveals.

import { TUNING } from './config.js';

// The two letter positions in the welded word that straddle the join.
export function seamIndices(pair) {
  return [pair.first.length - 1, pair.first.length];
}

// The typed word, cleaned up, against the pair's real welded word.
export function isWeld(typed, pair) {
  return typed.trim().toUpperCase() === pair.weld;
}

// A weld pays its length times the chain it lands on: a long word on
// a hot chain is the big score, a short safe weld is the small one.
export function weldPoints(pair, chain) {
  const mult = Math.max(1, Math.min(TUNING.maxChain, chain));
  return pair.weld.length * TUNING.pointsPerLetter * mult;
}

// Why a guess failed, in words the player can act on — never just a
// red flash with no reason.
export function missReason(typed, pair) {
  if (typed.length === 0) return 'Type the welded word first';
  if (typed.length < pair.weld.length) return 'Too short — the weld needs every letter';
  if (typed.length > pair.weld.length) return 'Too long — the weld is one word';
  return 'Not a real weld — try again';
}
