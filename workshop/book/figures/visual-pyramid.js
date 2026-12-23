// ---- The figure: the visual pyramid, cut by a sheet of glass. ----

const EYE = [26, 118];
const FAR = 330;
const TALL = 168;
const FOOT = 202;
const glassAt = (g) => EYE[0] + ((FAR - EYE[0]) * g) / 10;
/** The point of the glass where the eye sees a height `h` of the far figure. */
const through = (g, h) => EYE[1] + ((FOOT - h - EYE[1]) * g) / 10;

/** A clothed standing figure, as heights and half-widths out of 100. */
const BODY = [[0, 9], [3, 11], [40, 13], [52, 11], [60, 8.5], [72, 11.5], [80, 12.5], [84, 9], [86.5, 3]];
function person(x, foot, tall, o) {
  const k = tall / 100;
  const side = (s) => BODY.map(([h, w]) => [x + s * w * k, foot - h * k]);
  const all = [...side(-1), ...side(1).reverse()];
  const mid = all.map((p, i) => { const q = all[(i + 1) % all.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
  // Through the middle of each side, so the outline bends where the points are.
  return path(`M ${at(mid.at(-1)[0])} ${at(mid.at(-1)[1])} ${all.map((p, i) => `Q ${at(p[0])} ${at(p[1])} ${at(mid[i][0])} ${at(mid[i][1])}`).join(' ')} Z`, o) + tag('ellipse', { cx: x, cy: foot - 93 * k, rx: 5.2 * k, ry: 7 * k, ...o });
}

const FIGURE = {
  about: 'The visual pyramid: the nearer the glass is to the eye, the smaller the figure drawn on it.',
  size: [360, 214],
  minHeightPx: 400,
  says: true,
  defaults: { glass: 4 },
  parameters: { glass: { type: 'number', min: 1, max: 9, default: 4, step: 0.5 } },
  text: {
    en: { title: 'The figure on the glass', glass: 'Place of the glass D E', tenths: (g) => `${10 * g} % of the way`, say: (g) => `The glass stands at ${10 * g} % of the way to the figure B C. The figure O P drawn on it has ${10 * g} % of its height, and fills the same angle at the eye.`, row: ['Figure', 'Distance from the eye', 'Height'], names: ['B C, the natural one', 'O P, on the glass'] },
    'es-MX': { title: 'La figura en el cristal', glass: 'Lugar del cristal D E', tenths: (g) => `${10 * g} % del camino`, say: (g) => `El cristal está al ${10 * g} % del camino hacia la figura B C. La figura O P que se pinta en él mide el ${10 * g} % de aquélla y llena el mismo ángulo en el ojo.`, row: ['Figura', 'Distancia al ojo', 'Altura'], names: ['B C, la natural', 'O P, en el cristal'] },
  },
  draw(s) {
    const x = glassAt(s.glass);
    const topY = through(s.glass, TALL);
    const footY = through(s.glass, 0);
    const lean = 13;
    return [
      line(0, FOOT, 360, FOOT, THIN),
      line(...EYE, FAR, FOOT - TALL, THIN), line(...EYE, FAR, FOOT, THIN),
      person(FAR, FOOT, TALL, { fill: 'currentColor', 'fill-opacity': 0.16, stroke: 'currentColor', 'stroke-width': 1.2 }),
      // The glass is seen a little from the side, so the figure on it can be read.
      poly([[x - lean, 22], [x + lean, 14], [x + lean, FOOT - 6], [x - lean, FOOT + 4]], { fill: 'currentColor', 'fill-opacity': 0.05, 'stroke-width': 1 }),
      person(x, footY, footY - topY, { fill: 'currentColor', stroke: 'none' }),
      eye(...EYE), mark(10, EYE[1] + 24, 'A'),
      mark(FAR + 22, FOOT - TALL + 10, 'B'), mark(FAR + 24, FOOT - 8, 'C'),
      mark(x + lean + 11, 24, 'D'), mark(x + lean + 11, FOOT - 8, 'E'),
      mark(x + lean + 11, topY + 1, 'O'), mark(x + lean + 11, Math.min(footY + 6, FOOT - 24), 'P'),
    ].join('');
  },
  say(s, t) { return t.say(s.glass); },
  rows(s, t) { return [[10, 10], [s.glass, s.glass]].map(([d, h], i) => ({ [t.row[0]]: t.names[i], [t.row[1]]: d, [t.row[2]]: h })); },
  controls: [{ type: 'range', key: 'glass', min: 1, max: 9, step: 0.5, label: (t) => t.glass, value: (t, s) => t.tenths(s.glass) }],
  summary: {
    en: 'An eye, a standing figure, and a sheet of glass between them. The lines from the eye to the head and to the feet cut the glass at the height the figure must have there. The figure on the glass shrinks in the same measure as the glass comes nearer.',
    'es-MX': 'Un ojo, una figura de pie y un cristal entre los dos. Las líneas del ojo a la cabeza y a los pies cortan el cristal a la altura que la figura debe tener ahí. La figura del cristal disminuye en la misma medida en que el cristal se acerca.',
  },
  plates: [
    { id: 'the-glass', params: {}, label: { en: 'The glass D E at four tenths of the way: the figure O P is four tenths as tall as B C.', 'es-MX': 'El cristal D E a cuatro décimos del camino: la figura O P mide cuatro décimos de B C.' } },
    { id: 'the-glass-near-the-figure', params: { glass: 8 }, label: { en: 'The glass at eight tenths of the way: the figure on it is almost as tall as the natural one.', 'es-MX': 'El cristal a ocho décimos del camino: su figura es casi tan alta como la natural.' } },
  ],
};
