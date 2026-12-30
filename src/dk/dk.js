/**
 * Dino King extension layer.
 *
 * Loaded after the upstream bundle. With no `?dk=1` (or with `?classic=1`)
 * this file does nothing at all and the page is byte-for-byte the Chrome
 * dino game. With `?dk=1` it installs `window.__dinoKing`, which the
 * patched bundle already forwards to:
 *
 *   init(DinoGame)                     called by the bundle if present
 *   preUpdate(runner, deltaTime)       start of every frame
 *   resolveCollision(runner, obs, hit) authoritative hit resolution
 *   render(runner)                     draw 1-bit Dino King cues
 *   onGameOver(runner)                 once per run
 *
 * Everything Dino King draws is 1-bit ink on the same 600x150 canvas, so
 * the runner screen keeps the chrome://dino layout, palette and sprites.
 */

import { createRngStreams, dailySeed } from "./lib/rng.js";
import { ABILITY_BY_ID, relicDropTable, resolveStack, PITY_FRAMES } from "./lib/abilities.js";
import { resolveCollision } from "./lib/collision.js";
import { SaveStore, memoryStorage } from "./lib/store.js";
import {
  INK,
  PAPER,
  drawDiamond,
  drawDottedRing,
  drawRect,
  drawText,
  textWidth,
  drawSpriteDigit,
} from "./lib/pixel.js";

const params = new URLSearchParams(location.search);
const CLASSIC = params.get("classic") === "1" || params.get("dk") === "0";
// window.DK_FORCE lets a bundled single-file build enable Dino King by
// default (`?classic=1` still wins).
const ENABLED =
  !CLASSIC && (params.get("dk") === "1" || window.DK_FORCE === true);
// Debug keys (1..8) grant abilities directly; a demo/dev convenience only.
const DEBUG = params.get("debug") === "1";

if (!ENABLED) {
  // Pure chrome://dino. Do not even define the hook object.
  // eslint-disable-next-line no-console
  console.debug("[dino-king] disabled (add ?dk=1 to enable)");
} else {
  initDinoKing();
}

