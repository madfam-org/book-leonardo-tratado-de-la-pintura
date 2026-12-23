// ---- The figure: a man with a load on one shoulder, and the line of all the weight. ----

const FOOT = [176, 252];
const MAN = 70;
const HIP = 104;
const BACK = 78;
/** Body parts as shares of the man's weight, with how far up the bending part each one lies. */
const LEGS = 0.36;
const TRUNK = 0.5;
const HEAD = 0.14;
const rad = (d) => (d * Math.PI) / 180;
/** The trunk turns about the hip by `lean` degrees, away from the load. */
function pose(lean) {
  const hip = [FOOT[0] - lean * 0.25, FOOT[1] - HIP];
  const up = (far, side) => [hip[0] - Math.sin(rad(lean)) * far + Math.cos(rad(lean)) * side, hip[1] - Math.cos(rad(lean)) * far - Math.sin(rad(lean)) * side];
  return { hip, neck: up(BACK, 0), head: up(BACK + 21, -1), loaded: up(BACK - 5, 23), free: up(BACK - 5, -23), sack: up(BACK + 15, 33), up };
}
function centre(load, lean) {
  const p = pose(lean);
  const of = [[LEGS * MAN, (FOOT[0] + p.hip[0]) / 2 + 2], [TRUNK * MAN, p.up(BACK * 0.52, 0)[0]], [HEAD * MAN, p.head[0]], [load, p.sack[0]]];
  return of.reduce((s, [w, x]) => s + w * x, 0) / (MAN + load);
}
/** The lean that brings all the weight over the foot. */
function needed(load) {
  let [lo, hi] = [-5, 40];
  for (let i = 0; i < 40; i += 1) { const m = (lo + hi) / 2; if (centre(load, m) > FOOT[0]) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

const FIGURE = {
  about: 'A man who carries a load on one shoulder bends to the other side until all the weight stands over his foot.',
  size: [360, 268],
  minHeightPx: 470,
  says: true,
  defaults: { load: 25, bends: true },
  parameters: { load: { type: 'number', min: 0, max: 60, default: 25, step: 5 }, bends: { type: 'boolean', default: true } },
  glide: ['load'],
  text: {
    en: { title: 'A load on one shoulder', load: 'Load', kg: (v) => `${v} kg on a man of ${MAN} kg`, bends: 'The man bends', none: 'With no load the man stands upright, and the line of his weight falls through his foot.',
      held: (l, d) => `With ${l} kg on one shoulder he leans ${d}° to the other side, and the line of all the weight falls through the foot.`, falls: (l, c) => `Upright under ${l} kg, the line of all the weight falls ${c} cm outside the middle of the foot: he goes down.`, row: ['Measure', 'Value'], names: ['Load, kg', 'Lean of the body, degrees', 'All the weight, cm to the side of the foot', 'Loaded shoulder above the free one, cm'] },
    'es-MX': { title: 'Un peso sobre un ombro', load: 'Peso', kg: (v) => `${v} kg sobre un hombre de ${MAN} kg`, bends: 'El hombre se dobla', none: 'Sin carga el hombre está derecho, y la línea de su peso cae por el pie.',
      held: (l, d) => `Con ${l} kg en un hombro se inclina ${d}° al lado opuesto, y la línea de todo el peso cae por el pie.`, falls: (l, c) => `Derecho bajo ${l} kg, la línea de todo el peso cae ${c} cm fuera del medio del pie: se va abajo.`, row: ['Medida', 'Valor'], names: ['Peso, kg', 'Inclinación del cuerpo, grados', 'Todo el peso, cm al lado del pie', 'Hombro cargado sobre el libre, cm'] },
  },
  now(s) {
    const lean = s.bends ? needed(s.load) - needed(0) * (s.load === 0 ? 1 : 0) : 0;
    const p = pose(lean);
    const cm = 172 / 230;
    return { lean, p, x: centre(s.load, lean), off: (centre(s.load, lean) - FOOT[0]) * cm, rise: (p.free[1] - p.loaded[1]) * cm };
  },
  draw(s) {
    const { p, x } = this.now(s);
    const [fx, fy] = FOOT;
    const limb = (pts, w) => path(`M ${pts.map((q) => `${at(q[0])} ${at(q[1])}`).join(' L ')}`, { 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const curve = (a, c, b, w) => path(`M ${at(a[0])} ${at(a[1])} Q ${at(c[0])} ${at(c[1])} ${at(b[0])} ${at(b[1])}`, { 'stroke-width': w, 'stroke-linecap': 'round' });
    const side = Math.cbrt(s.load / 60) * 46;
    const falls = Math.abs(x - fx) > 12;
    return [
      line(40, fy + 4, 320, fy + 4, { 'stroke-width': 1 }),
      // The free leg, which carries nothing, only touches the ground.
      limb([[p.hip[0] - 8, p.hip[1]], [p.hip[0] - 34, fy - 52], [p.hip[0] - 50, fy]], 9), limb([[p.hip[0] - 50, fy], [p.hip[0] - 62, fy + 0.5]], 6),
      limb([[p.hip[0] + 6, p.hip[1]], [fx + 4, fy - 52], [fx, fy]], 11), limb([[fx, fy], [fx - 14, fy + 0.5]], 6),
      // The trunk, from the hips to the shoulders.
      path(`M ${at(p.hip[0] - 14)} ${at(p.hip[1] + 6)} Q ${at(p.up(34, -10)[0])} ${at(p.up(34, -10)[1])} ${at(p.free[0])} ${at(p.free[1])} L ${at(p.loaded[0])} ${at(p.loaded[1])} Q ${at(p.up(34, 11)[0])} ${at(p.up(34, 11)[1])} ${at(p.hip[0] + 14)} ${at(p.hip[1] + 6)} Z`, { fill: 'currentColor', 'stroke-width': 5, 'stroke-linejoin': 'round' }),
      tag('ellipse', { cx: p.head[0], cy: p.head[1], rx: 10.5, ry: 14, fill: 'currentColor', transform: `rotate(${at(-this.now(s).lean * 0.5)} ${at(p.head[0])} ${at(p.head[1])})` }),
      curve(p.free, [p.free[0] - 16, p.free[1] + 32], [p.free[0] - 13, p.free[1] + 66], 7.5),
      s.load > 0 ? tag('rect', { x: p.sack[0] - side / 2 + 3, y: p.sack[1] - side + 14, width: side, height: side, rx: side * 0.28, fill: 'currentColor', 'fill-opacity': 0.16, stroke: 'currentColor', 'stroke-width': 1.4, transform: `rotate(${at(-this.now(s).lean * 0.6)} ${at(p.sack[0])} ${at(p.sack[1])})` }) : '',
      s.load > 0 ? limb([p.loaded, [p.loaded[0] + 19, p.loaded[1] + 17], [p.sack[0] + side * 0.42, p.sack[1] + 6]], 7) : curve(p.loaded, [p.loaded[0] + 16, p.loaded[1] + 32], [p.loaded[0] + 13, p.loaded[1] + 66], 7.5),
      // The line of all the weight.
      line(x, 6, x, fy + 14, { 'stroke-width': falls ? 2.4 : 1.2, 'stroke-dasharray': '7 4' }), poly([[x - 5, fy + 8], [x + 5, fy + 8], [x, fy + 16]], { fill: 'currentColor', stroke: 'none' }),
    ].join('');
  },
  say(s, t) {
    const { lean, off } = this.now(s);
    if (s.load === 0) return t.none;
    return s.bends ? t.held(s.load, Math.round(lean)) : t.falls(s.load, Math.round(Math.abs(off)));
  },
  rows(s, t) {
    const { lean, off, rise } = this.now(s);
    return [s.load, Math.round(lean), Math.round(off), Math.round(rise)].map((v, i) => ({ [t.row[0]]: t.names[i], [t.row[1]]: v }));
  },
  controls: [
    { type: 'range', key: 'load', min: 0, max: 60, step: 5, label: (t, s) => `${t.load}: ${s.load} kg`, value: (t, s) => t.kg(s.load) },
    { type: 'check', key: 'bends', label: (t) => t.bends },
  ],
  summary: {
    en: 'A man stands on one leg with a load on his shoulder, seen from the front. The broken line falls from the centre of all the weight, his own and the load. While he bends away from the load it passes through the foot. If he stays upright it falls outside, and he cannot stand.',
    'es-MX': 'Un hombre se apoya en una pierna con un peso en el hombro, visto de frente. La línea cortada cae desde el centro de todo el peso, el suyo y el de la carga. Mientras se dobla al lado contrario, pasa por el pie. Si se queda derecho, cae fuera, y no puede sostenerse.',
  },
  plates: [
    { id: 'the-man-bends', params: {}, label: { en: 'The man bends away from his load: the loaded shoulder is higher, and the line of all the weight falls through the foot.', 'es-MX': 'El hombre se dobla al lado contrario de su carga: el hombro cargado queda más alto, y la línea de todo el peso cae por el pie.' } },
    { id: 'the-man-upright', params: { load: 45, bends: false }, label: { en: 'Upright under a heavy load: the line of all the weight falls outside the foot.', 'es-MX': 'Derecho bajo un gran peso: la línea de todo el peso cae fuera del pie.' } },
  ],
};
