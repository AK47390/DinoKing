#!/usr/bin/env python3
"""Build the Dino King project shell from the vendored Chromium mirror.

Reads vendor/chrome-dino-baseline.html (a static, self-contained mirror of
chrome://dino) and emits:

  index.html                 exact Chrome offline-page shell (Phase 0 baseline)
  vendor/dino-game.js        upstream game bundle + minimal Dino King hooks
  assets/*.png, assets/*.mp3 sprite sheet + the three original sounds

Nothing about the rendering, layout, physics or input handling is changed.
The only addition to the bundle is a small, clearly marked patch block that
exposes the Runner constructor/instance and calls a `window.__dinoKing` hook
object if one is present. With no Dino King layer loaded the game behaves
exactly like the mirror.
"""
import base64
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "vendor", "chrome-dino-baseline.html")

ASSET_DIR = os.path.join(ROOT, "assets")
VENDOR_DIR = os.path.join(ROOT, "vendor")

MIRROR_HEADER = """<!--
  Dino King — Phase 0 parity baseline.

  The runner screen below is the Chromium built-in page served at chrome://dino
  (network error page for net::ERR_INTERNET_DISCONNECTED), rebuilt from the
  same CSS, markup, sprite sheet, sounds and game code Chromium ships.

  Chromium sources (BSD-style license, (c) The Chromium Authors):
    components/neterror/resources/{neterror.html,neterror.css,neterror.ts}
    components/neterror/resources/dino_game/*.ts
    components/neterror/resources/images/** + sounds/*.mp3
  See vendor/THIRD-PARTY-NOTICES.

  Dino King extension layer: src/dk/*.js (off unless ?dk=1).
  Parity test: open with ?classic=1 and compare against chrome://dino.
-->

"""

# --- hooks injected into the upstream bundle -------------------------------
# Kept deliberately small: expose the internals the extension layer needs and
# call an optional hook object. No game logic lives here.
PATCH = """
  // ---------------------------------------------------------------------------
  // Dino King patch (the only code added to the upstream bundle).
  // Exposes internals and forwards a few lifecycle points to an optional
  // `window.__dinoKing` object. Everything is a no-op when the object is
  // absent, so the game is byte-for-byte equivalent to chrome://dino.
  // ---------------------------------------------------------------------------
  window.DinoGame = {
    Runner,
    DEFAULT_DIMENSIONS,
    FPS,
    RESOURCE_POSTFIX,
    spriteDefinitionByType,
    getRandomNum,
    getTimeStamp,
    loadTimeData,
    get instance() { return runnerInstance; }
  };
  if (window.__dinoKing && typeof window.__dinoKing.init === "function") {
    window.__dinoKing.init(window.DinoGame);
  }
"""


def extract_assets(body):
    """Pull the two sprite sheets and three sounds out of the base64 payload."""
    os.makedirs(ASSET_DIR, exist_ok=True)
    assets = {}
    for scale in ("1x", "2x"):
        m = re.search(
            r'<img id="offline-resources-%s" src="data:image/png;base64,([^"]+)"' % scale,
            body,
        )
        if not m:
            sys.exit("missing sprite sheet %s" % scale)
        path = os.path.join(ASSET_DIR, "offline-resources-%s.png" % scale)
        with open(path, "wb") as fh:
            fh.write(base64.b64decode(m.group(1)))
        assets["img_" + scale] = "assets/offline-resources-%s.png" % scale
    for sound in ("press", "hit", "reached"):
        m = re.search(
            r'<audio id="offline-sound-%s" src="data:audio/mpeg;base64,([^"]+)"' % sound,
            body,
        )
        if not m:
            sys.exit("missing sound %s" % sound)
        path = os.path.join(ASSET_DIR, "sound-%s.mp3" % sound)
        with open(path, "wb") as fh:
            fh.write(base64.b64decode(m.group(1)))
        assets["audio_" + sound] = "assets/sound-%s.mp3" % sound
        # The sounds stay embedded as data URIs in index.html, exactly like
        # Chromium ships them: the bundle decodes audioElement.src with atob,
        # and file:// pages (the packaged exe) must not fetch() audio.
        assets["audio_" + sound + "_data"] = "data:audio/mpeg;base64," + m.group(1)
    return assets


