// WORDWELD — main.js
// One job: the game itself — state, the fixed-step loop, and the mode
// machine (title -> howto -> playing -> paused -> over). It wires the
// one-job modules together and owns nothing they own.

import { BASE_SEED, VIEW, LAYOUT, makeRng } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createFx, updateFx, burstSparks } from './fx.js';
import { startRun, dealPair, loseRivet, loadBest } from './round.js';
import { typeLetter, eraseLetter, useHint, submitGuess } from './player.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

function createState(seed) {
  return {
    mode: 'title',
    time: 0,
    rng: makeRng(seed),
    seed,
    fx: createFx(),
    pair: { first: 'SUN', second: 'FLOWER', weld: 'SUNFLOWER', tier: 1 },
    typed: '',
    hintShown: false,
    seamGlow: 0,
    shake: 0,
    pendingDeal: 0,
    score: 0,
    chain: 1,
    bestChain: 1,
    welds: 0,
    longest: 0,
    longestWord: '',
    rivets: 3,
    round: 1,
    timer: 30,
    timerMax: 30,
    feedback: { text: '', color: '#9fb0c3', until: 0 },
    best: loadBest(),
    gamesPlayed: 0,
    recentWelds: [],
    overReason: '',
    ambientTimer: 0,
  };
}

function inside(click, box) {
  return click.x >= box.x && click.x <= box.x + box.w && click.y >= box.y && click.y <= box.y + box.h;
}

export function boot() {
  const canvas = document.getElementById('game');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const audio = createAudio();

  const params = new URLSearchParams(window.location.search);
  const shotName = params.get('shot');
  const seedParam = Number(params.get('seed') || 1) || 1;

  const state = createState(BASE_SEED + seedParam);

  if (shotName) {
    // Staged screenshot: build the scene, settle the sparks and
    // floats a few fixed steps so they sit naturally, render once,
    // and freeze — no loop, no clock.
    applyShot(state, shotName);
    state.time = 12.4;
    for (let i = 0; i < 24; i++) updateFx(state.fx, 1 / 60);
    render(ctx, state);
    document.title = `WORDWELD — shot ${shotName}`;
    return;
  }

  // Live play: a fixed-step accumulator, so the simulation advances
  // in 1/60 s slices whatever the display refresh is.
  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 60;

  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    acc += dt;

    while (acc >= STEP) {
      acc -= STEP;
      state.time += STEP;
      updateFx(state.fx, STEP);
      if (state.seamGlow > 0) state.seamGlow = Math.max(0, state.seamGlow - STEP * 1.4);
      if (state.shake > 0) state.shake = Math.max(0, state.shake - STEP * 2.2);

      // Clicks: hint and new-run buttons in play, anywhere to start
      // on the title and end screens.
      for (const click of input.consumeClicks()) {
        audio.unlock();
        if (state.mode === 'playing' && inside(click, LAYOUT.hintButton)) useHint(state, audio);
        else if (state.mode === 'playing' && inside(click, LAYOUT.newButton)) startRun(state);
        else if (state.mode === 'title' || state.mode === 'over') startRun(state);
      }

      // Letters arrive in order, however fast they are typed.
      for (const letter of input.consumeLetters()) {
        if (state.mode === 'playing') typeLetter(state, letter);
      }

      if (state.mode === 'title') {
        // The forge stays alive behind the logo: slow sparks.
        state.ambientTimer -= STEP;
        if (state.ambientTimer <= 0) {
          state.ambientTimer = 0.7;
          burstSparks(state.fx, 200 + state.rng.next() * 880, 620, 3, '#ffb02e');
        }
        if (input.wasPressed('enter', ' ')) { audio.unlock(); startRun(state); }
        else if (input.wasPressed('h')) { state.mode = 'howto'; }
      } else if (state.mode === 'howto') {
        if (input.wasPressed('enter', ' ', 'escape')) { audio.unlock(); startRun(state); }
        else if (input.wasPressed('h')) { state.mode = 'title'; }
      } else if (state.mode === 'playing') {
        // The beat after a weld lands: let the seam glow be seen,
        // then deal the next pair.
        if (state.pendingDeal > 0) {
          state.pendingDeal -= STEP;
          if (state.pendingDeal <= 0) dealPair(state);
        } else {
          state.timer -= STEP;
          if (state.timer <= 0) {
            audio.miss();
            loseRivet(state, 'Time ran out — the weld cooled');
          }
        }
        if (input.wasPressed('enter')) submitGuess(state, audio);
        else if (input.wasPressed('backspace')) eraseLetter(state);
        else if (input.wasPressed('h')) useHint(state, audio);
        else if (input.wasPressed('p', 'escape')) state.mode = 'paused';
      } else if (state.mode === 'paused') {
        if (input.wasPressed('p', 'escape')) state.mode = 'playing';
      } else if (state.mode === 'over') {
        if (input.wasPressed('enter', ' ')) { audio.unlock(); startRun(state); }
      }

      // Instant restart from anywhere but the title screen.
      if (input.wasPressed('r') && state.mode !== 'title') { audio.unlock(); startRun(state); }
      if (input.wasPressed('n') && state.mode !== 'title') { audio.unlock(); startRun(state); }

      input.endFrame();
    }

    render(ctx, state);
  }

  requestAnimationFrame(frame);
}

boot();
