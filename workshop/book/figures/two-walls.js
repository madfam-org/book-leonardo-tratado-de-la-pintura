// ---- The figure: a blue solid between a white wall and a black one, with its tints counted in spoonfuls. ----

const BLUE = [0.16, 0.36, 0.78];
const BLACK = [0.012, 0.012, 0.014];
const WHITE = [0.9, 0.9, 0.88];
const CAM = { back: 190, up: 78, tilt: 0.28, zoom: 400, x: 180, y: 96 };
/** From the solid's own millimetres to the drawing: x to the right, y away from the reader, z up. */
function see([x, y, z]) {
  const [c, s] = [Math.cos(CAM.tilt), Math.sin(CAM.tilt)];
  const [dy, dz] = [y + CAM.back, z - CAM.up];
  const depth = dy * c - dz * s;
  return [CAM.x + (x * CAM.zoom) / depth, CAM.y - ((dy * s + dz * c) * CAM.zoom) / depth];
}
const spin = ([x, y, z], deg) => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]; };
/** Each side of the solid: its corners, where it faces, and how many of four spoonfuls are black. */
function sides(s) {
  const { points, faces } = SOLIDS[s.sides];
  const turned = points.map((p) => spin(p, s.turn));
  return faces.map((f) => {
    const p = f.map((i) => turned[i]);
    const [u, v] = [p[1].map((q, i) => q - p[0][i]), p[2].map((q, i) => q - p[0][i])];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const mid = p[0].map((_, i) => p.reduce((t, q) => t + q[i], 0) / p.length);
    const out = Math.sign(n[0] * mid[0] + n[1] * mid[1] + n[2] * (mid[2] - 23)) / Math.hypot(...n);
    const face = n.map((q) => q * out);
    // The white wall is at the left and the black one at the right. A side takes from each what it has of it in front.
    const dark = (1 + face[0]) / 2;
    const seen = face[0] * -mid[0] + face[1] * (-CAM.back - mid[1]) + face[2] * (CAM.up + 60 - mid[2]) > 0;
    return { p, face, dark, seen, top: face[2] > 0.5, under: face[2] < -0.5 };
  });
}
const tint = (dark) => { const k = 0.75 * dark; return BLUE.map((v, i) => v * (1 - k) + BLACK[i] * k); };
const spoons = (dark) => Math.round(dark * 30) / 10;

