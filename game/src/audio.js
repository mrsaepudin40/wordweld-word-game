// WORDWELD — audio.js
// One job: sound, generated live with WebAudio — no audio files, no
// network. A weld rings higher the hotter the chain; a miss thuds;
// a hint ticks. Silent until the player first presses a key or
// clicks, because browsers only unlock audio on a gesture.

export function createAudio() {
  let ctx = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, gain, when) {
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume();
    },
    weld(chain) {
      // A rising chime: the base note climbs with the chain.
      const base = 440 + Math.min(8, chain - 1) * 55;
      tone(base, 0.18, 'sine', 0.14);
      tone(base * 1.5, 0.22, 'sine', 0.1, 0.07);
      tone(base * 2, 0.28, 'triangle', 0.08, 0.14);
    },
    miss() {
      tone(140, 0.25, 'sawtooth', 0.1);
      tone(90, 0.3, 'square', 0.06, 0.05);
    },
    hint() {
      tone(880, 0.12, 'sine', 0.08);
      tone(660, 0.12, 'sine', 0.06, 0.1);
    },
    over() {
      tone(330, 0.3, 'triangle', 0.12);
      tone(220, 0.4, 'triangle', 0.1, 0.2);
      tone(165, 0.6, 'triangle', 0.1, 0.4);
    },
  };
}
