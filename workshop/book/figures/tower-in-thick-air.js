// ---- The figure: towers seen through air that is thicker the lower it lies. ----

const GROUND = 150;
const STEP = 26;
const NEAR = [128, 206, 284];
const N = 30;
const TOP = 4.7;
// The four degrees of the air, the thickest at the ground. Above them the air is clear.
const THICK = [8, 4, 2, 1];
/** The air that a line of sight crosses, from the eye at height `a` to a point at height `b`, `far` away. Counted in lengths of the thinnest air. */
function crossed(a, b, far, fog) {
  let all = 0;
  const cuts = 48;
  for (let i = 0; i < cuts; i += 1) {
    const h = a + ((b - a) * (i + 0.5)) / cuts;
    all += h < 4 ? THICK[Math.max(0, Math.floor(h))] : 0;
  }
  return ((all / cuts) * Math.hypot(far, b - a) * fog) / 5;
}
const farOf = (i) => (NEAR[i] - N) / STEP;
/** How much of the tower's own dark still reaches the eye. */
const left = (air) => Math.exp(-air / 15);
const grey = (own) => `#${[22, 24, 29].map((v, i) => Math.round([250, 251, 252][i] + (v - [250, 251, 252][i]) * (0.04 + 0.92 * own)).toString(16).padStart(2, '0')).join('')}`;
const PARTS = 5;

