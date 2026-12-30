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

  function spawnAmber() {
    const baseY = 45 + state.streams.relic.int(0, 75);
    const n = state.streams.relic.int(3, 6);
    const startX = 600 + 20;
    for (let i = 0; i < n; i++) {
      state.pickups.push({
        kind: "amber",
        x: startX + i * 22,
        y: Math.max(35, Math.min(120, baseY + (i % 2 ? -14 : 10))),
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
      state.kingScore += 25;
      return;
    }
    if (p.kind === "relic") {
      grant(p.abilityId);
    }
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
        if (rt.remaining <= 0) {
          delete state.active[id];
          if (id === "link") state.kingScore += 500;
        }
      }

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
      }
      if (out.destroyed) state.kingScore += 100;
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
      state.store.recordRun({
        distance,
        amber: state.amber,
        seed: state.mode === "daily" ? state.seed : null,
        mode: state.mode,
      });
    },
  };

  // Read-only access for tests and the devtools console.
  hooks.state = state;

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
      }
    });
    console.debug("[dino-king] enabled", { seed, mode });
  }

  // The module executes after the bundle, so the bundle's init() call has
  // already happened. Install directly.
  install();
}
