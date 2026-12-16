import fs from 'node:fs';
import { PNG } from 'pngjs';
import { contours } from 'd3-contour';

const [tileDir, out] = process.argv.slice(2);
const Z = 10, X0 = 264, X1 = 272, Y0 = 400, Y1 = 402, T = 256;
const W = (X1 - X0 + 1) * T, H = (Y1 - Y0 + 1) * T;
const elev = new Float32Array(W * H);
for (let tx = X0; tx <= X1; tx++) for (let ty = Y0; ty <= Y1; ty++) {
  const png = PNG.sync.read(fs.readFileSync(`${tileDir}/${tx}_${ty}.png`));
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const i = (y * T + x) * 4, d = png.data;
    elev[((ty - Y0) * T + y) * W + (tx - X0) * T + x] = d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768;
  }
}
// Downsample 3x with box average: smoother, lighter lines.
const S = 3, w = Math.floor(W / S), h = Math.floor(H / S);
const grid = new Float64Array(w * h);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  let s = 0;
  for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) s += elev[(y * S + dy) * W + x * S + dx];
  grid[y * w + x] = (s / (S * S)) * 3.28084; // feet
}
const rdp = (pts, eps) => {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const dist = Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len;
    if (dist > max) { max = dist; idx = i; }
  }
  if (max <= eps) return [a, b];
  return [...rdp(pts.slice(0, idx + 1), eps).slice(0, -1), ...rdp(pts.slice(idx), eps)];
};
// Gaussian blur (separable) so contours read as smooth terrain, not noise.
const SIG = +(process.env.SIG || 2.5), R = Math.ceil(SIG * 3);
const kern = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-((i - R) ** 2) / (2 * SIG * SIG)));
const ksum = kern.reduce((a, b) => a + b);
const blur = (src, horiz) => { const dst = new Float64Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0;
    for (let k = -R; k <= R; k++) { const xx = horiz ? Math.min(w - 1, Math.max(0, x + k)) : x, yy = horiz ? y : Math.min(h - 1, Math.max(0, y + k)); s += src[yy * w + xx] * kern[k + R]; }
    dst[y * w + x] = s / ksum; }
  return dst; };
const smooth = blur(blur(grid, true), false);
// Catmull-Rom through simplified points -> cubic beziers.
const f = (n) => +n.toFixed(1);
const curve = (p) => { const n = p.length; let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n - 1; i++) { const p0 = p[(i - 1 + n - 1) % (n - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[(i + 2) % (n - 1)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`; }
  return d + 'Z'; };
const levels = [];
for (let ft = 500; ft <= 2000; ft += 100) {
  const [mp] = contours().size([w, h]).thresholds([ft])(smooth);
  let d = '';
  for (const poly of mp.coordinates) for (const ring of poly) {
    if (ring.length < +(process.env.MINLEN || 40)) continue; // drop specks
    const mid = ring.length >> 1;
    const pts = [...rdp(ring.slice(0, mid + 1), +(process.env.EPS || 1.2)).slice(0, -1), ...rdp(ring.slice(mid), +(process.env.EPS || 1.2))];
    if (pts.length < 4) continue;
    d += curve(pts);
  }
  levels.push({ ft, d });
}
const px = (lat, lon) => {
  const n = 2 ** Z, r = lat * Math.PI / 180;
  const gx = (lon + 180) / 360 * n, gy = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n;
  return [+(((gx - X0) * T) / S).toFixed(1), +(((gy - Y0) * T) / S).toFixed(1)];
};
const town = (name, lat, lon) => { const [x, y] = px(lat, lon); return { name, x, y, ft: Math.round(grid[Math.round(y) * w + Math.round(x)]) }; };
const towns = [town('Nashville', 36.1627, -86.7816), town('Cookeville', 36.1628, -85.5016), town('Crossville', 35.9489, -85.0269)];
fs.writeFileSync(out, JSON.stringify({ width: w, height: h, levels, towns }));
console.log(w, h, towns, levels.map(l => `${l.ft}:${l.d.length}`).join(' '));