function initDinoKing() {
  const seedParam = params.get("seed");
  const mode = params.get("mode") || "endless";
  const seed = seedParam || (mode === "daily" ? dailySeed() : `endless:${Date.now()}`);
  const streams = createRngStreams(seed);
  const store = new SaveStore(
    typeof localStorage !== "undefined" ? localStorage : memoryStorage(),
  );

  const state = {
    seed,
    mode,
    streams,
    store,
    frames: 0,
    amber: 0,
    kingScore: 0,
    pickups: [],
    active: {},
    spawnCooldown: 0,
    relicCooldown: 12 * 60,
    lastRelicRarity: null,
    pityCounter: 0,
    summary: null,
    over: false,
    wasPlaying: false,
    airborneFrames: 0,
    // Streak combo: consecutive amber pickups inside STREAK_WINDOW frames.
    streak: 0,
    streakTimer: 0,
    bestStreak: 0,
    // Floating score popups drawn on the canvas: { text, x, y, frames }.
    popups: [],
    // Near-miss tracking for the obstacle currently at the head of the queue.
    lastObstacle: null,
    lastObstaclePassed: false,
    // Factor last applied to runner.currentSpeed (Speed / Time Slower), so
    // the unscaled base speed can be recovered every frame.
    appliedSpeedFactor: 1,
    // In-game landing/title overlay visibility (DOM UI, see buildUi).
    uiLanding: false,
  };

  const GLYPH = {
    invincibility: "I",
    magnet: "M",
    doublejump: "D",
    link: "L",
    speed: "S",
    timeslower: "T",
    laser: "Z",
    gigantification: "G",
  };

  const dino = () => (window.DinoGame ? window.DinoGame.instance : null);

  // ABILITY_BY_ID is a Map; always look definitions up by id.
  const ability = (id) => ABILITY_BY_ID.get(id);

  // The runner keeps its sprite sheet behind an image provider; fall back to
  // the DOM <img> elements if that internal shape ever changes.
  function runnerImage(runner) {
    try {
      if (
        runner.imageSpriteProvider &&
        typeof runner.imageSpriteProvider.getRunnerImageSprite === "function"
      ) {
        return runner.imageSpriteProvider.getRunnerImageSprite();
      }
    } catch (e) {
      // fall through to the DOM images
    }
    const hidpi = window.devicePixelRatio > 1;
    return document.getElementById(hidpi ? "offline-resources-2x" : "offline-resources-1x");
  }

  // A fresh run begins the moment the runner plays again after a game over.
  const STREAK_WINDOW = 150; // frames (2.5 s) to keep a pickup streak alive

  function resetRun() {
    state.frames = 0;
    state.amber = 0;
    state.kingScore = 0;
    state.pickups = [];
    state.active = {};
    state.spawnCooldown = 30;
    state.relicCooldown = 12 * 60;
    state.pityCounter = 0;
    state.summary = null;
    state.over = false;
    state.airborneFrames = 0;
    state.streak = 0;
    state.streakTimer = 0;
    state.bestStreak = 0;
    state.popups = [];
    state.lastObstacle = null;
    state.lastObstaclePassed = false;
    // The bundle's restart() resets currentSpeed to its base value, so no
    // world-speed factor is applied any more.
    state.appliedSpeedFactor = 1;
  }

  function addPopup(text, x, y) {
    if (state.popups.length > 6) state.popups.shift();
    const label = String(text).toUpperCase();
    state.popups.push({
      text: label,
      x: Math.max(0, Math.min(600 - textWidth(label, 1) - 2, Math.round(x))),
      y: Math.max(8, Math.round(y)),
      frames: 50,
    });
  }

  /** King Score multiplier from Increased Speed, when active. */
  function speedScoreFactor() {
    return isActive("speed") ? ability("speed").params.scoreFactor : 1;
  }

  function firstObstacle(runner) {
    const list = runner && runner.horizon && runner.horizon.obstacles;
    return list && list.length ? list[0] : null;
  }

  function destroyFirstObstacle(runner, points, label) {
    const obs = firstObstacle(runner);
    if (!obs || !runner.horizon.removeFirstObstacle) return false;
    runner.horizon.removeFirstObstacle();
    const pts = Math.round(points * speedScoreFactor());
    state.kingScore += pts;
    const rect = tRexRect(runner);
    addPopup(label || "+" + pts, rect.x + rect.w + 6, rect.y - 8);
    state.lastObstacle = null;
    state.lastObstaclePassed = false;
    return true;
  }

  function frames(dt) {
    return (dt / 1000) * 60;
  }

  function isActive(id) {
    return Object.prototype.hasOwnProperty.call(state.active, id);
  }

  function grant(id) {
    const def = ABILITY_BY_ID.get(id);
    if (!def) return false;
    const { action, replaced } = resolveStack(state.active, id);
    if (action === "ignore") return false;
    for (const other of replaced) delete state.active[other];

    if (action === "stackCharges") {
      const cur = state.active[id] || { charges: 0 };
      cur.charges = Math.min(def.params.maxCharges, cur.charges + 1);
      state.active[id] = cur;
      return true;
    }

    const runtime = { remaining: def.durationFrames };
    if (id === "laser") runtime.charges = def.params.maxCharges;
    if (id === "doublejump") runtime.jumpsLeft = def.params.maxJumps;
    if (id === "link") {
      runtime.links = 0;
      runtime.multiplier = 1;
      runtime.extension = 0;
      runtime.chainTimer = 0;
    }
    state.active[id] = runtime;
    return true;
  }

  // Amber spawns in readable patterns (seeded): a jump arc, a low line to
  // run through, a high line that rewards jumping, or a zigzag. Patterns
  // turn pickups into route decisions instead of decoration.
  const AMBER_PATTERNS = [
    { ys: [104, 86, 72, 86, 104] }, // arc over a hazard
    { ys: [112, 112, 112, 112] }, // low: stay grounded
    { ys: [58, 58, 58, 58] }, // high: jump for it
    { ys: [96, 70, 96, 70, 96] }, // zigzag
  ];

  function spawnAmber() {
    const pattern =
      AMBER_PATTERNS[state.streams.relic.int(0, AMBER_PATTERNS.length - 1)];
    const startX = 600 + 20;
    for (let i = 0; i < pattern.ys.length; i++) {
      state.pickups.push({
        kind: "amber",
        x: startX + i * 22,
        y: pattern.ys[i],
        r: 5,
        pull: false,
      });
    }
  }

  function spawnRelic() {
    const table = relicDropTable();
    let id = state.streams.relic.weighted(table);
    const rarity = ABILITY_BY_ID.get(id).rarity;
    state.pityCounter++;
    if (rarity === "common" && state.pityCounter >= PITY_FRAMES) {
      const rarePlus = table.filter((e) => ABILITY_BY_ID.get(e.value).rarity !== "common");
      if (rarePlus.length) {
        id = state.streams.relic.weighted(rarePlus);
        state.pityCounter = 0;
      }
    }
    if (ABILITY_BY_ID.get(id).rarity !== "common") state.pityCounter = 0;
    state.lastRelicRarity = ABILITY_BY_ID.get(id).rarity;
    state.pickups.push({
      kind: "relic",
      x: 600 + 20,
      y: 40 + state.streams.relic.int(0, 80),
      r: 9,
      abilityId: id,
      pull: false,
    });
  }

  function tRexRect(runner) {
    const t = runner.tRex;
    const w = t.ducking ? 59 : 44;
    const h = t.ducking ? 25 : 47;
    return { x: t.xPos, y: t.yPos, w, h };
  }

  function overlaps(runner, p) {
    const r = tRexRect(runner);
    const pad = 8; // generous relic hitbox, per the concept's fairness rule
    return (
      p.x + p.r > r.x - pad &&
      p.x - p.r < r.x + r.w + pad &&
      p.y + p.r > r.y - pad &&
      p.y - p.r < r.y + r.h + pad
    );
  }

  function collect(runner, p) {
    if (p.kind === "amber") {
      state.amber += 1;
      // Streak: chaining pickups inside the window raises the combo count;
      // every 5th link in a streak pays a bonus.
      state.streak += 1;
      state.streakTimer = STREAK_WINDOW;
      state.bestStreak = Math.max(state.bestStreak, state.streak);

      let pts = 25 * speedScoreFactor();
      if (state.streak > 0 && state.streak % 5 === 0) pts += 50;

      // Link: each pickup inside the chain window builds the multiplier,
      // extends the ability a little (capped), and every 5th link breaks
      // the first obstacle ahead (see abilities.js params).
      if (isActive("link")) {
        const rt = state.active.link;
        const def = ability("link").params;
        rt.chainTimer = def.chainWindowFrames;
        rt.links = Math.min(def.maxLinks, (rt.links || 0) + 1);
        rt.multiplier = Math.min(
          def.maxMultiplier,
          1 + rt.links * def.scorePerLink,
        );
        const extension = Math.min(
          def.maxExtensionFrames,
          (rt.extension || 0) + def.extensionPerLinkFrames,
        );
        rt.remaining += extension - (rt.extension || 0);
        rt.extension = extension;
        pts *= rt.multiplier;
        if (rt.links > 0 && rt.links % def.autoDestroyEvery === 0) {
          destroyFirstObstacle(runner, 100, "Link break");
        }
      }

      const rounded = Math.round(pts);
      state.kingScore += rounded;
      if (state.streak >= 3 || rounded > 25) {
        addPopup(
          state.streak >= 5 && state.streak % 5 === 0
            ? "Streak +" + rounded
            : "+" + rounded,
          p.x,
          p.y - 10,
        );
      }
      return;
    }
    if (p.kind === "relic") {
      if (grant(p.abilityId)) {
        const def = ability(p.abilityId);
        state.kingScore += 50;
        addPopup(def.name, p.x - 20, p.y - 14);
      }
    }
  }

  /** World-speed factor from Speed / Time Slower (mutually exclusive). */
  function worldSpeedFactor() {
    if (isActive("timeslower")) return ability("timeslower").params.worldTimeScale;
    if (isActive("speed")) return ability("speed").params.speedFactor;
    return 1;
  }

  /**
   * Apply the world-speed factor to runner.currentSpeed for this frame.
   * The bundle increments currentSpeed by its own acceleration each frame,
   * so recover the base speed by dividing out the factor applied last
   * frame, then apply the current factor. Ability timers keep ticking in
   * real time regardless (they are decremented from deltaTime above).
   */
  function applyWorldSpeed(runner) {
    const prev = state.appliedSpeedFactor || 1;
    let base = runner.currentSpeed / prev;
    if (!Number.isFinite(base) || base <= 0) {
      base = (runner.config && runner.config.speed) || 6;
    }
    const factor = worldSpeedFactor();
    runner.currentSpeed = base * factor;
    state.appliedSpeedFactor = factor;
  }

  // --- hooks ---------------------------------------------------------------

  const hooks = {
    init() {
      // The bundle calls this when it loads first; the module also calls
      // install() itself, so this is only a no-op safety net.
      install();
    },

    preUpdate(runner, deltaTime) {
      if (runner.playing && state.over) resetRun();
      state.wasPlaying = !!runner.playing;
      if (!runner.playing || runner.crashed || runner.paused) return;
      const f = frames(deltaTime);
      state.frames += f;

      // Ability timers tick in real time (Time Slower does not extend them).
      for (const [id, rt] of Object.entries(state.active)) {
        if (id === "laser") continue;
        rt.remaining -= f;
        if (id === "link") {
          // Chain window: no pickup in time resets the multiplier (the
          // ability itself keeps running until its timer ends).
          if (rt.chainTimer > 0) {
            rt.chainTimer -= f;
            if (rt.chainTimer <= 0) {
              rt.links = 0;
              rt.multiplier = 1;
            }
          }
        }
        if (rt.remaining <= 0) {
          delete state.active[id];
          if (id === "link") {
            const bonus = 25 * (rt.links || 0);
            if (bonus > 0) {
              state.kingScore += bonus;
              const rect = tRexRect(runner);
              addPopup("Link +" + bonus, rect.x + rect.w + 6, rect.y - 8);
            }
          }
        }
      }

      // Streak combo decays unless pickups keep arriving.
      if (state.streakTimer > 0) {
        state.streakTimer -= f;
        if (state.streakTimer <= 0) state.streak = 0;
      }

      // Speed / Time Slower rescale the world for this frame.
      applyWorldSpeed(runner);

      // Floating score popups drift up and expire.
      for (const pop of state.popups) {
        pop.frames -= f;
        pop.y -= 0.35 * f;
      }
      state.popups = state.popups.filter((pop) => pop.frames > 0);

      // Near miss: clearing the first obstacle while airborne pays a small
      // bonus for a close call.
      {
        const obs = firstObstacle(runner);
        if (obs && obs !== state.lastObstacle) {
          state.lastObstacle = obs;
          state.lastObstaclePassed = false;
        }
        if (
          obs &&
          !state.lastObstaclePassed &&
          obs.typeConfig &&
          obs.typeConfig.type !== "collectable"
        ) {
          const rect = tRexRect(runner);
          if (obs.xPos + (obs.width || 20) < rect.x) {
            state.lastObstaclePassed = true;
            if (runner.tRex.jumping) {
              const pts = Math.round(50 * speedScoreFactor());
              state.kingScore += pts;
              addPopup("Close! +" + pts, rect.x + rect.w + 6, rect.y - 8);
            }
          }
        }
      }

      syncHud();

      // Double Jump: reset the air jump budget on landing.
      if (isActive("doublejump")) {
        const rt = state.active.doublejump;
        if (runner.tRex.jumping) {
          // Count airborne frames so the *same* key press that started the
          // jump is never treated as the second jump (the bundle's own
          // keydown handler runs before ours in the same event).
          state.airborneFrames += f;
        } else {
          state.airborneFrames = 0;
          if (runner.tRex.yPos >= runner.tRex.groundYPos - 0.5) {
            rt.jumpsLeft = ability("doublejump").params.maxJumps;
          }
        }
      }

      // Spawning.
      state.spawnCooldown -= f;
      if (state.spawnCooldown <= 0) {
        spawnAmber();
        state.spawnCooldown = 240 + state.streams.relic.int(0, 180);
      }
      state.relicCooldown -= f;
      if (state.relicCooldown <= 0) {
        spawnRelic();
        state.relicCooldown = 60 * 60; // ~1 minute between relics
      }

      // Movement + magnet.
      const magnetOn = isActive("magnet");
      const radius = ability("magnet").params.radiusPx;
      const pull = ability("magnet").params.pullSpeedPxPerFrame;
      const speed = runner.currentSpeed;
      const rect = tRexRect(runner);
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;

      for (const p of state.pickups) {
        p.x -= speed * f;
        if (magnetOn) {
          const dx = cx - p.x;
          const dy = cy - p.y;
          const d = Math.hypot(dx, dy);
          if (d < radius && d > 0.001) {
            p.pull = true;
            p.x += (dx / d) * pull * f;
            p.y += (dy / d) * pull * f;
          }
        }
        if (overlaps(runner, p)) {
          p.dead = true;
          collect(runner, p);
        }
      }
      state.pickups = state.pickups.filter((p) => !p.dead && p.x > -40);
    },

    resolveCollision(runner, obstacle, baseCollision) {
      const out = resolveCollision(state, obstacle, baseCollision);
      if (out.removeObstacle && obstacle && runner.horizon.obstacles[0] === obstacle) {
        runner.horizon.removeFirstObstacle();
        state.lastObstacle = null;
        state.lastObstaclePassed = false;
      }
      if (out.destroyed) {
        const pts = Math.round(100 * speedScoreFactor());
        state.kingScore += pts;
        const rect = tRexRect(runner);
        addPopup(
          out.chargesUsed > 0 ? "Laser +" + pts : "Smash +" + pts,
          rect.x + rect.w + 6,
          rect.y - 8,
        );
      }
      return out.collision;
    },

    render(runner) {
      const ctx = runner.canvasCtx;
      const image = runnerImage(runner);
      const scaleFactor =
        image && String(image.id).indexOf("offline-resources-2x") >= 0 ? 2 : 1;

      // Pickups.
      for (const p of state.pickups) {
        if (p.kind === "amber") {
          drawDiamond(ctx, p.x, p.y, p.r, INK);
        } else {
          // Relic: a 1-bit framed diamond, rarity shown by border pattern.
          drawDiamond(ctx, p.x, p.y, p.r, INK);
          const rarity = ABILITY_BY_ID.get(p.abilityId).rarity;
          if (rarity !== "common") {
            drawRect(ctx, p.x - p.r - 2, p.y - p.r - 2, p.r * 2 + 4, 1, INK);
            drawRect(ctx, p.x - p.r - 2, p.y + p.r + 1, p.r * 2 + 4, 1, INK);
          }
          if (rarity === "epic") {
            drawRect(ctx, p.x - p.r - 2, p.y - p.r - 2, 1, p.r * 2 + 4, INK);
            drawRect(ctx, p.x + p.r + 1, p.y - p.r - 2, 1, p.r * 2 + 4, INK);
          }
        }
      }

      // Active ability cues (diegetic, 1-bit, top-left).
      let gy = 4;
      for (const [id, rt] of Object.entries(state.active)) {
        if (gy > 60) break;
        const glyph = GLYPH[id] || "?";
        drawRect(ctx, 4, gy, 9, 9, INK);
        drawText(ctx, glyph, 6, gy + 1, 1, PAPER);
        const def = ABILITY_BY_ID.get(id);
        if (id === "laser") {
          for (let c = 0; c < rt.charges; c++) {
            drawRect(ctx, 16 + c * 5, gy + 3, 3, 3, INK);
          }
        } else if (def && def.durationFrames > 0) {
          const pct = Math.max(0, Math.min(1, rt.remaining / def.durationFrames));
          drawRect(ctx, 16, gy + 3, 40, 3, INK);
          drawRect(ctx, 16, gy + 3, Math.round(40 * pct), 3, "#f7f7f7");
        }
        gy += 12;
      }

      // Amber + streak counter under the ability cues.
      {
        const hy = Math.min(gy, 124);
        drawDiamond(ctx, 8, hy + 4, 4, INK);
        drawText(ctx, "X" + String(state.amber).padStart(3, "0"), 16, hy, 1, INK);
        let hx = 16 + textWidth("X000", 1) + 8;
        if (state.streak >= 2) {
          const label = "STREAK " + state.streak;
          drawText(ctx, label, hx, hy, 1, INK);
          hx += textWidth(label, 1) + 8;
        }
        if (isActive("link") && (state.active.link.links || 0) > 0) {
          drawText(
            ctx,
            "LINK X" + (state.active.link.multiplier || 1).toFixed(1),
            hx,
            hy,
            1,
            INK,
          );
        }
      }

      // World-speed cues: speed lines ahead of the dino, corner brackets
      // while time is slowed.
      {
        const rect = tRexRect(runner);
        if (isActive("speed")) {
          const phase = Math.floor(state.frames / 3) % 3;
          for (let i = 0; i < 3; i++) {
            const ly = rect.y + 8 + i * 12 + ((phase + i) % 3);
            const lx = rect.x + rect.w + 14 + ((i * 37 + phase * 11) % 46);
            drawRect(ctx, lx, ly, 10 + i * 3, 2, INK);
          }
        }
        if (isActive("timeslower")) {
          const c = 6;
          drawRect(ctx, 2, 2, c, 2, INK);
          drawRect(ctx, 2, 2, 2, c, INK);
          drawRect(ctx, 592, 2, c, 2, INK);
          drawRect(ctx, 596, 2, 2, c, INK);
          drawRect(ctx, 2, 146, c, 2, INK);
          drawRect(ctx, 2, 142, 2, c, INK);
          drawRect(ctx, 592, 146, c, 2, INK);
          drawRect(ctx, 596, 142, 2, c, INK);
        }
      }

      // Laser: ready dashes ahead of the dino while a charge remains.
      if (isActive("laser") && state.active.laser.charges > 0) {
        const rect = tRexRect(runner);
        const ly = rect.y + 10;
        for (let i = 0; i < 4; i++) {
          drawRect(ctx, rect.x + rect.w + 8 + i * 14, ly, 7, 2, INK);
        }
      }

      // Gigantification: pulsing aura ring (destruction radius cue).
      if (isActive("gigantification")) {
        const rect = tRexRect(runner);
        const cx = rect.x + rect.w / 2;
        const cy = rect.y + rect.h / 2;
        const pulse = Math.floor(state.frames / 8) % 2 === 0 ? 54 : 60;
        drawDottedRing(ctx, cx, cy, pulse, INK);
      }

      // Invincibility: dotted ring, faster cadence in the warning window.
      if (isActive("invincibility")) {
        const rt = state.active.invincibility;
        const rect = tRexRect(runner);
        const cx = rect.x + rect.w / 2;
        const cy = rect.y + rect.h / 2;
        const warn = rt.remaining < ability("invincibility").params.warnFrames;
        if (warn || Math.floor(state.frames / 6) % 2 === 0) {
          drawDottedRing(ctx, cx, cy, Math.max(rect.w, rect.h) * 0.75, INK);
        }
      }

      // Magnet: dotted pull lines.
      if (isActive("magnet")) {
        const rect = tRexRect(runner);
        const cx = rect.x + rect.w / 2;
        const cy = rect.y + rect.h / 2;
        for (const p of state.pickups) {
          if (!p.pull) continue;
          const dx = cx - p.x;
          const dy = cy - p.y;
          const d = Math.hypot(dx, dy) || 1;
          for (let i = 6; i < d; i += 8) {
            if ((i / 8) % 2 === 0) continue;
            drawRect(ctx, p.x + (dx / d) * i, p.y + (dy / d) * i, 2, 2, INK);
          }
        }
      }

      // Floating score popups.
      for (const pop of state.popups) {
        drawText(ctx, pop.text, pop.x, Math.round(pop.y), 1, INK);
      }

      // Post-run summary, drawn over the upstream GAME OVER panel.
      if (state.over && state.summary) {
        const lines = state.summary;
        let y = 62;
        for (const line of lines) {
          const w = textWidth(line, 1);
          drawText(ctx, line, Math.round((600 - w) / 2), y, 1, INK);
          y += 11;
        }
        // Amber count in the upstream sprite digits, under the summary.
        const digits = String(state.amber).padStart(5, "0");
        const textSprite =
          scaleFactor === 2
            ? window.DinoGame.spriteDefinitionByType.original.hdpi.textSprite
            : window.DinoGame.spriteDefinitionByType.original.ldpi.textSprite;
        let dx = 600 - 11 * digits.length - 8;
        for (const ch of digits) {
          drawSpriteDigit(ctx, image, textSprite, Number(ch), dx, 40, scaleFactor);
          dx += 11;
        }
      }
    },

    onGameOver(runner) {
      const distance = Math.ceil(runner.distanceRan);
      state.over = true;
      state.summary = [
        "AMBER " + String(state.amber).padStart(5, "0"),
        "KING  " + String(state.kingScore).padStart(5, "0"),
        "SEED  " + state.seed,
      ];
      if (state.bestStreak >= 3) {
        state.summary.push(
          "STREAK " + String(state.bestStreak).padStart(2, "0"),
        );
      }
      state.store.recordRun({
        distance,
        amber: state.amber,
        seed: state.mode === "daily" ? state.seed : null,
        mode: state.mode,
        kingScore: state.kingScore,
      });
      syncHud(true);
    },
  };

  // Read-only access for tests and the devtools console.
  hooks.state = state;

  // --- DOM UI (Dino King mode only) ---------------------------------------
  //
  // A title/landing overlay, a slim HUD bar and touch controls, built and
  // styled by the DK layer itself. Classic mode never installs any of this
  // (initDinoKing does not run), so chrome://dino parity is untouched. The
  // overlay dismisses on Space/ArrowUp without swallowing the keypress, so
  // the same press that dismisses it also starts the run.

  const uiEls = {};
  let lastHudStats = "";
  let lastLandingStats = "";

  const DK_UI_CSS = `
#dk-hud{position:fixed;top:0;left:0;right:0;z-index:1000;display:flex;align-items:center;gap:10px;padding:7px 12px;background:var(--background-color,#f7f7f7);border-bottom:2px solid #535353;color:var(--text-color,#535353);font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;box-sizing:border-box}
#dk-hud .dk-brand{font-weight:800;letter-spacing:.08em;color:#202124}
#dk-hud .dk-mode-chip{border:1.5px solid #535353;padding:1px 7px;font-size:11px;letter-spacing:.06em;background:#f7f7f7;color:#535353}
#dk-hud .dk-hud-stats{color:#535353;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dk-hud .dk-spacer{flex:1}
#dk-hud button{float:none;border:2px solid #535353;border-radius:0;background:#f7f7f7;color:#202124;font:inherit;font-size:12px;padding:3px 12px;cursor:pointer;box-shadow:2px 2px 0 #535353}
#dk-hud button:active{transform:translate(1px,1px);box-shadow:1px 1px 0 #535353}
#dk-hud button:focus-visible,#dk-landing button:focus-visible,#dk-landing a:focus-visible,#dk-touch button:focus-visible{outline:3px solid #d97706;outline-offset:2px}
#dk-landing{position:fixed;inset:0;z-index:1001;display:none;align-items:flex-start;justify-content:center;padding:56px 12px 16px;background:rgba(247,247,247,.88);overflow-y:auto;box-sizing:border-box}
#dk-landing.dk-show{display:flex}
.dk-card{width:min(640px,100%);background:#fffdf7;border:2px solid #202124;box-shadow:7px 7px 0 #202124;color:#202124;font-family:ui-monospace,Menlo,Consolas,monospace;padding:22px 22px 14px;box-sizing:border-box;text-align:center}
.dk-kicker{font-size:11px;letter-spacing:.22em;color:#92580a;font-weight:700}
.dk-card h1{margin:4px 0 6px;font-size:44px;line-height:1;letter-spacing:.04em;font-weight:800}
.dk-tag{margin:0 auto 14px;max-width:480px;font-size:14px;line-height:1.45;color:#3c4043}
.dk-mode-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:12px}
.dk-mode-row button{border:2px solid #202124;border-radius:0;background:#fff;color:#202124;font:inherit;font-weight:700;font-size:14px;padding:9px 16px;cursor:pointer;box-shadow:3px 3px 0 #202124}
.dk-mode-row button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #202124}
.dk-mode-row button.dk-primary{background:#f59e0b;color:#202124}
.dk-stats{font-size:12px;color:#5f6368;margin-bottom:12px}
.dk-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;text-align:left;margin-bottom:12px}
.dk-panel{border:1.5px solid #535353;padding:10px 12px;background:#f7f7f7}
.dk-panel h2{margin:0 0 8px;font-size:12px;letter-spacing:.14em}
.dk-panel ul{margin:0;padding-left:16px;font-size:12.5px;line-height:1.55;color:#3c4043}
.dk-panel kbd{border:1px solid #202124;background:#fff;padding:0 4px;font-family:inherit;font-size:11px;box-shadow:1.5px 1.5px 0 #202124}
.dk-chips{display:flex;flex-wrap:wrap;gap:6px}
.dk-chip{border:1.5px solid #535353;background:#fff;padding:3px 8px;font-size:11.5px}
.dk-chip b{display:inline-block;min-width:14px;text-align:center;background:#535353;color:#f7f7f7;margin-right:4px;padding:0 2px}
.dk-chip i{font-style:normal;color:#92580a}
.dk-hint{margin:0;font-size:12px;color:#5f6368}
.dk-hint a{color:#92580a;font-weight:700}
#dk-touch{position:fixed;left:0;right:0;bottom:10px;z-index:1002;display:none;justify-content:space-between;padding:0 14px;pointer-events:none}
#dk-touch button{pointer-events:auto;border:2px solid #202124;border-radius:0;background:rgba(255,253,247,.92);color:#202124;font-family:ui-monospace,monospace;font-weight:700;font-size:15px;padding:12px 18px;box-shadow:3px 3px 0 #202124;touch-action:none}
@media (pointer:coarse){#dk-touch{display:flex}}
@media (max-width:560px){.dk-grid{grid-template-columns:1fr}.dk-card h1{font-size:34px}#dk-hud .dk-hud-stats{display:none}}
@media (prefers-color-scheme:dark){.dk-card{background:#202124;color:#e8eaed;border-color:#e8eaed;box-shadow:7px 7px 0 #000}.dk-tag,.dk-panel ul{color:#dadce0}.dk-panel{background:#292a2d;border-color:#9aa0a6}.dk-chip{background:#202124}.dk-mode-row button{background:#202124;color:#e8eaed;border-color:#e8eaed}.dk-mode-row button.dk-primary{background:#f59e0b;color:#202124}#dk-landing{background:rgba(32,33,36,.88)}#dk-hud .dk-brand{color:#e8eaed}}
@media (prefers-reduced-motion:reduce){#dk-hud button:active,.dk-mode-row button:active{transform:none}}
`;

  function dispatchKey(type, keyCode, key) {
    document.dispatchEvent(
      new KeyboardEvent(type, {
        keyCode,
        which: keyCode,
        key,
        bubbles: true,
        cancelable: true,
      }),
    );
  }

  function syncPauseButton() {
    if (!uiEls.pauseBtn) return;
    const runner = dino();
    const paused = !!(runner && runner.paused);
    if (uiEls._pauseLabel !== paused) {
      uiEls._pauseLabel = paused;
      uiEls.pauseBtn.textContent = paused ? "Resume" : "Pause";
      uiEls.pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
    }
  }

  function togglePause() {
    const runner = dino();
    if (!runner || runner.crashed) return false;
    // runner.stop() also clears `playing`, so a paused runner must be
    // resumed before the playing check, or pause could never unpause.
    if (runner.paused) {
      runner.play();
    } else if (runner.playing) {
      runner.stop();
    } else {
      return false;
    }
    syncPauseButton();
    return true;
  }
  hooks.togglePause = togglePause;

  function statsLine() {
    const d = state.store.data || {};
    return (
      "BEST " + (d.highScore || 0) +
      " · KING " + (d.bestKing || 0) +
      " · AMBER " + (d.amber || 0) +
      " · RUNS " + (d.runs || 0)
    );
  }

  function syncHud(force) {
    if (!uiEls.hudStats) return;
    const text =
      "BEST " + (state.store.data.highScore || 0) +
      " · AMBER " + state.amber +
      " · KING " + state.kingScore;
    if (force || text !== lastHudStats) {
      uiEls.hudStats.textContent = text;
      lastHudStats = text;
    }
    if (uiEls.landingStats) {
      const landing = statsLine();
      if (force || landing !== lastLandingStats) {
        uiEls.landingStats.textContent = landing;
        lastLandingStats = landing;
      }
    }
    syncPauseButton();
  }

  function showLanding() {
    const runner = dino();
    if (runner && runner.playing && !runner.crashed && !runner.paused) {
      runner.stop();
    }
    if (uiEls.landing) uiEls.landing.classList.add("dk-show");
    state.uiLanding = true;
    syncHud(true);
  }
  hooks.showLanding = showLanding;

  function hideLanding(startRun) {
    if (uiEls.landing) uiEls.landing.classList.remove("dk-show");
    state.uiLanding = false;
    syncPauseButton();
    if (!startRun) return;
    const runner = dino();
    if (!runner || runner.playing) return;
    if (runner.crashed) {
      runner.restart();
      return;
    }
    if (runner.paused) {
      runner.play();
      return;
    }
    // Not playing yet: reuse the game's own jump-to-start key handling.
    dispatchKey("keydown", 32, " ");
    dispatchKey("keyup", 32, " ");
  }
  hooks.hideLanding = hideLanding;

  function buildUi() {
    if (document.getElementById("dk-hud")) return;

    const style = document.createElement("style");
    style.id = "dk-ui-style";
    style.textContent = DK_UI_CSS;
    document.head.appendChild(style);

    const hud = document.createElement("header");
    hud.id = "dk-hud";
    hud.innerHTML =
      '<span class="dk-brand">DINO KING</span>' +
      '<span class="dk-mode-chip" id="dk-mode-chip"></span>' +
      '<span class="dk-hud-stats" id="dk-hud-stats"></span>' +
      '<span class="dk-spacer"></span>' +
      '<button type="button" id="dk-pause-btn" aria-pressed="false">Pause</button>' +
      '<button type="button" id="dk-menu-btn">Menu</button>';
    document.body.appendChild(hud);
    uiEls.hudStats = hud.querySelector("#dk-hud-stats");
    uiEls.pauseBtn = hud.querySelector("#dk-pause-btn");
    hud.querySelector("#dk-mode-chip").textContent =
      state.mode === "daily" ? "DAILY · " + state.seed : "ENDLESS";
    uiEls.pauseBtn.addEventListener("click", () => togglePause());
    hud.querySelector("#dk-menu-btn").addEventListener("click", showLanding);

    const chips = Array.from(ABILITY_BY_ID.values())
      .map((def) => {
        const dur =
          def.id === "laser"
            ? def.params.maxCharges + " charges"
            : Math.round(def.durationFrames / 60) + "s";
        return (
          '<span class="dk-chip dk-' + def.rarity + '"><b>' +
          (GLYPH[def.id] || "?") + "</b>" + def.name +
          " <i>" + def.rarity + " · " + dur + "</i></span>"
        );
      })
      .join("");

    const landing = document.createElement("section");
    landing.id = "dk-landing";
    landing.setAttribute("aria-label", "Dino King menu");
    landing.innerHTML =
      '<div class="dk-card">' +
      '<div class="dk-kicker">CHROME://DINO · ROGUELITE EDITION</div>' +
      "<h1>DINO KING</h1>" +
      '<p class="dk-tag">The exact Chrome dino runner, crowned. Dodge cacti, chain amber streaks, grab relics and chase the King Score — all in the same 1-bit ink.</p>' +
      '<div class="dk-mode-row">' +
      '<button type="button" class="dk-primary" data-dk-mode="endless">▶ Dino King</button>' +
      '<button type="button" data-dk-mode="daily">Daily seed</button>' +
      '<button type="button" data-dk-mode="classic">Classic parity</button>' +
      "</div>" +
      '<div class="dk-stats" id="dk-landing-stats"></div>' +
      '<div class="dk-grid">' +
      '<div class="dk-panel"><h2>HOW TO PLAY</h2><ul>' +
      "<li><kbd>Space</kbd> / <kbd>↑</kbd> jump (again mid-air with Double Jump)</li>" +
      "<li><kbd>↓</kbd> duck &nbsp;·&nbsp; <kbd>Enter</kbd> restart</li>" +
      "<li><kbd>P</kbd> pause &nbsp;·&nbsp; touch buttons on mobile</li>" +
      "<li>Chain amber for streak bonuses; jump past cacti for near-miss points</li>" +
      "</ul></div>" +
      '<div class="dk-panel"><h2>RELICS</h2><div class="dk-chips">' + chips + "</div></div>" +
      "</div>" +
      '<p class="dk-hint">Press <kbd>Space</kbd> to play · <a href="landing.html">Landing page</a></p>' +
      "</div>";
    document.body.appendChild(landing);
    uiEls.landing = landing;
    uiEls.landingStats = landing.querySelector("#dk-landing-stats");
    landing.querySelectorAll("[data-dk-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-dk-mode");
        if (target === "classic") {
          location.href = location.pathname + "?classic=1";
          return;
        }
        if (target !== state.mode) {
          location.href =
            location.pathname +
            (target === "daily" ? "?dk=1&mode=daily" : "?dk=1");
          return;
        }
        hideLanding(true);
      });
    });

    const touch = document.createElement("div");
    touch.id = "dk-touch";
    touch.innerHTML =
      '<button type="button" data-kc="40" data-key="ArrowDown">▼ Duck</button>' +
      '<button type="button" data-kc="38" data-key="ArrowUp">▲ Jump</button>';
    document.body.appendChild(touch);
    touch.querySelectorAll("button").forEach((btn) => {
      const kc = Number(btn.getAttribute("data-kc"));
      const key = btn.getAttribute("data-key");
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        dispatchKey("keydown", kc, key);
      });
      const release = () => dispatchKey("keyup", kc, key);
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointerleave", release);
      btn.addEventListener("pointercancel", release);
    });

    landing.classList.add("dk-show");
    state.uiLanding = true;
    syncHud(true);
  }

  function install() {
    if (window.__dinoKing) return;
    window.__dinoKing = hooks;
    // Keyboard: 1..8 grant an ability (debug / demo path; relics are the
    // real grant path in normal play).
    document.addEventListener("keydown", (e) => {
      if (!DEBUG) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 8) {
        const implemented = Array.from(ABILITY_BY_ID.values()).filter(
          (a) => a.implemented,
        );
        const def = implemented[n - 1];
        if (def) grant(def.id);
      }
    });
    // Double Jump: second press of the jump key while airborne.
    document.addEventListener("keydown", (e) => {
      if (e.keyCode !== 38 && e.keyCode !== 32) return;
      const runner = dino();
      if (!runner || !runner.playing || runner.crashed || runner.paused) return;
      if (!isActive("doublejump")) return;
      const rt = state.active.doublejump;
      if (
        runner.tRex.jumping &&
        rt.jumpsLeft > 0 &&
        state.airborneFrames > 1
      ) {
        rt.jumpsLeft -= 1;
        runner.tRex.startJump(runner.currentSpeed);
      }
    });
    document.addEventListener("visibilitychange", () => {
      const runner = dino();
      if (!runner) return;
      if (document.hidden && runner.playing && !runner.paused) {
        // Match chrome://dino: a hidden tab stops the run.
        runner.stop();
        syncPauseButton();
      }
    });
    // Landing overlay + HUD (Dino King mode only).
    buildUi();
    document.addEventListener("keydown", (e) => {
      if (state.uiLanding) {
        // Dismiss without swallowing the key: the bundle's own handler
        // also receives Space/ArrowUp and starts the run with it.
        if (e.keyCode === 32 || e.keyCode === 38 || e.key === " ") {
          hideLanding(false);
        } else if (e.key === "Enter") {
          e.preventDefault();
          hideLanding(true);
        }
        return;
      }
      if ((e.key === "p" || e.key === "P") && !e.metaKey && !e.ctrlKey && !e.altKey) {
        togglePause();
      }
    });
    console.debug("[dino-king] enabled", { seed, mode });
  }

  // The module executes after the bundle, so the bundle's init() call has
  // already happened. Install directly.
  install();
}
