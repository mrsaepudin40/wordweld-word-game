// WORDWELD — shots.js
// One job: the four staged screenshot scenes. Each one builds a real
// game state and lets the normal render code draw it, so every
// screenshot is a true render of the game's own code — never edited,
// composited or borrowed. Used via ?shot=<name>&seed=<n>.

import { makePair } from './words.js';
import { burstSparks, addFloat } from './fx.js';
import { setFeedback } from './feedback.js';

export const SHOTS = {
  // Cover: mid-play, SUN + FLOWER welded into SUNFLOWER, seam gold,
  // score 120, chain x4, 3 rivets, timer running, how-to strip below.
  weld(state) {
    state.mode = 'playing';
    state.pair = makePair('SUN', 'FLOWER');
    state.typed = 'SUNFLOWER';
    state.score = 120;
    state.best = 512;
    state.chain = 4;
    state.bestChain = 4;
    state.welds = 4;
    state.longest = 9;
    state.longestWord = 'SUNFLOWER';
    state.rivets = 3;
    state.round = 5;
    state.timerMax = 30;
    state.timer = 18;
    state.seamGlow = 1;
    state.hintShown = false;
    setFeedback(state, 'SUNFLOWER welded! Chain x4', '#4ade80');
    burstSparks(state.fx, 640, 300, 26, '#ffd23f');
    burstSparks(state.fx, 640, 300, 12, '#ff6b2c');
    addFloat(state.fx, 640, 400, '+120  x4', '#ffd23f', 26);
  },

  // How-to-play: the rules, the controls and the worked example.
  howto(state) {
    state.mode = 'howto';
    state.best = 512;
  },

  // Long-chain moment: KEY + BOARD welded, chain x7, big bonus,
  // timer nearly out, 2 rivets left.
  chain(state) {
    state.mode = 'playing';
    state.pair = makePair('KEY', 'BOARD');
    state.typed = 'KEYBOARD';
    state.score = 412;
    state.best = 512;
    state.chain = 7;
    state.bestChain = 7;
    state.welds = 11;
    state.longest = 9;
    state.longestWord = 'SUNFLOWER';
    state.rivets = 2;
    state.round = 12;
    state.timerMax = 20;
    state.timer = 4;
    state.seamGlow = 1;
    setFeedback(state, 'KEYBOARD welded! Chain x7', '#4ade80');
    burstSparks(state.fx, 640, 300, 30, '#ffd23f');
    burstSparks(state.fx, 500, 260, 14, '#ff6b2c');
    burstSparks(state.fx, 780, 260, 14, '#7fe3ff');
    addFloat(state.fx, 640, 400, '+63  x7', '#ffd23f', 28);
  },

  // End of run: the banner with welds, longest weld, best chain.
  end(state) {
    state.mode = 'over';
    state.score = 412;
    state.welds = 14;
    state.longest = 9;
    state.longestWord = 'SUNFLOWER';
    state.bestChain = 6;
    state.best = 512;
    state.rivets = 0;
    state.round = 15;
    state.timerMax = 20;
    state.timer = 0;
    state.overReason = 'Out of rivets — the forge went cold';
  },
};

export function applyShot(state, name) {
  const shot = SHOTS[name] || SHOTS.weld;
  shot(state);
  return name in SHOTS ? name : 'weld';
}
