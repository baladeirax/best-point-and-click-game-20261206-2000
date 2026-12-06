// Tiny synthesised sounds — no audio files, no network. A click, a pickup
// chime, the lamp catching, the door's iron groan. Everything is guarded so
// a browser without audio still plays the game silently.
export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, start, length, type, gainValue) {
    const ac = ensure();
    if (!ac) return;
    try {
      if (ac.state === 'suspended') void ac.resume();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime + start);
      gain.gain.setValueAtTime(0.0001, ac.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(gainValue, ac.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + length);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ac.currentTime + start);
      osc.stop(ac.currentTime + start + length + 0.05);
    } catch {
      // Sound is garnish; the game never depends on it.
    }
  }

  return {
    click() {
      tone(660, 0, 0.07, 'triangle', 0.08);
    },
    pickup() {
      tone(523, 0, 0.12, 'sine', 0.12);
      tone(784, 0.09, 0.16, 'sine', 0.1);
    },
    light() {
      tone(392, 0, 0.2, 'sine', 0.1);
      tone(587, 0.1, 0.25, 'sine', 0.1);
      tone(880, 0.22, 0.35, 'sine', 0.08);
    },
    unlock() {
      tone(180, 0, 0.3, 'sawtooth', 0.05);
      tone(120, 0.15, 0.4, 'sawtooth', 0.05);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.4, 'sine', 0.1));
    },
  };
}
