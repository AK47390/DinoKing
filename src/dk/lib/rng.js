/**
 * Deterministic RNG for Dino King.
 *
 * Chromium's game uses Math.random() directly, which makes runs
 * non-reproducible. Dino King replaces every random draw with a seeded
 * stream so that:
 *   - a given seed always produces the same relic/amber sequence
 *   - Daily Fossil can ship one seed per day that every player gets
 *   - balance changes to relic weights never reshuffle obstacle patterns
 *
 * Three independent streams are derived from the run seed. Obstacle
 * spawning still uses the upstream Math.random() inside Chromium's
 * horizon, so Dino King does not disturb the classic game; the seeded
 * streams drive Dino King's own content (relics, amber, ambient cues).
 */

/** xmur3 string hash -> 32-bit seed. */
export function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}

export class Rng {
  /** `seed` is a 32-bit integer. */
  constructor(seed) {
    this.seed = seed >>> 0;
    this._a = this.seed;
  }

  /** One mulberry32 step, exposed so state can be snapshotted. */
  _step() {
    this._a = (this._a + 0x6d2b79f5) | 0;
    let t = Math.imul(this._a ^ (this._a >>> 15), 1 | this._a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Float in [0, 1). */
  next() {
    return this._step();
  }

  /** Integer in [min, max] inclusive. */
  int(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** True with probability p. */
  chance(p) {
    return this.next() < p;
  }

  /** Uniform pick from a non-empty array. */
  pick(arr) {
    return arr[this.int(0, arr.length - 1)];
  }

  /**
   * Weighted pick. `entries` is [{ weight, value }]; weights need not sum
   * to 1.
   */
  weighted(entries) {
    let total = 0;
    for (const e of entries) total += e.weight;
    let r = this.next() * total;
    for (const e of entries) {
      r -= e.weight;
      if (r < 0) return e.value;
    }
    return entries[entries.length - 1].value;
  }

  /** Snapshot / restore so a paused run can resume bit-identically. */
  save() {
    return this._a | 0;
  }

  restore(state) {
    this._a = state | 0;
  }
}

/**
 * Build the three Dino King streams for a run seed string.
 * `seedStr` is normally `${date}:${generatorVersion}` for Daily Fossil.
 */
export function createRngStreams(seedStr) {
  const base = String(seedStr);
  const seedFor = (name) => xmur3(base + "|" + name)();
  return {
    seed: base,
    obstacle: new Rng(seedFor("obstacle")),
    relic: new Rng(seedFor("relic")),
    ambient: new Rng(seedFor("ambient")),
  };
}

/** Default run seed: local date, so "today" is stable within a session. */
export function dailySeed(date = new Date(), generatorVersion = 1) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}:v${generatorVersion}`;
}