const FIGURE = {
  about: 'Towers of one height seen through air that is thicker the lower it lies.',
  size: [360, 300],
  minHeightPx: 540,
  says: true,
  defaults: { eye: 1, fog: 5, tower: 1 },
  parameters: {
    eye: { type: 'number', min: 0.5, max: 4.5, default: 1, step: 0.5 },
    fog: { type: 'number', min: 0, max: 10, default: 5, step: 1 },
    tower: { type: 'number', min: 1, max: 3, default: 1, step: 1 },
  },
  text: {
    en: { title: 'Towers in thick air', eye: 'Height of the eye N', fog: 'Thickness of the air', tower: 'Tower looked at', which: ['the nearest', 'the middle one', 'the farthest'], deg: (v) => `${v} of the air’s four degrees`, ten: (v) => `${v} of 10`,
      say: (w, a, b) => `Of ${w} tower, the top keeps ${Number(a) === 100 ? 'all' : `${a} % of`} its dark, and the foot ${b} %.`, none: 'With no air between, every part keeps its own dark.', row: ['Part, from the top', 'Air crossed', 'Of its dark, % that arrives'], parts: ['A, the top', 'B', 'C', 'D', 'E, the foot'] },
    'es-MX': { title: 'Torres en aire grueso', eye: 'Altura del ojo N', fog: 'Grueso del aire', tower: 'Torre que se mira', which: ['la más cercana', 'la de en medio', 'la más lejana'], deg: (v) => `${v} de los cuatro grados del aire`, ten: (v) => `${v} de 10`,
      say: (w, a, b) => `De la torre ${w.replace(/^la /, '')}, lo alto conserva ${Number(a) === 100 ? 'todo' : `el ${a} % de`} su oscuro, y el pie, el ${b} %.`, none: 'Sin aire de por medio, cada parte conserva su oscuro.', row: ['Parte, desde lo alto', 'Aire que se cruza', 'De su oscuro, % que llega'], parts: ['A, lo alto', 'B', 'C', 'D', 'E, el pie'] },
  },
  parts(s, i) {
    return Array.from({ length: PARTS }, (_, k) => {
      const h = TOP * (1 - (k + 0.5) / PARTS);
      const air = crossed(s.eye, h, farOf(i), s.fog);
      return { h, air, own: left(air) };
    });
  },
  draw(s) {
    const out = [];
    const y = (h) => GROUND - h * STEP;
    THICK.forEach((v, i) => out.push(tag('rect', { x: 0, y: y(i + 1), width: 360, height: STEP, fill: 'currentColor', 'fill-opacity': 0.022 * v * (s.fog / 5) })));
    out.push(line(0, GROUND, 360, GROUND, { 'stroke-width': 1 }));
    NEAR.forEach((x, i) => {
      const seen = i === s.tower - 1;
      out.push(tag('rect', { x: x - 7, y: y(TOP), width: 14, height: TOP * STEP, fill: seen ? 'currentColor' : 'none', 'fill-opacity': 0.85, stroke: 'currentColor', 'stroke-width': 1 }));
      if (seen) for (let k = 0; k <= PARTS; k += 1) out.push(line(N, y(s.eye), x - 7, y(TOP * (1 - k / PARTS)), THIN));
      if (seen) ['A', 'B', 'C', 'D', 'E'].forEach((l, k) => out.push(mark(x + 17, y(TOP * (1 - (k + 0.5) / PARTS)) + 5, l, { 'font-size': 14 })));
    });
    out.push(eye(N, y(s.eye)), mark(10, y(s.eye) + 6, 'N'));
    // Below, what the eye has before it: each tower as large as its distance leaves it, and as dark as the air leaves it.
    const foot = 292;
    [2, 1, 0].forEach((i) => {
      const k = (farOf(0) / farOf(i)) * 22;
      const cx = [70, 200, 300][i];
      this.parts(s, i).forEach(({ own }, j) => {
        const h1 = TOP * k * (1 - j / PARTS);
        out.push(tag('rect', { x: cx - k * 0.75, y: foot - h1, width: k * 1.5, height: (TOP * k) / PARTS + 0.4, fill: grey(own) }));
      });
    });
    out.push(line(0, 170, 360, 170, { 'stroke-width': 0.5, stroke: QUIET }));
    return out.join('');
  },
  say(s, t) {
    if (s.fog === 0) return t.none;
    const p = this.parts(s, s.tower - 1);
    return t.say(t.which[s.tower - 1], Math.round(p[0].own * 100), Math.round(p[4].own * 100));
  },
  rows(s, t) { return this.parts(s, s.tower - 1).map((p, k) => ({ [t.row[0]]: t.parts[k], [t.row[1]]: Math.round(p.air * 10) / 10, [t.row[2]]: Math.round(p.own * 100) })); },
  controls: [
    { type: 'range', key: 'eye', min: 0.5, max: 4.5, step: 0.5, label: (t) => t.eye, value: (t, s) => t.deg(s.eye) },
    { type: 'range', key: 'fog', min: 0, max: 10, label: (t) => t.fog, value: (t, s) => t.ten(s.fog) },
    { type: 'range', key: 'tower', min: 1, max: 3, label: (t) => t.tower, value: (t, s) => t.which[s.tower - 1] },
  ],
  summary: {
    en: 'Above, from the side: an eye, three towers of one height, and air in four degrees, each twice as thick as the one over it. Below, the same towers as that eye has them before it. The foot of a tower is lost before its top, and the farthest tower before the nearest.',
    'es-MX': 'Arriba, de costado: un ojo, tres torres de igual altura y el aire en cuatro grados, cada uno el doble de grueso que el de encima. Abajo, las mismas torres como ese ojo las tiene delante. El pie de una torre se pierde antes que lo alto, y la torre más lejana antes que la cercana.',
  },
  plates: [
    { id: 'the-near-tower', params: {}, label: { en: 'The eye N looks at the nearest tower through the four degrees of the air: its top is dark and its foot is pale.', 'es-MX': 'El ojo N mira la torre más cercana a través de los cuatro grados del aire: lo alto es oscuro y el pie es claro.' } },
    { id: 'the-far-tower', params: { tower: 3, fog: 6 }, label: { en: 'The eye looks at the farthest of three towers of one height: all of it is paler.', 'es-MX': 'El ojo mira la más lejana de tres torres de igual altura: toda ella es más clara.' } },
    { id: 'from-high-up', params: { eye: 4.5, tower: 2 }, label: { en: 'From high up, the eye sees the tops through clear air and the feet through all of it.', 'es-MX': 'Desde lo alto, el ojo ve las cumbres por aire limpio y los pies a través de todo él.' } },
  ],
};
