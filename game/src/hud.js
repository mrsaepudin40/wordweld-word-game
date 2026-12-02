// WORDWELD — hud.js
// One job: the heads-up display — score, chain, rivets, round, best
// and the timer bar. It reads the run's numbers and draws them; it
// never changes them.

import { COLORS, VIEW } from './config.js';

export function drawHud(ctx, state) {
  ctx.save();
  // Top bar: the forge's name on the left, the numbers on the right.
  ctx.fillStyle = COLORS.steelDark;
  ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.fillStyle = COLORS.molten;
  ctx.fillRect(0, 64, VIEW.width, 3);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WORDWELD', 28, 34);

  ctx.fillStyle = COLORS.dim;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('the word forge', 215, 36);

  const right = (label, value, x, color) => {
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.dim;
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText(label, x - 8, 22);
    ctx.fillStyle = color || COLORS.ink;
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText(String(value), x - 8, 46);
  };

  right('SCORE', state.score, 560);
  right('CHAIN', `x${state.chain}`, 700, COLORS.gold);
  right('ROUND', state.round, 830);
  right('BEST', state.best, 960);

  // Rivets: three steel studs, cracked red when one is lost.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.dim;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('RIVETS', 1000, 22);
  for (let i = 0; i < 3; i++) {
    const x = 1012 + i * 34;
    const y = 46;
    const alive = i < state.rivets;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fillStyle = alive ? COLORS.molten : '#3a1515';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = alive ? COLORS.gold : COLORS.bad;
    ctx.stroke();
    if (!alive) {
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 6);
      ctx.lineTo(x + 6, y + 6);
      ctx.moveTo(x + 6, y - 6);
      ctx.lineTo(x - 6, y + 6);
      ctx.strokeStyle = COLORS.bad;
      ctx.stroke();
    }
  }

  // Timer bar: full gold while there is time, red and thin at the end.
  const frac = state.timerMax > 0 ? Math.max(0, state.timer / state.timerMax) : 0;
  ctx.fillStyle = COLORS.steelLight;
  ctx.fillRect(28, 78, VIEW.width - 56, 12);
  ctx.fillStyle = frac < 0.25 ? COLORS.bad : frac < 0.5 ? COLORS.ember : COLORS.gold;
  ctx.fillRect(28, 78, (VIEW.width - 56) * frac, 12);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.ceil(Math.max(0, state.timer))}s`, VIEW.width - 28, 108);
  ctx.restore();
}
