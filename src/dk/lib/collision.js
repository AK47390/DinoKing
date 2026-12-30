/**
 * Authoritative collision resolution.
 *
 * Every ability rule is a branch of this one function, instead of checks
 * scattered across the update loop. Priority order (highest first):
 *
 *   1. no upstream collision                     -> nothing
 *   2. pit                                      -> always lethal
 *   3. indestructible hazard                    -> always lethal
 *   4. gigantification aura + destructible      -> destroy, no collision
 *   5. laser + lethal, non-indestructible        -> consume charge, destroy
 *   6. invincibility                            -> pass through, no destroy
 *   7. otherwise                                -> lethal
 *
 * Pits ignore Invincibility and Gigantification. Indestructible hazards
 * ignore everything. Armored hazards cost the laser two charges.
 */

export const HAZARD_CLASS = {
  DESTRUCTIBLE: "destructible",
  ARMORED: "armored",
  INDESTRUCTIBLE: "indestructible",
  PIT: "pit",
};

/** Tag an upstream obstacle. Chrome ships no tags, so classify by type. */
export function classify(obstacle) {
  if (!obstacle) return HAZARD_CLASS.DESTRUCTIBLE;
  const type = obstacle.typeConfig && obstacle.typeConfig.type;
  if (type === "pit") return HAZARD_CLASS.PIT;
  if (type === "wall") return HAZARD_CLASS.INDESTRUCTIBLE;
  if (type === "armored") return HAZARD_CLASS.ARMORED;
  return HAZARD_CLASS.DESTRUCTIBLE;
}

/**
 * @param state  Dino King run state (`active` maps ability id -> runtime)
 * @param obstacle upstream obstacle (or null)
 * @param baseCollision result of Chromium's own hit test
 * @returns {{ collision: boolean, removeObstacle: boolean, chargesUsed: number,
 *             destroyed: boolean }}
 */
export function resolveCollision(state, obstacle, baseCollision) {
  const out = {
    collision: false,
    removeObstacle: false,
    chargesUsed: 0,
    destroyed: false,
  };
  if (!baseCollision || !obstacle) return out;

  const cls = classify(obstacle);
  if (cls === HAZARD_CLASS.PIT) {
    out.collision = true;
    return out;
  }
  if (cls === HAZARD_CLASS.INDESTRUCTIBLE) {
    out.collision = true;
    return out;
  }

  const active = state.active || {};

  // Gigantification aura: destroys destructible (and armored) hazards.
  if (active.gigantification && cls !== HAZARD_CLASS.INDESTRUCTIBLE) {
    out.removeObstacle = true;
    out.destroyed = true;
    return out;
  }

  // Laser: hitscan, armored costs two charges.
  if (active.laser && active.laser.charges > 0) {
    const cost = cls === HAZARD_CLASS.ARMORED ? 2 : 1;
    if (active.laser.charges >= cost) {
      active.laser.charges -= cost;
      out.chargesUsed = cost;
      out.removeObstacle = true;
      out.destroyed = true;
      return out;
    }
    // Not enough charge for this target: laser does not fire, hazard hits.
    out.collision = true;
    return out;
  }

  // Invincibility: pass through, hazard is not destroyed.
  if (active.invincibility) {
    out.collision = false;
    return out;
  }

  out.collision = true;
  return out;
}
