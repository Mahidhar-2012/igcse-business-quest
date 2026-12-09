// On-phone checks on a photo of handwritten working, before anything is uploaded.
// Pure functions over grey-scale pixels so they can be tested without a browser.

export const MAX_PHOTOS = 3;
export const UPLOAD_LONG_SIDE = 1600; // px: enough to read handwriting, small enough to send quickly
export const LIMITS = { dark: 70, bright: 240, blur: 90, minShortSide: 700 };

/** RGBA bytes -> grey 0..255 (Rec. 601 luma). */
export function toGrey(rgba, width, height) {
  const g = new Float32Array(width * height);
  for (let i = 0, j = 0; j < g.length; i += 4, j += 1) g[j] = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
  return g;
}

export const meanOf = (grey) => grey.reduce((a, b) => a + b, 0) / grey.length;

/** Sharpness: variance of the Laplacian. Blurred photos have weak edges, so a low variance. */
export function sharpness(grey, width, height) {
  let n = 0;
  let sum = 0;
  let sq = 0;
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x;
      const v = grey[i - width] + grey[i + width] + grey[i - 1] + grey[i + 1] - 4 * grey[i];
      sum += v;
      sq += v * v;
      n += 1;
    }
  }
  if (!n) return 0;
  const m = sum / n;
  return sq / n - m * m;
}

/**
 * Problems with a photo, in plain words for the student (empty = fine).
 * `size` is the original photo's { width, height }; grey/width/height are a small analysis copy.
 */
export function photoProblems({ grey, width, height, size }) {
  const out = [];
  const mean = meanOf(grey);
  if (mean < LIMITS.dark) out.push('It is too dark. Move to better light or turn on the flash.');
  else if (mean > LIMITS.bright) out.push('It is washed out. Avoid glare from a lamp or window on the page.');
  if (sharpness(grey, width, height) < LIMITS.blur) out.push('It looks blurred. Hold the phone steady and tap the screen to focus.');
  if (Math.min(size.width, size.height) < LIMITS.minShortSide) out.push('The photo is too small to read. Take it with the camera, not a screenshot.');
  return out;
}

/** Size to scale a photo to for upload, keeping its shape. */
export function uploadSize({ width, height }, longSide = UPLOAD_LONG_SIDE) {
  const k = Math.min(1, longSide / Math.max(width, height));
  return { width: Math.round(width * k), height: Math.round(height * k) };
}