const FIGURE = {
  about: 'A blue solid between a white wall and a black wall. Its tints are mixed as the text says, by spoonfuls.',
  size: [360, 268],
  minHeightPx: 480,
  says: true,
  defaults: { sides: '4', turn: 30 },
  parameters: { sides: { type: 'enum', values: ['4', '6', '8', '12'], default: '4' }, turn: { type: 'number', min: 0, max: 90, default: 30, step: 5 } },
  text: {
    en: { title: 'Between a white wall and a black one', sides: 'Sides of the solid', turn: 'Turn', deg: (v) => `${v}°`, square: (a) => `Square: the lights and the darks meet at a corner, ${a} spoonfuls of black apart.`, many: (n, a) => `${n} sides: from one side to the next there are at most ${a} spoonfuls of black.`, row: ['Side, from the white wall round', 'Black, of 4 spoonfuls', 'Blue, of 4 spoonfuls'] },
    'es-MX': { title: 'Entre una pared blanca y otra negra', sides: 'Lados del cuerpo', turn: 'Giro', deg: (v) => `${v}°`, square: (a) => `Cuadrado: los claros y los oscuros se cortan en la esquina, con ${a} cucharadas de negro de diferencia.`, many: (n, a) => `${n} lados: de un lado al siguiente hay cuando más ${a} cucharadas de negro.`, row: ['Lado, desde la pared blanca', 'Negro, de 4 cucharadas', 'Azul, de 4 cucharadas'] },
  },
  ring(s) { return sides(s).filter((q) => !q.top && !q.under).sort((a, b) => Math.atan2(a.face[1], -a.face[0]) - Math.atan2(b.face[1], -b.face[0])); },
  step(s) { const r = this.ring(s); return Math.max(...r.map((q, i) => Math.abs(q.dark - r[(i + 1) % r.length].dark))); },
  draw(s) {
    const wall = (x, fill) => poly([[x, -58, 0], [x, 48, 0], [x, 48, 62], [x, -58, 62]].map(see), { fill: ink(fill), 'stroke-width': 0.8 });
    const all = sides(s);
    const out = [
      poly([[-52, -58, 0], [52, -58, 0], [52, 48, 0], [-52, 48, 0]].map(see), { fill: 'currentColor', 'fill-opacity': 0.06, stroke: 'none' }),
      wall(-52, WHITE), wall(52, BLACK),
      ...all.filter((q) => q.seen && !q.under).map((q) => { const c = ink(q.top ? tint(0.42) : tint(q.dark)); return poly(q.p.map(see), { fill: c, stroke: c, 'stroke-width': 0.6, 'stroke-linejoin': 'round' }); }),
    ];
    // Below, the sides laid out in a row, from the one that looks at the white wall, all the way round.
    const r = this.ring(s);
    const start = r.reduce((b, q, i) => (q.dark < r[b].dark ? i : b), 0);
    const w = 320 / r.length;
    r.forEach((_, i) => {
      const q = r[(start + i) % r.length];
      out.push(tag('rect', { x: 20 + i * w, y: 214, width: w + (i < r.length - 1 ? 0.5 : 0), height: 22, fill: ink(tint(q.dark)) }));
      out.push(text(20 + (i + 0.5) * w, 254, String(spoons(q.dark)), { 'text-anchor': 'middle', 'font-size': r.length > 8 ? 12 : 14 }));
    });
    return out.join('');
  },
  say(s, t) {
    const a = Math.round(this.step(s) * 30) / 10;
    return s.sides === '4' ? t.square(a) : t.many(s.sides, a);
  },
  rows(s, t) {
    const r = this.ring(s);
    const start = r.reduce((b, q, i) => (q.dark < r[b].dark ? i : b), 0);
    return r.map((_, i) => { const q = r[(start + i) % r.length]; return { [t.row[0]]: i + 1, [t.row[1]]: spoons(q.dark), [t.row[2]]: Math.round((4 - spoons(q.dark)) * 10) / 10 }; });
  },
  controls: [
    { type: 'select', key: 'sides', label: (t) => t.sides, options: () => ['4', '6', '8', '12'].map((k) => [k, k]) },
    { type: 'range', key: 'turn', min: 0, max: 90, step: 5, label: (t) => t.turn, value: (t, s) => t.deg(s.turn) },
  ],
  summary: {
    en: 'A blue solid stands between a white wall and a black one. Its darkest tint is three spoonfuls of black to one of blue, and its lightest is blue alone. A square solid passes from one to the other at a corner. With more sides the change is slower, until the solid looks round. The row below lays out the sides, each with its spoonfuls of black.',
    'es-MX': 'Un cuerpo azul está entre una pared blanca y otra negra. Su tinta más oscura lleva tres cucharadas de negro y una de azul; la más clara es azul solo. Un cuerpo cuadrado pasa de una a otra en la esquina. Con más lados el cambio es más lento, hasta que el cuerpo parece redondo. La fila de abajo extiende los lados, cada uno con sus cucharadas de negro.',
  },
  plates: [
    { id: 'square', params: {}, label: { en: 'A square blue solid between a white wall and a black one: light and dark meet at a corner.', 'es-MX': 'Un cuerpo azul cuadrado entre una pared blanca y otra negra: el claro y el oscuro se cortan en la esquina.' } },
    { id: 'nearly-round', params: { sides: '12', turn: 15 }, label: { en: 'The same with twelve sides: the tints go from light to dark by small steps.', 'es-MX': 'Lo mismo con doce lados: las tintas van del claro al oscuro por pasos cortos.' } },
  ],
};
