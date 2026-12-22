// Illustrative model of the timing paradox. Shown in the UI as "simplified":
// real bone change takes months, not days.

const HALF_TIME_H = 1; // teriparatide clears in a few hours (~1 h half-time)

/** Messenger level (0..1) at a given hour. */
export function hormoneLevel(mode, hour) {
  if (mode === 'constant') return 0.8;
  const t = hour % 24; // one injection at the start of each day
  if (t < 1) return t; // quick rise
  return Math.exp((-Math.LN2 * (t - 1)) / HALF_TIME_H);
}

/** Hourly samples {hour, level, bone} for `days` days; bone starts at 1. */
export function simulate(mode, days) {
  const BUILD = 0.0062, DEMOLISH = 0.0012;
  const out = [];
  let bone = 1, highFor = 0;
  for (let hour = 0; hour <= days * 24; hour++) {
    const level = hormoneLevel(mode, hour);
    highFor = level > 0.3 ? highFor + 1 : 0;
    const sustained = highFor > 6;
    // Short signal: builders respond strongly. Sustained signal: builders tire,
    // demolition speeds up.
    bone += level * (BUILD * (sustained ? 0.1 : 1) - DEMOLISH * (sustained ? 1.5 : 1));
    out.push({ hour, level, bone });
  }
  return out;
}
