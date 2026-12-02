// WORDWELD — fx.js
// One job: the forge's sparks and floating score text. Sparks fly
// when a weld lands; floats rise and fade. Purely visual — the run's
// numbers are never decided here.

export function createFx() {
  return { sparks: [], floats: [] };
}

export function burstSparks(fx, x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + 0.3;
    const speed = 90 + ((i * 37) % 160);
    fx.sparks.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.6 + ((i * 13) % 10) / 25,
      maxLife: 1,
      color,
      size: 2 + ((i * 7) % 4),
    });
  }
}

export function addFloat(fx, x, y, text, color, size) {
  fx.floats.push({ x, y, text, color, size: size || 22, life: 1.1, maxLife: 1.1 });
}

export function updateFx(fx, dt) {
  for (const s of fx.sparks) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 260 * dt;
    s.life -= dt;
  }
  fx.sparks = fx.sparks.filter((s) => s.life > 0);
  for (const f of fx.floats) {
    f.y -= 42 * dt;
    f.life -= dt;
  }
  fx.floats = fx.floats.filter((f) => f.life > 0);
}

export function drawFx(ctx, fx) {
  ctx.save();
  for (const s of fx.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of fx.floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.font = `800 ${f.size}px system-ui, sans-serif`;
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}
