/** Adaptive absolute pixel ratio for a Three.js WebGLRenderer. */
export function frameTide(renderer, {
  target = 60, max = renderer.getPixelRatio(), min = max * 0.55
} = {}) {
  if (![target, min, max].every(Number.isFinite) ||
      min <= 0 || min > max || target < 10 || target > 240)
    throw new RangeError('Expected 0 < min <= max and 10 <= target <= 240');

  const budget = 1000 / target;
  let ratio = max;
  let last, elapsed, stable, cooldown;
  const samples = [];

  function clearWindow() {
    elapsed = 0;
    samples.length = 0;
  }

  function reset() {
    clearWindow();
    last = undefined;
    stable = cooldown = 0;
  }

  function apply(value) {
    ratio = Math.min(max, Math.max(min, value));
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
  }

  function tick(now) {
    if (!Number.isFinite(now)) return ratio;
    const dt = now - last;
    last = now;
    if (!(dt > 0) || dt > 500) {
      reset();
      last = now;
      return ratio;
    }
    if (cooldown > 0) {
      cooldown -= dt;
      return ratio;
    }
    samples.push(dt);
    elapsed += dt;
    if (elapsed < 600 || samples.length < 5) return ratio;

    samples.sort((a, b) => a - b);
    const p80 = samples[Math.ceil(samples.length * 0.8) - 1];
    clearWindow();
    const before = ratio;
    if (p80 > budget * 1.15) {
      // Pixel count grows quadratically. Bound the step to limit visible jumps.
      apply(ratio * Math.max(0.8, Math.sqrt(budget / p80)));
    } else if (p80 <= budget * 1.04 && ratio < max) {
      if (++stable < 4) return ratio;
      apply(ratio + max * 0.05);
    }
    stable = 0;
    if (ratio !== before) cooldown = 700;
    return ratio;
  }

  reset();
  apply(max);
  return { tick, reset, restore() { reset(); apply(max); } };
}
