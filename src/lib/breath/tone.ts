/**
 * An optional, synthesised breathing tone. Off by default and only ever
 * started by an explicit user action — never autoplayed. A soft sine pair
 * swells on the in-breath and recedes on the out-breath.
 */
export interface BreathTone {
  setFullness(value: number): void;
  close(): void;
}

export function createBreathTone(): BreathTone | null {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  const ctx = new Ctx();
  const master = ctx.createGain();
  master.gain.value = 0;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  filter.connect(master).connect(ctx.destination);

  const oscillators = [174.6, 261.6].map((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = i === 0 ? 0.6 : 0.25;
    osc.connect(g).connect(filter);
    osc.start();
    return osc;
  });

  return {
    setFullness(value) {
      const now = ctx.currentTime;
      master.gain.setTargetAtTime(0.015 + value * 0.05, now, 0.25);
      filter.frequency.setTargetAtTime(500 + value * 900, now, 0.3);
    },
    close() {
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      setTimeout(() => {
        oscillators.forEach((o) => o.stop());
        ctx.close();
      }, 600);
    },
  };
}
