// WORDWELD — input.js
// One job: keyboard and mouse, turned into per-frame facts. Keys are
// reported once per frame (wasPressed), letters are queued in order
// so fast typing never drops one, and clicks arrive in canvas pixels.

export function createInput(canvas) {
  const pressed = new Set();
  const letters = [];
  const clicks = [];

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (/^[a-z]$/.test(key) && !event.repeat) letters.push(key);
    if (!event.repeat) pressed.add(key);
    if (key === ' ' || key === 'arrowup' || key === 'arrowdown') event.preventDefault();
  });

  canvas.addEventListener('mousedown', (event) => {
    clicks.push(canvasPoint(event));
  });

  return {
    wasPressed(...keys) {
      return keys.some((k) => pressed.has(k.toLowerCase()));
    },
    consumeLetters() {
      const out = letters.splice(0, letters.length);
      return out;
    },
    consumeClicks() {
      return clicks.splice(0, clicks.length);
    },
    endFrame() {
      pressed.clear();
    },
  };
}
