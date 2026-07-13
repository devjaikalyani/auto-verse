let _ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!_ctx || _ctx.state === 'closed') {
    _ctx = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  if (_ctx.state === 'suspended') void _ctx.resume();
  return _ctx;
}

export function playEngineRev(): void {
  try {
    const ac = getCtx();
    const now = ac.currentTime;

    // V8 harmonic stack — each harmonic fades and sweeps up
    [55, 110, 165, 330, 440, 660].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const filter = ac.createBiquadFilter();

      osc.type = i < 2 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 3.0, now + 0.6);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.8, now + 1.0);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(300 + i * 140, now);
      filter.frequency.exponentialRampToValueAtTime(2000, now + 0.6);
      filter.Q.value = 1.8;

      const vol = 0.05 / (i * 0.7 + 1);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.04);
      gain.gain.linearRampToValueAtTime(vol * 0.65, now + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 1.2);
    });
  } catch {
    // Audio context denied by browser policy — silently ignore
  }
}

export function playHoverTick(): void {
  try {
    const ac = getCtx();
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = 1100;
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  } catch {
    // ignore
  }
}
