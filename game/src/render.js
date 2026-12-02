// WORDWELD — render.js
// One job: everything the player sees. The forge background, the two
// word tiles in huge letters, the answer slots with the gold seam,
// the buttons, the title / how-to / pause / end screens. It reads the
// state and draws it; it never changes a number.

import { COLORS, LAYOUT, VIEW } from './config.js';
import { seamIndices } from './weld.js';
import { drawHud } from './hud.js';
import { drawFx } from './fx.js';
import { feedbackText } from './feedback.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, COLORS.steel);
  grad.addColorStop(1, COLORS.steelDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Rivet dots along the forge floor.
  ctx.fillStyle = '#232c3a';
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.arc(40 + i * 80, 692, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The anvil the words sit on: a dark slab with a molten edge.
  ctx.fillStyle = COLORS.anvil;
  rr(ctx, 60, 636, 1160, 34, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.molten;
  ctx.fillRect(60, 636, 1160, 3);
  void state;
}

function drawWordTile(ctx, tile, word, glow) {
  ctx.save();
  ctx.fillStyle = COLORS.steelLight;
  rr(ctx, tile.x, tile.y, tile.w, tile.h, 14);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = glow ? COLORS.gold : COLORS.steelEdge;
  ctx.stroke();
  if (glow) {
    ctx.shadowColor = COLORS.gold;
    ctx.shadowBlur = 26;
    ctx.strokeStyle = COLORS.gold;
    rr(ctx, tile.x, tile.y, tile.w, tile.h, 14);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  ctx.fillStyle = COLORS.ink;
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(word, tile.x + tile.w / 2, tile.y + tile.h / 2 + 4);
  ctx.restore();
}

function drawWeldMark(ctx) {
  const { weldX, weldY, weldW, weldH } = LAYOUT;
  ctx.save();
  ctx.fillStyle = '#2b2113';
  rr(ctx, weldX, weldY, weldW, weldH, 14);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 84px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('+', weldX + weldW / 2, weldY + weldH / 2 + 4);
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('WELD', weldX + weldW / 2, weldY + weldH - 22);
  ctx.restore();
}

function drawAnswer(ctx, state) {
  const pair = state.pair;
  const weld = pair.weld;
  const shown = Math.max(weld.length, state.typed.length);
  const slotW = 54;
  const gap = 8;
  const total = shown * slotW + (shown - 1) * gap;
  const startX = (VIEW.width - total) / 2;
  const y = LAYOUT.answerY;
  const seam = seamIndices(pair);
  const shakeX = state.shake > 0 ? Math.sin(state.time * 55) * 7 * state.shake : 0;

  ctx.save();
  ctx.translate(shakeX, 0);
  for (let i = 0; i < shown; i++) {
    const x = startX + i * (slotW + gap);
    const isSeam = seam.includes(i);
    const typedChar = state.typed[i] || '';
    const hintChar = state.hintShown && isSeam && !typedChar ? weld[i] : '';
    const glow = state.seamGlow > 0 && isSeam;
    ctx.fillStyle = glow ? '#4a3605' : COLORS.steelLight;
    rr(ctx, x, y, slotW, LAYOUT.slotH, 10);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = glow ? COLORS.gold : COLORS.steelEdge;
    ctx.stroke();
    if (glow) {
      ctx.shadowColor = COLORS.gold;
      ctx.shadowBlur = 18;
      ctx.strokeStyle = COLORS.gold;
      rr(ctx, x, y, slotW, LAYOUT.slotH, 10);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    const ch = typedChar || hintChar;
    if (ch) {
      ctx.fillStyle = glow ? COLORS.gold : hintChar ? '#8a6d1f' : COLORS.ink;
      ctx.font = '800 44px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, x + slotW / 2, y + LAYOUT.slotH / 2 + 2);
    }
  }
  // The seam line: a gold cut between the two join letters.
  const seamX = startX + seam[1] * (slotW + gap) - gap / 2;
  ctx.strokeStyle = state.seamGlow > 0 ? COLORS.gold : '#5a4a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(seamX, y - 12);
  ctx.lineTo(seamX, y + LAYOUT.slotH + 12);
  ctx.stroke();
  ctx.restore();

  // Feedback line under the slots, in words.
  const fb = feedbackText(state);
  ctx.fillStyle = fb.color;
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fb.text, VIEW.width / 2, y + LAYOUT.slotH + 34);
}

function drawButtons(ctx, state) {
  const hint = LAYOUT.hintButton;
  ctx.save();
  ctx.fillStyle = state.hintShown ? '#332f22' : '#3d2f08';
  rr(ctx, hint.x, hint.y, hint.w, hint.h, 10);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.hintShown ? 'HINT USED' : 'HINT  (H)  −15', hint.x + hint.w / 2, hint.y + hint.h / 2);

  const nb = LAYOUT.newButton;
  ctx.fillStyle = COLORS.steelLight;
  rr(ctx, nb.x, nb.y, nb.w, nb.h, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.steelEdge;
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.fillText('NEW RUN  (N)', nb.x + nb.w / 2, nb.y + nb.h / 2);
  ctx.restore();
}

function drawPlaying(ctx, state) {
  drawHud(ctx, state);
  ctx.save();
  ctx.fillStyle = COLORS.dim;
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WELD THE TWO WORDS INTO ONE REAL WORD', VIEW.width / 2, 148);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText(`LONGEST WELD  ${state.longestWord || '—'}  •  WELDS  ${state.welds}  •  BEST CHAIN  x${state.bestChain}`, VIEW.width / 2, 182);
  ctx.restore();

  drawWordTile(ctx, LAYOUT.leftTile, state.pair.first, false);
  drawWordTile(ctx, LAYOUT.rightTile, state.pair.second, false);
  drawWeldMark(ctx);
  drawAnswer(ctx, state);
  drawButtons(ctx, state);

  ctx.fillStyle = COLORS.dim;
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Type the word both words make — Enter to weld  •  H hint (−15)  •  P pause  •  R restart', VIEW.width / 2, 668);
  drawFx(ctx, state.fx);
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 118px system-ui, sans-serif';
  ctx.shadowColor = COLORS.ember;
  ctx.shadowBlur = 34;
  ctx.fillText('WORDWELD', VIEW.width / 2, 210);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.fillText('WELD TWO WORDS INTO ONE REAL WORD', VIEW.width / 2, 300);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('SUN  +  FLOWER  →  SUNFLOWER', VIEW.width / 2, 352);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('Press ENTER to forge', VIEW.width / 2, 430);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText('Type letters • Enter to weld • H hint • P pause • R restart • H how to play', VIEW.width / 2, 480);
  ctx.fillText('3 rivets per run — a wrong weld or a cold timer cracks one', VIEW.width / 2, 514);
  if (state.best > 0) {
    ctx.fillStyle = COLORS.ink;
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText(`BEST SCORE  ${state.best}`, VIEW.width / 2, 566);
  }
  ctx.restore();
  drawFx(ctx, state.fx);
}

function drawHowTo(ctx, state) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 56px system-ui, sans-serif';
  ctx.fillText('HOW TO PLAY', VIEW.width / 2, 110);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 25px system-ui, sans-serif';
  ctx.fillText('1.  Two words appear on the anvil.', VIEW.width / 2, 190);
  ctx.fillText('2.  Type the ONE real word they weld into.', VIEW.width / 2, 232);
  ctx.fillText('3.  The seam letters glow gold — chain welds to multiply your score.', VIEW.width / 2, 274);
  // Worked example.
  drawWordTile(ctx, { x: 300, y: 320, w: 280, h: 110 }, 'BUTTER', false);
  drawWordTile(ctx, { x: 700, y: 320, w: 280, h: 110 }, 'FLY', false);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 56px system-ui, sans-serif';
  ctx.fillText('+', 640, 378);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText('BUTTERFLY', VIEW.width / 2, 478);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText('The seam is R … F — the two letters either side of the join.', VIEW.width / 2, 522);
  ctx.fillText('Type letters • Enter to weld • H hint (−15) • P pause • R restart • N new run', VIEW.width / 2, 566);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText('Press ENTER to start forging', VIEW.width / 2, 622);
  ctx.restore();
  void state;
}

function drawPaused(ctx, state) {
  drawPlaying(ctx, state);
  ctx.save();
  ctx.fillStyle = 'rgba(10, 13, 18, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 72px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', VIEW.width / 2, 320);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText('P to resume  •  R to restart', VIEW.width / 2, 400);
  ctx.restore();
}

function drawOver(ctx, state) {
  drawHud(ctx, state);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 76px system-ui, sans-serif';
  ctx.fillText('RUN OVER', VIEW.width / 2, 160);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText(state.overReason || 'The forge went cold', VIEW.width / 2, 218);

  const rows = [
    ['SCORE', String(state.score)],
    ['WELDS', String(state.welds)],
    ['LONGEST WELD', state.longestWord ? `${state.longestWord}  (${state.longest})` : '—'],
    ['BEST CHAIN', `x${state.bestChain}`],
    ['BEST SCORE', String(state.best)],
  ];
  ctx.font = '700 26px system-ui, sans-serif';
  rows.forEach(([label, value], i) => {
    const y = 290 + i * 52;
    ctx.fillStyle = COLORS.dim;
    ctx.textAlign = 'right';
    ctx.fillText(label, 560, y);
    ctx.fillStyle = i === 0 ? COLORS.gold : COLORS.ink;
    ctx.textAlign = 'left';
    ctx.fillText(value, 600, y);
  });
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press R or N for a new run', VIEW.width / 2, 590);
  ctx.restore();
  drawFx(ctx, state.fx);
}

export function render(ctx, state) {
  ctx.save();
  drawBackground(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  else if (state.mode === 'howto') drawHowTo(ctx, state);
  else if (state.mode === 'playing') drawPlaying(ctx, state);
  else if (state.mode === 'paused') drawPaused(ctx, state);
  else if (state.mode === 'over') drawOver(ctx, state);
  ctx.restore();
}
