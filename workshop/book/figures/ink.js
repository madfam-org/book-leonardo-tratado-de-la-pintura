// ---- Shared by the figures of the Treatise: its letters, its eye, its round bodies and its air. ----

/** A letter of the text, as an engraver sets it beside a point. */
const mark = (x, y, s, o = {}) => text(x, y, s, { 'font-family': SERIF, 'font-style': 'italic', 'font-size': 18, 'text-anchor': 'middle', ...o });
const dot = (x, y, r = 2.6) => circle(x, y, r, { fill: 'currentColor', stroke: 'none' });
/** An eye that looks to the right, turned by `deg`. */
const eye = (x, y, deg = 0) => tag('g', { transform: `translate(${at(x)} ${at(y)}) rotate(${at(deg)})` },
  path('M -11 -8 Q -1 -8 5 0 Q -1 8 -11 8', { 'stroke-width': 1.5 }) + circle(-1.5, 0, 2.8, { fill: 'currentColor', stroke: 'none' }));
const THIN = { 'stroke-width': 0.8 };
const DASH = { 'stroke-width': 0.8, 'stroke-dasharray': '4 4' };
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
/** From light, counted as three bands from 0 to 1, to a colour of the screen. */
const ink = (rgb) => `#${rgb.map((v) => Math.round(255 * clamp(v) ** (1 / 2.2)).toString(16).padStart(2, '0')).join('')}`;
const sum = (...lights) => [0, 1, 2].map((i) => lights.reduce((s, l) => s + l[i], 0));
const times = (a, b) => [0, 1, 2].map((i) => a[i] * (typeof b === 'number' ? b : b[i]));

/** A round body: each small patch takes the light that comes to it from each side. `lights`: [{ from: [x, y, z], light: [r, g, b], wide? }]; z comes to the reader. */
function ball(cx, cy, r, body, lights) {
  const patches = [];
  const rings = 8;
  const turn = 36;
  const unit = (v) => { const n = Math.hypot(...v); return v.map((q) => q / n); };
  const from = lights.map((l) => ({ ...l, from: unit(l.from) }));
  const tone = (nx, ny, nz) => ink(times(sum(...from.map((l) => {
    const face = nx * l.from[0] + ny * l.from[1] + nz * l.from[2];
    // A wide light, such as a wall or the sky, still reaches what is turned a little away from it.
    const got = l.wide ? clamp((face + l.wide) / (1 + l.wide)) ** 1.5 : clamp(face);
    return times(l.light, got);
  })), body));
  const edge = (i) => Math.sin((i / rings) * (Math.PI / 2)) * r * (i === rings ? 1.12 : 1);
  for (let i = rings; i >= 1; i -= 1) {
    const mid = ((i - 0.5) / rings) * (Math.PI / 2);
    for (let k = 0; k < turn; k += 1) {
      const [a, b] = [k / turn, (k + 1.1) / turn].map((q) => q * 2 * Math.PI);
      const m = (a + b) / 2;
      const spot = (angle, far) => [cx + Math.cos(angle) * far, cy + Math.sin(angle) * far];
      patches.push(poly([spot(a, edge(i)), spot(b, edge(i)), spot(b, edge(i - 1)), spot(a, edge(i - 1))], { fill: tone(Math.sin(mid) * Math.cos(m), Math.sin(mid) * Math.sin(m), Math.cos(mid)), stroke: false, 'stroke-width': false }));
    }
  }
  // The patches melt into one another, and the outline stays sharp.
  const id = `ball-${Math.round(cx)}-${Math.round(cy)}-${Math.round(r)}`;
  return `<clipPath id="${id}"><circle cx="${at(cx)}" cy="${at(cy)}" r="${at(r)}" /></clipPath><filter id="${id}-soft"><feGaussianBlur stdDeviation="${at(r / 18)}" /></filter><g clip-path="url(#${id})"><g filter="url(#${id}-soft)">${patches.join('')}</g></g>`;
}
