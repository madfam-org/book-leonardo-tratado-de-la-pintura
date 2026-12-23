// ---- The figure: the colour that a round body takes from what stands near it. ----

// How much each surface returns of the red, the green and the blue of the light.
const PAINT = { white: [0.92, 0.92, 0.9], yellow: [0.88, 0.66, 0.05], red: [0.72, 0.07, 0.05], blue: [0.05, 0.2, 0.62] };
const SKY = [0.92, 0.9, 0.86];
const ROOM = [0.02, 0.02, 0.022];
/** What reaches the lower side of the body from the two cards, and what the body returns. */
function under(s) {
  const got = sum(...['left', 'right'].filter((k) => s[k] !== 'none').map((k) => times(times(SKY, PAINT[s[k]]), 0.62)), ROOM);
  return times(got, PAINT[s.body]);
}
/** The name of a colour of light, by which of its three bands are strong. */
function hue([r, g, b]) {
  const top = Math.max(r, g, b);
  if (top < 0.05) return 'dark';
  const low = Math.min(r, g, b);
  if ((top - low) / top < 0.35) return 'grey';
  if (g === top) return 'green';
  if (b === top) return r / top > 0.6 ? 'violet' : 'blue';
  if (b / top > 0.5) return 'violet';
  if (g / top > 0.62) return 'yellow';
  return g / top > 0.3 ? 'orange' : 'red';
}
const card = (x, dir, paint) => poly([[x, 126], [x + dir * 64, 178], [x + dir * 64, 194], [x, 142]], { fill: ink(times(times(SKY, PAINT[paint]), 0.95)), stroke: 'currentColor', 'stroke-width': 0.8 });

