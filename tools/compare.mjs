// compare.mjs — pixel-diff two PNGs (reference vs render), normalizing width.
//
// Usage:
//   node compare.mjs <reference.png> <candidate.png> [diff-out.png]
//
// Prints a JSON line: { mismatchPct, diffPixels, totalPixels, out }
// Note: pixel diff is a *regression guard* for stable chrome (header/footer/buttons).
// Real product photos differ from Figma mockups, so for product rows trust the
// vision-based judgment, not this number.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const [refPath, candPath, diffOut] = process.argv.slice(2);
if (!refPath || !candPath) {
  console.error('usage: node compare.mjs <reference.png> <candidate.png> [diff-out.png]');
  process.exit(2);
}

function read(p) {
  return PNG.sync.read(fs.readFileSync(p));
}

// Resize by nearest-neighbour to a target width/height (keeps things dependency-free).
function resize(src, w, h) {
  const dst = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    const sy = Math.min(src.height - 1, Math.floor((y * src.height) / h));
    for (let x = 0; x < w; x++) {
      const sx = Math.min(src.width - 1, Math.floor((x * src.width) / w));
      const si = (sy * src.width + sx) << 2;
      const di = (y * w + x) << 2;
      dst.data[di] = src.data[si];
      dst.data[di + 1] = src.data[si + 1];
      dst.data[di + 2] = src.data[si + 2];
      dst.data[di + 3] = src.data[si + 3];
    }
  }
  return dst;
}

let ref = read(refPath);
let cand = read(candPath);

// Normalize candidate to the reference's dimensions so heights/widths align.
const W = ref.width;
const H = ref.height;
if (cand.width !== W || cand.height !== H) cand = resize(cand, W, H);

const diff = new PNG({ width: W, height: H });
const diffPixels = pixelmatch(ref.data, cand.data, diff.data, W, H, { threshold: 0.12, includeAA: false });
const totalPixels = W * H;
const out = diffOut || path.join(path.dirname(candPath), 'diff-' + path.basename(candPath));
fs.writeFileSync(out, PNG.sync.write(diff));

console.log(
  JSON.stringify({
    mismatchPct: +((100 * diffPixels) / totalPixels).toFixed(2),
    diffPixels,
    totalPixels,
    dims: `${W}x${H}`,
    out,
  })
);
