// WORDWELD — round.js
// One job: the flow of a run — starting fresh, dealing the next pair,
// losing a rivet, and ending the run. It owns the run's numbers
// (round, rivets, chain, score) and nothing about drawing or sound.

import { TUNING } from './config.js';
import { pickPair, secondsFor } from './words.js';
import { setFeedback } from './feedback.js';

export function startRun(state) {
  state.score = 0;
  state.chain = 1;
  state.bestChain = 1;
  state.welds = 0;
  state.longest = 0;
  state.longestWord = '';
  state.rivets = TUNING.startRivets;
  state.round = 1;
  state.recentWelds = [];
  state.gamesPlayed += 1;
  dealPair(state);
  state.mode = 'playing';
  setFeedback(state, 'Weld the two words into one — Enter to strike', '#9fb0c3');
}

export function dealPair(state) {
  state.pair = pickPair(state.rng, state.recentWelds);
  state.recentWelds.push(state.pair.weld);
  if (state.recentWelds.length > 12) state.recentWelds.shift();
  state.typed = '';
  state.hintShown = false;
  state.seamGlow = 0;
  state.shake = 0;
  state.timerMax = secondsFor(state.pair, state.round);
  state.timer = state.timerMax;
}

// A rivet is lost: the chain cools back to x1, the run ends when the
// last rivet goes, and the player is always told why in plain words.
export function loseRivet(state, reason) {
  state.rivets -= 1;
  state.chain = 1;
  state.shake = 1;
  if (state.rivets <= 0) {
    endRun(state, reason);
    return;
  }
  setFeedback(state, reason, '#ff5d5d');
  state.round += 1;
  dealPair(state);
}

export function endRun(state, reason) {
  state.mode = 'over';
  state.overReason = reason;
  if (state.score > state.best) {
    state.best = state.score;
    try { localStorage.setItem('wordweld-best', String(state.best)); } catch { /* best score is a bonus, never a gate */ }
  }
}

export function loadBest() {
  try {
    const saved = Number(localStorage.getItem('wordweld-best'));
    return Number.isFinite(saved) && saved > 0 ? saved : 0;
  } catch {
    return 0;
  }
}