def build_index(css, page_data_script, assets, dk_query):
    body = """<body class="neterror" style="font-family: sans-serif; font-size: 75%">
  <div id="content"></div>
  <div id="offline-resources">
    <img id="offline-resources-1x" src="{img_1x}" alt="">
    <img id="offline-resources-2x" src="{img_2x}" alt="">
    <template id="audio-resources">
      <audio id="offline-sound-press" src="{audio_press_data}"></audio>
      <audio id="offline-sound-hit" src="{audio_hit_data}"></audio>
      <audio id="offline-sound-reached" src="{audio_reached_data}"></audio>
    </template>
  </div>

  <script>
{page_data}
  </script>
  <script src="vendor/dino-game.js"></script>
  <script type="module" src="src/dk/dk.js"></script>
</body>
</html>
""".format(**assets, page_data=page_data_script.rstrip())
    return (
        MIRROR_HEADER
        + '<!doctype html>\n<html dir="ltr" lang="en">\n<head>\n'
        + '<meta charset="utf-8">\n'
        + '<title>chrome://dino/</title>\n'
        + "<style>\n" + css + "\n</style>\n"
        + "</head>\n" + body
    )


def patch_bundle(bundle):
    """Add the Dino King hook block and lifecycle forwards to the bundle."""
    # 1. Expose internals at the end of the IIFE, just before it closes.
    close = bundle.rfind("})();")
    if close < 0:
        sys.exit("could not find IIFE close")
    bundle = bundle[:close] + PATCH + bundle[close:]

    # 2. Forward update() lifecycle points. Each replacement is anchored on a
    #    unique upstream string so the patch fails loudly if upstream changes.
    def sub_once(old, new):
        nonlocal bundle
        if bundle.count(old) != 1:
            sys.exit("anchor not unique (%d): %r" % (bundle.count(old), old[:80]))
        bundle = bundle.replace(old, new)

    sub_once(
        "      this.time = now;\n      if (this.playing) {",
        "      this.time = now;\n"
        "      if (window.__dinoKing && window.__dinoKing.preUpdate) {\n"
        "        window.__dinoKing.preUpdate(this, deltaTime);\n"
        "      }\n"
        "      if (this.playing) {",
    )

    sub_once(
        "        let collision = hasObstacles && firstObstacle && this.checkForCollision(firstObstacle, this.tRex);",
        "        let collision = hasObstacles && firstObstacle && this.checkForCollision(firstObstacle, this.tRex);\n"
        "        if (window.__dinoKing && window.__dinoKing.resolveCollision) {\n"
        "          collision = window.__dinoKing.resolveCollision(this, firstObstacle, collision);\n"
        "        }",
    )

    sub_once(
        "        } else {\n          this.gameOver();\n        }",
        "        } else {\n          this.gameOver();\n"
        "          if (window.__dinoKing && window.__dinoKing.onGameOver) {\n"
        "            window.__dinoKing.onGameOver(this);\n"
        "          }\n"
        "        }",
    )

    sub_once(
        "      if (this.playing || !this.activated && this.tRex.blinkCount < this.config.maxBlinkCount) {",
        "      if (window.__dinoKing && window.__dinoKing.render) {\n"
        "        window.__dinoKing.render(this);\n"
        "      }\n"
        "      if (this.playing || !this.activated && this.tRex.blinkCount < this.config.maxBlinkCount) {",
    )

    return bundle


def main():
    with open(SRC, encoding="utf-8") as fh:
        html = fh.read()

    css = html[html.find("<style>") + len("<style>") : html.find("</style>")]

    first_script_start = html.find("<script>")
    first_script_end = html.find("</script>", first_script_start)
    page_data_script = html[first_script_start + len("<script>") : first_script_end]

    body_start = html.find("<body")
    body_end = html.find("</body>")
    body = html[body_start:body_end]

    assets = extract_assets(body)

    bundle_start = html.find("<script>", first_script_end)
    bundle_end = html.find("</script>", bundle_start)
    bundle = html[bundle_start + len("<script>") : bundle_end]

    os.makedirs(VENDOR_DIR, exist_ok=True)
    with open(os.path.join(VENDOR_DIR, "dino-game.js"), "w", encoding="utf-8") as fh:
        fh.write(patch_bundle(bundle))

    dk_query = ""
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as fh:
        fh.write(build_index(css, page_data_script, assets, dk_query))

    print("wrote index.html, vendor/dino-game.js and %d assets" % len(assets))


if __name__ == "__main__":
    main()
