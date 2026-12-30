/**
 * 1-bit drawing helpers.
 *
 * Dino King's UI constraint is that the runner screen stays identical to
 * chrome://dino: one 600x150 canvas, ink #535353 on #f7f7f7, sprite-digit
 * score. Every Dino King cue (amber, relics, ability glyphs, timer bars,
 * the post-run summary) is therefore drawn on the canvas with hard pixel
 * rectangles. No DOM overlay, no colour, no antialiasing.
 */

export const INK = "#535353";
export const PAPER = "#f7f7f7";

/** 5x7 bitmap font, '#' = ink. */
export const FONT = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ":": [".....", "..#..", ".....", ".....", "..#..", ".....", "....."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
};

export const GLYPH_W = 5;
export const GLYPH_H = 7;
export const GLYPH_ADVANCE = 6;

/** Draw one 5x7 glyph. */
export function drawGlyph(ctx, ch, x, y, scale = 1, color = INK) {
  const rows = FONT[ch] || FONT[" "];
  ctx.fillStyle = color;
  for (let r = 0; r < GLYPH_H; r++) {
    const row = rows[r];
    for (let c = 0; c < GLYPH_W; c++) {
      if (row[c] === "#") {
        ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
      }
    }
  }
}

/** Draw a string; unknown characters render as spaces. */
export function drawText(ctx, text, x, y, scale = 1, color = INK) {
  let cx = x;
  for (const ch of String(text).toUpperCase()) {
    drawGlyph(ctx, ch, cx, y, scale, color);
    cx += GLYPH_ADVANCE * scale;
  }
  return cx;
}

export function textWidth(text, scale = 1) {
  return String(text).length * GLYPH_ADVANCE * scale - scale;
}

/** Hard-edged rectangle (no antialiasing). */
export function drawRect(ctx, x, y, w, h, color = INK) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Small diamond, used for amber shards. */
export function drawDiamond(ctx, cx, cy, r, color = INK) {
  ctx.fillStyle = color;
  for (let i = 0; i < r; i++) {
    const w = r - i;
    ctx.fillRect(Math.round(cx - w), Math.round(cy + i), w * 2 + 1, 1);
    if (i > 0) ctx.fillRect(Math.round(cx - w), Math.round(cy - i), w * 2 + 1, 1);
  }
}

/** Dotted 1-bit ring, used as the invincibility / gigant aura cue. */
export function drawDottedRing(ctx, cx, cy, r, color = INK) {
  ctx.fillStyle = color;
  const steps = Math.max(12, Math.floor(r * 1.2));
  for (let i = 0; i < steps; i++) {
    if (i % 2 === 0) continue;
    const a = (i / steps) * Math.PI * 2;
    ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 2, 2);
  }
}

/**
 * Draw a sprite-digit from the upstream sprite sheet. `textSprite` is the
 * {x, y} origin of the digit strip in the current scale (ldpi or hdpi).
 * Digits are 10x13 with an 11px advance, exactly as DistanceMeter uses.
 */
  // Mirrors DistanceMeter.draw() exactly: the digit offset is scaled FIRST,
  // then the (already scale-correct) strip origin is added. The hdpi table
  // coordinates are NOT 2x the ldpi ones, so this order matters.
export function drawSpriteDigit(ctx, image, textSprite, digit, x, y, scaleFactor) {
  let sourceX = digit * 10;
  let sourceY = 0;
  let sourceWidth = 10;
  let sourceHeight = 13;
  if (scaleFactor === 2) {
    sourceX *= 2;
    sourceWidth *= 2;
    sourceHeight *= 2;
  }
  sourceX += textSprite.x;
  sourceY += textSprite.y;
  ctx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, 10, 13);
}

/** Draw a sprite from the upstream sheet using logical (ldpi) coordinates. */
export function drawSprite(ctx, image, src, dx, dy, dw, dh, scaleFactor) {
  ctx.drawImage(
    image,
    src.x * scaleFactor,
    src.y * scaleFactor,
    src.w * scaleFactor,
    src.h * scaleFactor,
    Math.round(dx),
    Math.round(dy),
    Math.round(dw),
    Math.round(dh),
  );
}
