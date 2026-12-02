// WORDWELD — player.js
// One job: what the player's typing does — letters in, backspace out,
// the hint, and the Enter that strikes the weld. It changes the run's
// numbers and asks the sound module to answer, but it draws nothing.

import { TUNING } from './config.js';
import { isWeld, missReason, seamIndices, weldPoints } from './weld.js';
import { setFeedback } from './feedback.js';
import { burstSparks, addFloat } from './fx.js';
import { loseRivet } from './round.js';

export function typeLetter(state, letter) {
  if (state.mode !== 'playing') return;
  const clean = letter.toUpperCase();
  if (!/^[A-Z]$/.test(clean)) return;
  if (state.typed.length >= state.pair.weld.length + 4) return;
  state.typed += clean;
}

export function eraseLetter(state) {
  if (state.mode !== 'playing') return;
  state.typed = state.typed.slice(0, -1);
}

// The hint peeks the seam: the two join letters appear dimmed in the
// answer slots, and it costs points — never free, never a full answer.
export function useHint(state, sfx) {
  if (state.mode !== 'playing' || state.hintShown) return;
  state.hintShown = true;
  state.score = Math.max(0, state.score - TUNING.hintCost);
  const [a, b] = seamIndices(state.pair);
  setFeedback(state, `Hint: the seam is ${state.pair.weld[a]} … ${state.pair.weld[b]} (−${TUNING.hintCost})`, '#ffd23f');
  if (sfx) sfx.hint();
}

// Enter strikes the weld. A real weld scores, lights the seam gold,
// throws sparks and raises the chain; anything else costs a rivet
// and says why.
export function submitGuess(state, sfx) {
  if (state.mode !== 'playing') return;
  const typed = state.typed.toUpperCase();
  if (!isWeld(typed, state.pair)) {
    if (sfx) sfx.miss();
    loseRivet(state, missReason(typed, state.pair));
    return;
  }
  const chain = state.chain;
  const points = weldPoints(state.pair, chain);
  state.score += points;
  state.welds += 1;
  if (state.pair.weld.length > state.longest) {
    state.longest = state.pair.weld.length;
    state.longestWord = state.pair.weld;
  }
  state.chain = Math.min(TUNING.maxChain, state.chain + 1);
  if (state.chain > state.bestChain) state.bestChain = state.chain;
  state.seamGlow = 1;
  state.typed = state.pair.weld;
  const cx = 640;
  burstSparks(state.fx, cx, 300, 26, '#ffd23f');
  burstSparks(state.fx, cx, 300, 12, '#ff6b2c');
  addFloat(state.fx, cx, 400, `+${points}  x${chain}`, '#ffd23f', 26);
  setFeedback(state, `${state.pair.weld} welded! Chain x${state.chain}`, '#4ade80');
  if (sfx) sfx.weld(chain);
  state.round += 1;
  // The next pair is dealt after a short beat so the seam glow and
  // the sparks are seen; main.js holds the deal until the glow fades.
  state.pendingDeal = 0.7;
}
