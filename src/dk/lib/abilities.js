/**
 * Dino King ability definitions.
 *
 * This is the data-driven extension contract described in the build plan:
 * every ability is one JSON-shaped entry plus one small handler in
 * `dk.js`. Core files never import an individual ability id.
 *
 * Rules below are the *corrected* versions from the review:
 *   - Link is additive and capped (x2.0 total, +2.0s max extension).
 *   - Time Slower scales the whole simulation; ability timers tick in
 *     unscaled real time. Speed and Time Slower are mutually exclusive.
 *   - Gigantification is a destruction aura, not a 2x sprite (the 150px
 *     canvas cannot fit a 94px dino).
 *   - Laser is a deterministic hitscan on the nearest lethal target.
 *   - Dash is deferred to post-launch (it is not in the launch table).
 */

export const RARITY_WEIGHTS = { common: 60, rare: 30, epic: 10 };

export const ABILITIES = [
  {
    id: "link",
    name: "Link",
    rarity: "common",
    weight: 18,
    durationFrames: 8 * 60,
    stackRule: "refresh",
    conflicts: [],
    params: {
      chainWindowFrames: 1.5 * 60,
      scorePerLink: 0.05,
      maxMultiplier: 2.0,
      extensionPerLinkFrames: 0.15 * 60,
      maxExtensionFrames: 2.0 * 60,
      maxLinks: 12,
      autoDestroyEvery: 5,
    },
    implemented: false,
  },
  {
    id: "invincibility",
    name: "Invincibility",
    rarity: "rare",
    weight: 14,
    durationFrames: 6 * 60,
    stackRule: "refresh",
    conflicts: ["gigantification"],
    params: { warnFrames: 1.5 * 60, pitImmune: false },
    implemented: true,
  },
  {
    id: "speed",
    name: "Increased Speed",
    rarity: "rare",
    weight: 14,
    durationFrames: 5 * 60,
    stackRule: "refresh",
    conflicts: ["timeslower"],
    params: { speedFactor: 1.35, scoreFactor: 1.25 },
    implemented: false,
  },
  {
    id: "doublejump",
    name: "Double Jump",
    rarity: "common",
    weight: 22,
    durationFrames: 12 * 60,
    stackRule: "refresh",
    conflicts: [],
    params: { maxJumps: 3, resetOnLand: true },
    implemented: true,
  },
  {
    id: "timeslower",
    name: "Time Slower",
    rarity: "epic",
    weight: 8,
    durationFrames: 5 * 60,
    stackRule: "refresh",
    conflicts: ["speed"],
    params: { worldTimeScale: 0.55, timersRealTime: true },
    implemented: false,
  },
  {
    id: "magnet",
    name: "Magnet",
    rarity: "common",
    weight: 26,
    durationFrames: 8 * 60,
    stackRule: "refresh",
    conflicts: [],
    params: { radiusPx: 140, pullSpeedPxPerFrame: 9 },
    implemented: true,
  },
  {
    id: "laser",
    name: "Laser",
    rarity: "epic",
    weight: 8,
    durationFrames: 0,
    stackRule: "stackCharges",
    conflicts: [],
    params: {
      maxCharges: 3,
      warnFrames: 0.15 * 60,
      armoredCost: 2,
      rangePx: 600,
    },
    implemented: false,
  },
  {
    id: "gigantification",
    name: "Gigantification",
    rarity: "epic",
    weight: 8,
    durationFrames: 6 * 60,
    stackRule: "refresh",
    conflicts: ["invincibility"],
    params: {
      auraRadiusPx: 90,
      destroys: "destructible",
      pitImmune: false,
    },
    implemented: false,
  },
];

export const ABILITY_BY_ID = new Map(ABILITIES.map((a) => [a.id, a]));

/** Relic drop table: rarity first, then weight within rarity. */
export function relicDropTable(rng) {
  return ABILITIES.filter((a) => a.implemented).map((a) => ({
    weight: a.weight * (RARITY_WEIGHTS[a.rarity] / 60),
    value: a.id,
  }));
}

/**
 * Resolve what happens when `id` is granted while `active` holds the
 * currently running abilities. Returns { action, replaced }.
 */
export function resolveStack(active, id) {
  const def = ABILITY_BY_ID.get(id);
  if (!def) throw new Error("unknown ability: " + id);
  const existing = Object.prototype.hasOwnProperty.call(active, id);

  if (def.stackRule === "stackCharges") {
    return { action: "stackCharges", replaced: [] };
  }
  if (def.stackRule === "ignore" && existing) {
    return { action: "ignore", replaced: [] };
  }
  const replaced = [];
  for (const otherId of Object.keys(active)) {
    if (def.conflicts.includes(otherId)) replaced.push(otherId);
  }
  return { action: existing ? "refresh" : "grant", replaced };
}

/** Pity timer: no rare-or-better relic for this many frames. */
export const PITY_FRAMES = 45 * 60;
