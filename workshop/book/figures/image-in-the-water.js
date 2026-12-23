// ---- The figure: what still water shows of the far shore. ----

const WATER = 118;
const EYEX = 46;
const EDGE = [84, 268];
const SHORE = 306;
/** Where on the water the eye finds the image of a height `h` of the far shore. */
const meets = (e, h) => EYEX + ((SHORE - EYEX) * e) / (e + h);

const FIGURE = {
  about: 'Still water shows the far shore to an eye that stands low enough.',
  size: [360, 236],
  minHeightPx: 440,
  says: true,
  defaults: { eye: 48, tower: 84 },
  parameters: { eye: { type: 'number', min: 12, max: 96, default: 48, step: 4 }, tower: { type: 'number', min: 24, max: 104, default: 84, step: 4 } },
  text: {
    en: { title: 'The image in the water', eye: 'Height of the eye B', tower: 'Height of the far tower F', of: (v) => `${v} of 100`, top: (p) => `The eye finds the top of the tower in the water, ${p} % of the way across.`, no: 'The water ends before the image of the top: the eye sees only the lower part of the tower in it.', row: ['Part of the tower', 'Its image, in hundredths of the way across the water', 'Seen'], names: ['The top', 'The middle', 'A quarter up'], yes: 'yes', not: 'no' },
    'es-MX': { title: 'La imagen en el agua', eye: 'Altura del ojo B', tower: 'Altura de la torre lejana F', of: (v) => `${v} de 100`, top: (p) => `El ojo halla lo alto de la torre en el agua, al ${p} % del camino de una orilla a la otra.`, no: 'El agua se acaba antes de la imagen de lo alto: el ojo ve en ella sólo la parte baja de la torre.', row: ['Parte de la torre', 'Su imagen, en centésimos del ancho del agua', 'Se ve'], names: ['Lo alto', 'La mitad', 'La cuarta parte'], yes: 'sí', not: 'no' },
  },
  draw(s) {
    const x = meets(s.eye, s.tower);
    const seen = x >= EDGE[0] && x <= EDGE[1];
    const out = [
      tag('rect', { x: EDGE[0], y: WATER, width: EDGE[1] - EDGE[0], height: 5, fill: 'currentColor', 'fill-opacity': 0.25 }),
      line(EDGE[0], WATER, EDGE[1], WATER, { 'stroke-width': 1.4 }),
      path(`M 0 ${WATER - 8} L ${EDGE[0] - 12} ${WATER - 8} L ${EDGE[0]} ${WATER + 6}`, { 'stroke-width': 1.4 }), path(`M ${EDGE[1]} ${WATER + 6} L ${EDGE[1] + 10} ${WATER} L 360 ${WATER}`, { 'stroke-width': 1.4 }),
      tag('rect', { x: SHORE - 9, y: WATER - s.tower, width: 18, height: s.tower, fill: 'currentColor' }),
      // Its image, as far below the water as the tower rises above it.
      tag('rect', { x: SHORE - 9, y: WATER, width: 18, height: s.tower, fill: 'currentColor', 'fill-opacity': 0.12, stroke: 'currentColor', 'stroke-width': 0.8, 'stroke-dasharray': '3 3' }),
      line(EYEX, WATER - s.eye, x, WATER, { 'stroke-width': seen ? 2 : 0.8 }), line(x, WATER, SHORE - 9, WATER - s.tower, { 'stroke-width': seen ? 2 : 0.8 }), line(x, WATER, SHORE - 9, WATER + s.tower, DASH),
      line(EYEX, WATER - s.eye + 9, EYEX, WATER - 8, { 'stroke-width': 1 }),
      eye(EYEX, WATER - s.eye, 14), mark(EYEX - 24, WATER - s.eye + 6, 'B'), mark(clamp(x, 60, 296), WATER + 24, 'C'), mark(SHORE + 24, WATER - s.tower + 14, 'F'),
    ];
    return out.join('');
  },
  at(s) { return [1, 0.5, 0.25].map((k) => { const x = meets(s.eye, s.tower * k); return { p: Math.round(((x - EDGE[0]) / (EDGE[1] - EDGE[0])) * 100), seen: x >= EDGE[0] && x <= EDGE[1] }; }); },
  say(s, t) { const [q] = this.at(s); return q.seen ? t.top(q.p) : t.no; },
  rows(s, t) { return this.at(s).map((q, i) => ({ [t.row[0]]: t.names[i], [t.row[1]]: q.p, [t.row[2]]: q.seen ? t.yes : t.not })); },
  controls: [
    { type: 'range', key: 'eye', min: 12, max: 96, step: 4, label: (t) => t.eye, value: (t, s) => t.of(s.eye) },
    { type: 'range', key: 'tower', min: 24, max: 104, step: 4, label: (t) => t.tower, value: (t, s) => t.of(s.tower) },
  ],
  summary: {
    en: 'An eye B on one shore, a tower F on the other, and still water between them. The water shows the tower as if it stood upside down below, as deep as it is high. The line from the eye to the image of its top crosses the water at C, and turns there to the real top at the same slant.',
    'es-MX': 'Un ojo B en una orilla, una torre F en la otra y agua quieta en medio. El agua muestra la torre como si estuviera cabeza abajo, tan honda como es alta. La línea del ojo a la imagen de lo alto cruza el agua en C, y ahí se vuelve hacia lo alto verdadero con la misma inclinación.',
  },
  plates: [
    { id: 'the-top-is-seen', params: {}, label: { en: 'The eye B finds the top of the tower F in the water at C.', 'es-MX': 'El ojo B halla en el agua, en C, lo alto de la torre F.' } },
    { id: 'the-water-ends', params: { eye: 12, tower: 104 }, label: { en: 'From low down, with a tall tower, the water ends before the image of its top.', 'es-MX': 'Desde muy abajo y con una torre alta, el agua se acaba antes de la imagen de lo alto.' } },
  ],
};
