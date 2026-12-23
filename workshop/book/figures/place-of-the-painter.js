// ---- The figure: where the painter stands, between the window and the model. Seen from above. ----

const MODEL = [122, 112];
const WINDOW = [[30, 40], [30, 90]];
const M = [30, 65];
const toward = Math.atan2(M[1] - MODEL[1], M[0] - MODEL[0]);
// Facing the model, the painter has the window at the left.
const SIDE = -1;
const rad = (d) => (d * Math.PI) / 180;
/** The share of what the painter sees of a round model that is in the light. */
const lit = (deg) => (1 + Math.cos(rad(deg))) / 2;

const FIGURE = {
  about: 'The painter, the window and the model from above, with the model as the painter sees it.',
  size: [360, 206],
  minHeightPx: 380,
  says: true,
  defaults: { place: 80 },
  parameters: { place: { type: 'number', min: 10, max: 170, default: 80, step: 5 } },
  text: {
    en: { title: 'The painter, the light and the model', place: 'Turn from the light M', deg: (v) => `${v}°`, say: (a) => `Of what the painter sees of the model, ${a} % is in the light and ${100 - a} % in the shadow.`, row: ['Part of the model', 'Of what is seen, %'], names: ['In the light', 'In the shadow'] },
    'es-MX': { title: 'El pintor, la luz y el modelo', place: 'Giro desde la luz M', deg: (v) => `${v}°`, say: (a) => `De lo que el pintor ve del modelo, el ${a} % está en la luz y el ${100 - a} % en la sombra.`, row: ['Parte del modelo', 'De lo que se ve, %'], names: ['En la luz', 'En la sombra'] },
  },
  draw(s) {
    // The painter goes round the model from the side of the window, through the front of the room.
    const turn = -rad(s.place);
    const way = toward + turn;
    const q = [MODEL[0] + Math.cos(way) * 70, MODEL[1] + Math.sin(way) * 70];
    const r = 20;
    const edge = [toward + Math.PI / 2, toward - Math.PI / 2].map((k) => [MODEL[0] + Math.cos(k) * r, MODEL[1] + Math.sin(k) * r]);
    return [
      line(30, 4, 30, WINDOW[0][1], { 'stroke-width': 5 }), line(30, WINDOW[1][1], 30, 202, { 'stroke-width': 5 }), line(30, WINDOW[0][1], 30, WINDOW[1][1], THIN),
      mark(12, WINDOW[0][1] + 6, 'A'), mark(12, WINDOW[1][1] + 6, 'B'), mark(12, M[1] + 6, 'M'),
      line(...M, MODEL[0] + Math.cos(toward) * 24, MODEL[1] + Math.sin(toward) * 24, DASH),
      circle(...MODEL, r, { 'stroke-width': 1.2 }),
      path(`M ${at(edge[0][0])} ${at(edge[0][1])} A ${r} ${r} 0 0 1 ${at(edge[1][0])} ${at(edge[1][1])} Z`, { fill: 'currentColor', 'stroke-width': 1.2 }),
      eye(q[0], q[1], (Math.atan2(MODEL[1] - q[1], MODEL[0] - q[0]) * 180) / Math.PI), line(q[0] + (MODEL[0] - q[0]) * 0.14, q[1] + (MODEL[1] - q[1]) * 0.14, MODEL[0] + (q[0] - MODEL[0]) * 0.3, MODEL[1] + (q[1] - MODEL[1]) * 0.3, THIN),
      mark(q[0] + (q[0] - MODEL[0]) * 0.22, q[1] + (q[1] - MODEL[1]) * 0.22 + 6, 'D'),
      line(222, 14, 222, 192, { 'stroke-width': 0.5, stroke: QUIET }),
      // The model as the painter has it in front, with the window at one side or behind the painter.
      ball(294, 104, 60, [0.8, 0.78, 0.74], [{ from: [Math.sin(rad(s.place)) * SIDE, -0.12, Math.cos(rad(s.place))], light: [1, 1, 0.98] }, { from: [0, 0, 1], light: [0.045, 0.047, 0.055], wide: 1 }]),
    ].join('');
  },
  say(s, t) { return t.say(Math.round(lit(s.place) * 100)); },
  rows(s, t) { const a = Math.round(lit(s.place) * 100); return [a, 100 - a].map((v, i) => ({ [t.row[0]]: t.names[i], [t.row[1]]: v })); },
  controls: [{ type: 'range', key: 'place', min: 10, max: 170, step: 5, label: (t) => t.place, value: (t, s) => t.deg(s.place) }],
  summary: {
    en: 'At the left, from above: the window A B with its middle M, the model, half in light and half in shadow, and the painter at D. At the right, the model as the painter sees it. From beside the line where light and shadow part, both can be seen, and the model has relief. From near the window it looks flat.',
    'es-MX': 'A la izquierda, desde arriba: la ventana A B con su punto M, el modelo, mitad en luz y mitad en sombra, y el pintor en D. A la derecha, el modelo como el pintor lo ve. Desde la división de la luz y la sombra se ven las dos, y el modelo tiene relieve. Desde cerca de la ventana parece plano.',
  },
  plates: [
    { id: 'between-light-and-shadow', params: {}, label: { en: 'The painter D looks at the line where light and shadow part.', 'es-MX': 'El pintor D mira la división de la luz y la sombra.' } },
    { id: 'with-the-light-behind', params: { place: 20 }, label: { en: 'With the light almost behind, the painter sees the model without shadow, and flat.', 'es-MX': 'Con la luz casi a la espalda, el pintor ve el modelo sin sombra, y plano.' } },
  ],
};