const FIGURE = {
  about: 'A round body between two coloured cards, with the light that each of them returns to it.',
  size: [360, 206],
  minHeightPx: 470,
  says: true,
  defaults: { body: 'yellow', left: 'none', right: 'blue' },
  parameters: {
    body: { type: 'enum', values: ['white', 'yellow', 'red'], default: 'yellow' },
    left: { type: 'enum', values: ['none', 'yellow', 'red'], default: 'none' },
    right: { type: 'enum', values: ['none', 'blue', 'red'], default: 'blue' },
  },
  text: {
    en: { title: 'The colour a body takes from another', body: 'The body', left: 'Card A', right: 'Card B', none: 'none', paint: { white: 'white', yellow: 'yellow', red: 'red', blue: 'blue' },
      hues: { dark: 'stays almost dark', grey: 'turns a pale grey, with no colour of its own', green: 'turns green', blue: 'turns blue', violet: 'turns violet', yellow: 'turns yellow', orange: 'turns orange', red: 'turns red' }, say: (b, h) => `The lower side of the ${b} body ${h}.`, both: (b, l, r, h) => `Near A the ${b} body ${l}; near B it ${r}; between them it ${h}.`, row: ['Light', 'Red', 'Green', 'Blue'], names: ['That comes back from the cards', 'That the body returns'] },
    'es-MX': { title: 'El color que un cuerpo toma de otro', body: 'El cuerpo', left: 'Tablero A', right: 'Tablero B', none: 'ninguno', paint: { white: 'blanco', yellow: 'amarillo', red: 'rojo', blue: 'azul' },
      hues: { dark: 'queda casi a oscuras', grey: 'se vuelve de un gris claro, sin color propio', green: 'se vuelve verde', blue: 'se vuelve azul', violet: 'se vuelve violeta', yellow: 'se vuelve amarilla', orange: 'se vuelve anaranjada', red: 'se vuelve roja' }, say: (b, h) => `La parte baja del cuerpo ${b} ${h}.`, both: (b, l, r, h) => `La parte baja del cuerpo ${b}, junto a A, ${l}; junto a B, ${r}; en medio, ${h}.`, row: ['Luz', 'Roja', 'Verde', 'Azul'], names: ['La que devuelven los tableros', 'La que devuelve el cuerpo'] },
  },
  draw(s) {
    const lights = [{ from: [0, -1, 0.75], light: SKY }, { from: [0, 0, 1], light: ROOM, wide: 1 }];
    if (s.left !== 'none') lights.push({ from: [-0.75, 1, 0.35], light: times(times(SKY, PAINT[s.left]), 0.62), wide: 0.25 });
    if (s.right !== 'none') lights.push({ from: [0.75, 1, 0.35], light: times(times(SKY, PAINT[s.right]), 0.62), wide: 0.25 });
    return [
      ...[-60, -20, 20, 60].map((x) => line(180 + x * 0.7, 2, 180 + x, 20, THIN)),
      ball(180, 96, 66, PAINT[s.body], lights),
      s.left === 'none' ? '' : card(70, 1, s.left) + mark(58, 140, 'A'),
      s.right === 'none' ? '' : card(290, -1, s.right) + mark(304, 140, 'B'),
    ].join('');
  },
  say(s, t) {
    const told = (q) => t.hues[hue(under(q))];
    // Between two cards the body has a colour near each of them, and a third where their lights meet.
    const [a, b, both] = [told({ ...s, right: 'none' }), told({ ...s, left: 'none' }), told(s)];
    return s.left === 'none' || s.right === 'none' || (a === b && b === both) ? t.say(t.paint[s.body], both) : t.both(t.paint[s.body], a, b, both);
  },
  rows(s, t) {
    const back = times(under(s), PAINT[s.body].map((v) => 1 / v));
    return [back, under(s)].map((q, i) => ({ [t.row[0]]: t.names[i], ...Object.fromEntries(q.map((v, k) => [t.row[k + 1], Math.round(v * 100)])) }));
  },
  controls: [
    { type: 'select', key: 'body', label: (t) => t.body, options: (t) => ['white', 'yellow', 'red'].map((k) => [k, t.paint[k]]) },
    { type: 'select', key: 'left', label: (t) => t.left, options: (t) => [['none', t.none], ...['yellow', 'red'].map((k) => [k, t.paint[k]])] },
    { type: 'select', key: 'right', label: (t) => t.right, options: (t) => [['none', t.none], ...['blue', 'red'].map((k) => [k, t.paint[k]])] },
  ],
  summary: {
    en: 'A round body lit from above, with a coloured card on either side of its lower half. The light a card sends back is counted in three parts, red, green and blue, and the body returns its own share of each. A yellow body beside a blue card turns green, as the text says. A white body between a yellow and a blue card turns grey: paints mixed on a palette give green, and lights do not.',
    'es-MX': 'Un cuerpo redondo con luz de arriba y un tablero de color a cada lado de su mitad baja. La luz que devuelve un tablero se cuenta en tres partes, roja, verde y azul, y el cuerpo devuelve de cada una lo que le toca. Un cuerpo amarillo junto a un tablero azul se vuelve verde, como dice el texto. Uno blanco entre un tablero amarillo y otro azul se vuelve gris: los colores mezclados en la paleta dan verde, y las luces no.',
  },
  plates: [
    { id: 'yellow-beside-blue', params: {}, label: { en: 'A yellow body beside a blue card: its lower side is green.', 'es-MX': 'Un cuerpo amarillo junto a un tablero azul: su parte baja es verde.' } },
    { id: 'white-between-two', params: { body: 'white', left: 'yellow', right: 'blue' }, label: { en: 'A white body between a yellow card A and a blue one B: warm on one side, cold on the other, and grey where both meet.', 'es-MX': 'Un cuerpo blanco entre un tablero amarillo A y uno azul B: cálido de un lado, frío del otro y gris donde se juntan.' } },
    { id: 'red-beside-red', params: { body: 'red', left: 'none', right: 'red' }, label: { en: 'A red body beside a red card: its lower side is a deeper red than the side in the light.', 'es-MX': 'Un cuerpo rojo junto a un tablero rojo: su parte baja es de un rojo más hondo que la que recibe la luz.' } },
  ],
};
