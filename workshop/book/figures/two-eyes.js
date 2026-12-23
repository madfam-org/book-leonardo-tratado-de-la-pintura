// ---- The figure: what a small body hides from two eyes, and from one. ----

const EYES = { x: 34, gap: 64, y: 110 };
const WALL = 326;
/** The strip of the wall that a round body at `x` hides from an eye at height `ey`. */
function hides(ey, x, r) {
  const dx = x - EYES.x;
  const dy = EYES.y - ey;
  const d = Math.hypot(dx, dy);
  const aim = Math.atan2(dy, dx);
  const half = Math.asin(r / d);
  return [-1, 1].map((s) => ey + Math.tan(aim + s * half) * (WALL - EYES.x));
}
function sight(s) {
  const ys = s.eyes === 'two' ? [EYES.y - EYES.gap / 2, EYES.y + EYES.gap / 2] : [EYES.y];
  const strips = ys.map((y) => hides(y, s.place, s.size));
  const both = [Math.max(...strips.map((q) => q[0])), Math.min(...strips.map((q) => q[1]))];
  return { ys, strips, hidden: Math.max(0, both[1] - both[0]), both };
}

const FIGURE = {
  about: 'Two eyes see round a small body, and one eye does not.',
  size: [360, 222],
  minHeightPx: 430,
  says: true,
  defaults: { eyes: 'two', size: 11, place: 150 },
  parameters: {
    eyes: { type: 'enum', values: ['two', 'one'], default: 'two' },
    size: { type: 'number', min: 6, max: 44, default: 11, step: 1 },
    place: { type: 'number', min: 110, max: 230, default: 150, step: 5 },
  },
  glide: ['size', 'place'],
  text: {
    en: { title: 'What a body hides from two eyes', eyes: 'Look with', two: 'both eyes', one: 'one eye', size: 'Size of the body', place: 'Distance of the body', wide: (v) => `${v} % of the space between the eyes`,
      clear: 'Nothing on the wall is hidden: what one eye loses, the other sees. The body is as if transparent.', some: (p) => `A strip of the wall is hidden from both eyes. It is ${p} % of the space between them.`, alone: (p) => `One eye loses a strip of the wall, ${p} % of the space between two eyes, and nothing makes up for it.`,
      row: ['Eye', 'Hidden strip begins', 'Hidden strip ends'], names: ['A', 'B', 'S'], all: 'Hidden from every eye' },
    'es-MX': { title: 'Lo que un cuerpo oculta a dos ojos', eyes: 'Mirar con', two: 'los dos ojos', one: 'un solo ojo', size: 'Tamaño del cuerpo', place: 'Distancia del cuerpo', wide: (v) => `${v} % del espacio entre los ojos`,
      clear: 'Nada queda oculto en la pared: lo que un ojo pierde, el otro lo ve. El cuerpo está como transparente.', some: (p) => `Una franja de la pared queda oculta a los dos ojos; su ancho es el ${p} % del espacio que los separa.`, alone: (p) => `Un solo ojo pierde una franja del ${p} % del espacio entre los dos ojos, y nada la compensa.`,
      row: ['Ojo', 'Empieza la franja oculta', 'Termina la franja oculta'], names: ['A', 'B', 'S'], all: 'Oculto a todos los ojos' },
  },
  draw(s) {
    const { ys, strips, hidden, both } = sight(s);
    const two = ys.length === 2;
    const out = [line(WALL, 4, WALL, 216, { 'stroke-width': 1 })];
    ys.forEach((y, i) => {
      const [a, b] = strips[i];
      out.push(poly([[EYES.x, y], [WALL, a], [WALL, b]], { fill: 'currentColor', 'fill-opacity': 0.07, stroke: 'none' }));
      out.push(line(EYES.x, y, WALL, a, THIN), line(EYES.x, y, WALL, b, THIN));
      out.push(eye(EYES.x, y), mark(12, y + 6, two ? 'AB'[i] : 'S'));
    });
    out.push(circle(s.place, EYES.y, s.size, { fill: 'currentColor', stroke: 'none' }));
    if (hidden > 0) out.push(line(WALL, both[0], WALL, both[1], { 'stroke-width': 7 }));
    if (two) {
      // The letters of section 341: what each eye sees behind the body.
      const [p, e] = [strips[1][1], strips[0][0]];
      if (Math.abs(p - e) > 20) out.push(mark(WALL + 16, p + 6, 'P'), mark(WALL + 16, e + 6, 'E'));
    }
    out.push(mark(s.place, EYES.y - s.size - 8, two ? 'C' : 'F'));
    return out.join('');
  },
  say(s, t) {
    const { hidden } = sight(s);
    const p = Math.round((hidden / EYES.gap) * 100);
    if (s.eyes === 'one') return t.alone(p);
    return hidden > 0 ? t.some(p) : t.clear;
  },
  rows(s, t) {
    const { strips, hidden, both } = sight(s);
    const n = (v) => Math.round(((v - EYES.y) / EYES.gap) * 100);
    const row = (name, q) => ({ [t.row[0]]: name, [t.row[1]]: n(q[0]), [t.row[2]]: n(q[1]) });
    return [...strips.map((q, i) => row(s.eyes === 'two' ? t.names[i] : t.names[2], q)), ...(s.eyes === 'two' && hidden > 0 ? [row(t.all, both)] : [])];
  },
  controls: [
    { type: 'select', key: 'eyes', label: (t) => t.eyes, options: (t) => [['two', t.two], ['one', t.one]] },
    { type: 'range', key: 'size', min: 6, max: 44, label: (t) => t.size, value: (t, s) => t.wide(Math.round((2 * s.size / EYES.gap) * 100)) },
    { type: 'range', key: 'place', min: 110, max: 230, step: 5, label: (t) => t.place },
  ],
  summary: {
    en: 'A body between the eyes and a wall. Each eye loses a strip of the wall behind it. When the body is narrower than the space between the eyes, each strip is seen by the other eye, and nothing stays hidden. A painted body hides all that is behind it.',
    'es-MX': 'Un cuerpo entre los ojos y una pared. Cada ojo pierde una franja de la pared que está detrás. Si el cuerpo es más angosto que el espacio entre los ojos, cada franja la ve el otro ojo y nada queda oculto. Un cuerpo pintado oculta todo lo que tiene detrás.',
  },
  plates: [
    { id: 'both-eyes', params: {}, label: { en: 'Two eyes, A and B, look past a small body C: between P and E no part of the wall is hidden from both.', 'es-MX': 'Dos ojos, A y B, miran más allá de un cuerpo pequeño C: entre P y E ninguna parte de la pared se oculta a los dos.' } },
    { id: 'one-eye', params: { eyes: 'one' }, label: { en: 'One eye, S: the body F hides a whole strip of the wall.', 'es-MX': 'Un solo ojo, S: el cuerpo F oculta una franja entera de la pared.' } },
    { id: 'a-large-body', params: { size: 44 }, label: { en: 'A body wider than the space between the eyes hides a strip from both.', 'es-MX': 'Un cuerpo más ancho que el espacio entre los ojos oculta una franja a los dos.' } },
  ],
};
