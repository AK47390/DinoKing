// Dino King smoke + parity test.
//
// Runs the real game inside a real Chromium (Electron) and asserts:
//   1. ?classic=1 renders the same canvas as the vendored chrome://dino mirror
//      (pixel-sampled comparison of the idle scene, <=1% tolerance to absorb
//      the randomized dino blink timing).
//   2. Classic/default pages never install the Dino King layer.
//   3. ?dk=1 starts a run, grants abilities (debug keys), spawns pickups and
//      advances state without console errors.
//
// Usage: xvfb-run -a npx electron tools/smoke.js
const path = require("path");
const { app, BrowserWindow } = require("electron");

const ROOT = path.join(__dirname, "..");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

app.disableHardwareAcceleration();

function makeWindow() {
  return new BrowserWindow({
    width: 800,
    height: 600,
    show: true,
    backgroundColor: "#ffffff",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
}

// Sample the runner canvas: every 4th pixel's RGB. Returns {w,h,fp} or null.
async function canvasFingerprint(win) {
  return win.webContents.executeJavaScript(`(() => {
    const c = document.querySelector(".runner-canvas");
    if (!c) return null;
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    const fp = [];
    for (let i = 0; i < d.length; i += 16) fp.push(d[i], d[i + 1], d[i + 2]);
    return { w: c.width, h: c.height, fp: fp.join(",") };
  })()`);
}

function diffStats(a, b) {
  const A = a.fp.split(",");
  const B = b.fp.split(",");
  let diff = 0;
  const n = Math.min(A.length, B.length);
  for (let i = 0; i < n; i++) if (A[i] !== B[i]) diff++;
  return { diff, total: Math.max(n, 1) };
}

const results = [];
function check(label, ok, extra) {
  results.push({ label, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${extra ? " — " + extra : ""}`);
}

// Start a run with a real Space keypress; falls back to a synthetic keydown
// if the input event path ever fails. Returns the runner state after start.
async function startRun(win) {
  await win.webContents.executeJavaScript("document.body.focus()", true);
  win.webContents.focus();
  win.webContents.sendInputEvent({ type: "keyDown", keyCode: "Space" });
  win.webContents.sendInputEvent({ type: "keyUp", keyCode: "Space" });
  await sleep(500);
  let st = await runnerState(win);
  if (!st || !st.playing) {
    await win.webContents.executeJavaScript(
      `document.dispatchEvent(new KeyboardEvent("keydown",
        { keyCode: 32, which: 32, key: " ", bubbles: true, cancelable: true }))`,
    );
    await sleep(500);
    st = await runnerState(win);
  }
  return st;
}

function runnerState(win) {
  return win.webContents.executeJavaScript(
    `window.DinoGame && window.DinoGame.instance
      ? { playing: window.DinoGame.instance.playing,
          crashed: window.DinoGame.instance.crashed,
          dist: window.DinoGame.instance.distanceRan }
      : null`,
  );
}

async function pressKey(win, key, code) {
  win.webContents.sendInputEvent({ type: "keyDown", keyCode: key });
  win.webContents.sendInputEvent({ type: "keyUp", keyCode: key });
  await sleep(120);
  await win.webContents.executeJavaScript(
    `document.dispatchEvent(new KeyboardEvent("keydown",
      { keyCode: ${code}, which: ${code}, key: "${key}", bubbles: true, cancelable: true }))`,
  );
  await sleep(120);
}

(async () => {
  await app.whenReady();
  const win = makeWindow();
  let errors = [];
  const collectErrors = (wc) => {
    wc.on("console-message", (_e, level, message) => {
      if (level >= 3 && !/audio|autoplay|not allowed|alsa|pulse/i.test(message)) {
        errors.push(String(message));
      }
    });
  };
  collectErrors(win.webContents);

  // ---- 1. Parity: idle canvas of ?classic=1 vs the vendored chrome://dino ----
  const base = makeWindow();
  await base.loadFile(path.join(ROOT, "vendor", "chrome-dino-baseline.html"));
  await sleep(700);
  const baseCanvas = await canvasFingerprint(base);
  check("baseline: canvas present", !!baseCanvas,
    baseCanvas ? `${baseCanvas.w}x${baseCanvas.h}` : "");
  await base.destroy();

  errors = [];
  let parityRatio = 1;
  for (let attempt = 1; attempt <= 3; attempt++) {
    await win.loadFile(path.join(ROOT, "index.html"), { search: "classic=1" });
    await sleep(700);
    const classicCanvas = await canvasFingerprint(win);
    if (baseCanvas && classicCanvas) {
      parityRatio = diffStats(baseCanvas, classicCanvas).diff /
        diffStats(baseCanvas, classicCanvas).total;
      if (parityRatio < 0.01) break; // blink timing was the only difference; retry
    }
  }
  check("classic: canvas parity vs chrome://dino mirror", parityRatio < 0.01,
    `${(parityRatio * 100).toFixed(3)}% of sampled pixels differ`);

  const classicDK = await win.webContents.executeJavaScript("!!window.__dinoKing");
  check("classic: Dino King layer absent", classicDK === false);
  check("classic: no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));

  // ---- 2. Classic run starts with Space ----
  const classicRun = await startRun(win);
  check("classic: Space starts the run", !!(classicRun && classicRun.playing),
    JSON.stringify(classicRun));

  // ---- 3. Default page (no query) is classic too ----
  errors = [];
  await win.loadFile(path.join(ROOT, "index.html"));
  await sleep(500);
  const defaultDK = await win.webContents.executeJavaScript("!!window.__dinoKing");
  check("default: Dino King layer absent", defaultDK === false);
  check("default: no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));

  // ---- 4. Dino King mode ----
  errors = [];
  await win.loadFile(path.join(ROOT, "index.html"), { search: "dk=1&debug=1" });
  await sleep(700);
  const dkInstalled = await win.webContents.executeJavaScript(
    "!!window.__dinoKing && !!window.__dinoKing.state",
  );
  check("dk: layer installed with state", dkInstalled === true);

  // The DK landing overlay is up at start; the same Space press that the
  // game uses to start a run must also dismiss it.
  const landingShown = await win.webContents.executeJavaScript(`(() => {
    const el = document.getElementById("dk-landing");
    return !!el && el.classList.contains("dk-show") &&
      getComputedStyle(el).display !== "none";
  })()`);
  check("dk: landing overlay shown at start", landingShown === true);

  const dkRun = await startRun(win);
  check("dk: Space starts the run", !!(dkRun && dkRun.playing), JSON.stringify(dkRun));

  const landingHidden = await win.webContents.executeJavaScript(`(() => {
    const el = document.getElementById("dk-landing");
    return !!el && !el.classList.contains("dk-show");
  })()`);
  check("dk: Space dismisses landing overlay", landingHidden === true);

  // Debug keys grant in ABILITIES order (all eight now implemented):
  // 1=link, 2=invincibility (keeps the run alive), 3=speed, 4=doublejump,
  // 5=timeslower, 6=magnet, 7=laser, 8=gigantification.
  await pressKey(win, "2", 50);
  await pressKey(win, "4", 52);
  await pressKey(win, "6", 54);
  const dkState = await win.webContents.executeJavaScript(`(() => {
    const s = window.__dinoKing && window.__dinoKing.state;
    if (!s) return null;
    return {
      frames: Math.round(s.frames),
      pickups: s.pickups.length,
      amber: s.amber,
      kingScore: s.kingScore,
      active: Object.keys(s.active),
    };
  })()`);
  check("dk: debug grants activate abilities",
    !!(dkState && ["invincibility", "doublejump", "magnet"].every((id) =>
      dkState.active && dkState.active.includes(id))),
    JSON.stringify(dkState && dkState.active));

  // Remaining launch abilities and their conflict rules: Speed is replaced
  // by Time Slower; Gigantification replaces Invincibility and vice versa,
  // so re-grant Invincibility last to keep the run alive below.
  await pressKey(win, "3", 51); // speed
  const speedGranted = await win.webContents.executeJavaScript(
    `Object.prototype.hasOwnProperty.call(window.__dinoKing.state.active, "speed")`,
  );
  await pressKey(win, "5", 53); // timeslower (conflicts speed)
  await pressKey(win, "1", 49); // link
  await pressKey(win, "7", 55); // laser
  await pressKey(win, "8", 56); // gigantification (conflicts invincibility)
  await pressKey(win, "2", 50); // invincibility back on
  const dkAbilities = await win.webContents.executeJavaScript(`(() => {
    const s = window.__dinoKing.state;
    return {
      active: Object.keys(s.active),
      laserCharges: s.active.laser ? s.active.laser.charges : null,
      popups: Array.isArray(s.popups),
    };
  })()`);
  check("dk: speed replaced by timeslower (conflict)",
    speedGranted === true && !!dkAbilities &&
    !dkAbilities.active.includes("speed") &&
    dkAbilities.active.includes("timeslower"),
    JSON.stringify(dkAbilities && dkAbilities.active));
  check("dk: link + laser granted with charges",
    !!(dkAbilities && dkAbilities.active.includes("link") &&
      dkAbilities.active.includes("laser") &&
      typeof dkAbilities.laserCharges === "number" && dkAbilities.popups),
    JSON.stringify(dkAbilities));
  check("dk: invincibility restored, gigantification replaced",
    !!(dkAbilities && dkAbilities.active.includes("invincibility") &&
      !dkAbilities.active.includes("gigantification")),
    JSON.stringify(dkAbilities && dkAbilities.active));

  await sleep(3500);
  const dkState2 = await win.webContents.executeJavaScript(`(() => {
    const s = window.__dinoKing && window.__dinoKing.state;
    if (!s) return null;
    return {
      frames: Math.round(s.frames),
      pickups: s.pickups.length,
      amber: s.amber,
      kingScore: s.kingScore,
      crashed: window.DinoGame.instance.crashed,
    };
  })()`);
  check("dk: state advances", !!(dkState2 && dkState2.frames > 200), JSON.stringify(dkState2));
  check("dk: pickups appeared",
    !!(dkState2 && (dkState2.pickups > 0 || dkState2.amber > 0 || dkState2.kingScore > 0)),
    JSON.stringify(dkState2));
  check("dk: invincibility kept the run alive", !!(dkState2 && !dkState2.crashed));

  const pauseOk = await win.webContents.executeJavaScript(`(() => {
    const h = window.__dinoKing;
    if (!h || typeof h.togglePause !== "function" || !h.togglePause()) return false;
    const pausedOnce = window.DinoGame.instance.paused === true;
    h.togglePause();
    return pausedOnce && window.DinoGame.instance.paused === false;
  })()`);
  check("dk: pause toggles runner state", pauseOk === true);

  check("dk: no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));

  // ---- 5. Landing page ---------------------------------------------------
  errors = [];
  await win.loadFile(path.join(ROOT, "landing.html"));
  await sleep(500);
  const landingInfo = await win.webContents.executeJavaScript(`(() => {
    const h = document.querySelector("h1");
    const play = document.querySelector("a[href*='dk=1']");
    return { title: h ? h.textContent.trim() : "", play: !!play };
  })()`);
  check("landing: headline + play link present",
    /DINO/.test(landingInfo.title) && landingInfo.play === true,
    JSON.stringify(landingInfo));
  check("landing: no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));

  await win.destroy();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  app.exit(failed === 0 ? 0 : 1);
})().catch((err) => {
  console.error("SMOKE TEST CRASH:", err);
  app.exit(2);
});
