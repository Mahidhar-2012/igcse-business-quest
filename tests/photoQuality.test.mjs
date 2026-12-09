// Photo checks run on the phone before upload: dark, washed-out, blurred and too-small photos are caught.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { photoProblems, sharpness, toGrey, uploadSize } = await import('../src/exam/photoQuality.js');

const W = 120, H = 90;
/** A page of "handwriting": light paper with dark strokes; `blur` smooths it, `base` sets the paper tone. */
function page({ base = 225, ink = 40, blur = 0 } = {}) {
  let g = new Float32Array(W * H).fill(base);
  for (let y = 10; y < H - 10; y += 8) for (let x = 8; x < W - 8; x += 1) if ((x * 7 + y) % 5 < 2) g[y * W + x] = ink;
  for (let k = 0; k < blur; k += 1) {
    const n = new Float32Array(g);
    for (let y = 1; y < H - 1; y += 1) for (let x = 1; x < W - 1; x += 1) {
      const i = y * W + x;
      n[i] = (g[i] * 4 + g[i - 1] + g[i + 1] + g[i - W] + g[i + W]) / 8;
    }
    g = n;
  }
  return g;
}
const big = { width: 3000, height: 4000 };

test('a clear, well-lit page passes', () => {
  assert.deepEqual(photoProblems({ grey: page(), width: W, height: H, size: big }), []);
});
test('a dark page is caught', () => {
  assert.match(photoProblems({ grey: page({ base: 50, ink: 10 }), width: W, height: H, size: big }).join(), /too dark/);
});
test('glare is caught', () => {
  assert.match(photoProblems({ grey: page({ base: 255, ink: 230 }), width: W, height: H, size: big }).join(), /washed out/);
});
test('a blurred page is caught, and blur lowers sharpness', () => {
  assert.ok(sharpness(page({ blur: 6 }), W, H) < sharpness(page(), W, H) / 10);
  assert.match(photoProblems({ grey: page({ blur: 6 }), width: W, height: H, size: big }).join(), /blurred/);
});
test('a tiny photo is caught', () => {
  assert.match(photoProblems({ grey: page(), width: W, height: H, size: { width: 400, height: 300 } }).join(), /too small/);
});
test('helpers', () => {
  assert.deepEqual(uploadSize({ width: 3000, height: 4000 }), { width: 1200, height: 1600 });
  assert.deepEqual(uploadSize({ width: 800, height: 600 }), { width: 800, height: 600 });
  assert.deepEqual([...toGrey(new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]), 2, 1)].map(Math.round), [255, 0]);
});
