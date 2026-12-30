#!/usr/bin/env python3
"""Build a fully self-contained single-file Dino King: dist/DinoKing.html.

One HTML file with the Chrome offline-page shell, the patched game bundle and
the bundled Dino King layer all inline (assets are data URIs, exactly like the
upstream page). Opens from anywhere — double-click, any static server, no
build step needed. Dino King mode is on by default in this artifact; add
?classic=1 for pure chrome://dino parity.

Usage: python3 tools/build_singlefile.py
Requires: npx esbuild (for bundling src/dk/dk.js).
"""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASELINE = os.path.join(ROOT, "vendor", "chrome-dino-baseline.html")
BUNDLE = os.path.join(ROOT, "vendor", "dino-game.js")
OUT_DIR = os.path.join(ROOT, "dist")
OUT = os.path.join(OUT_DIR, "DinoKing.html")


def build_dk_iife():
    subprocess.run(
        [
            "npx", "--yes", "esbuild@0.24.0",
            os.path.join(ROOT, "src", "dk", "dk.js"),
            "--bundle", "--format=iife", "--minify",
            "--log-level=warning",
            "--outfile=" + os.path.join(OUT_DIR, "dk-bundle.js"),
        ],
        check=True,
        cwd=ROOT,
    )


def main():
    build_dk_iife()
    with open(BASELINE, encoding="utf-8") as fh:
        html = fh.read()
    with open(BUNDLE, encoding="utf-8") as fh:
        bundle = fh.read()
    with open(os.path.join(OUT_DIR, "dk-bundle.js"), encoding="utf-8") as fh:
        dk = fh.read()

    # Replace the baseline's inline game bundle with the patched one, then
    # append the Dino King bundle.
    start = html.find("<script>\n\n    (function () {")  # esbuild IIFE opener
    if start < 0:
        # Fallback: the game bundle is the last <script> before </body>.
        start = html.rfind("<script>")
    end = html.find("</script>", start)
    assert start >= 0 and end > start, "could not locate the game bundle"

    singlefile = (
        html[:start]
        + "<script>\n" + bundle + "\n</script>\n"
        + "<script>window.DK_FORCE = true;</script>\n"
        + "<script>\n" + dk + "\n</script>\n"
        + html[end + len("</script>"):]
    )
    banner = (
        "<!-- Dino King single-file build. Dino King mode is ON by default;\n"
        "     open with ?classic=1 for the exact chrome://dino parity page.\n"
        "     Chromium game assets BSD-3-Clause (c) The Chromium Authors;\n"
        "     Dino King layer MIT. Regenerate with tools/build_singlefile.py. -->\n"
    )
    singlefile = singlefile.replace("<!doctype html>", "<!doctype html>\n" + banner, 1)

    os.makedirs(OUT_DIR, exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(singlefile)
    kb = os.path.getsize(OUT) / 1024
    print("wrote dist/DinoKing.html (%.0f KB)" % kb)


if __name__ == "__main__":
    sys.exit(main())
