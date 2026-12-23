// ---- The figure: the air between the eye and the dark, from the horizon to overhead. ----

const EARTH = { x: 60, y: 560, r: 400 };
const DEEP = 46;
const P = [EARTH.x, EARTH.y - EARTH.r];
/** The length of a layer of air of depth `deep` along a line raised `deg` from the horizon, with the air overhead as 1. */
function through(deg, round, deep) {
  const up = round * Math.sin((deg * Math.PI) / 180);
  return (Math.sqrt(up * up + 2 * round * deep + deep * deep) - up) / deep;
}
const drawn = (deg) => through(deg, EARTH.r, DEEP);
// The true measures, in kilometres: the earth, and all its air pressed to the thickness it has at the ground.
const along = (deg) => through(deg, 6371, 8.4);
const NIGHT = [0.003, 0.018, 0.1];
/** The dark beyond, seen through air that carries the light of the sun. */
const sky = (deg) => { const white = 1 - Math.exp(-0.07 * along(deg)); return ink(NIGHT.map((v, i) => v + ([0.93, 0.95, 0.97][i] - v) * clamp(white))); };
const spot = (deg, far) => [P[0] + Math.cos((deg * Math.PI) / 180) * far, P[1] - Math.sin((deg * Math.PI) / 180) * far];

const FIGURE = {
  about: 'Why the sky is white at the horizon and dark blue overhead, by the length of the air that is looked through.',
  size: [360, 208],
  minHeightPx: 390,
  says: true,
  defaults: { rise: 35 },
  parameters: { rise: { type: 'number', min: 0, max: 90, default: 35, step: 1 } },
  text: {
    en: { title: 'The blue of the air', rise: 'Rise of the line of sight', deg: (v) => `${v}°`, say: (d, n) => `Raised ${d}°, the eye looks through ${Number(n) === 1 ? 'only the air that is overhead' : `${Number(n) === 2 ? 'twice' : `${n} times`} the air that is overhead`}.`, row: ['Line', 'Rise', 'Air, with overhead as 1'], names: ['P D, to the horizon', 'P S', 'P R, overhead'] },
    'es-MX': { title: 'El azul del aire', rise: 'Elevación de la vista', deg: (v) => `${v}°`, say: (d, n) => `Elevada ${d}°, la vista atraviesa ${Number(n) === 1 ? 'sólo' : Number(n) === 2 ? 'el doble d' : `${n} veces `}${Number(n) === 1 ? ' ' : ''}el aire que hay sobre la cabeza.`, row: ['Línea', 'Elevación', 'Aire, con el de arriba como 1'], names: ['P D, al horizonte', 'P S', 'P R, sobre la cabeza'] },
  },
  draw(s) {
    const out = [];
    const arc = (r) => `M ${at(EARTH.x - 90)} ${at(EARTH.y - Math.sqrt(r * r - 8100))} A ${r} ${r} 0 0 1 ${at(EARTH.x + 232)} ${at(EARTH.y - Math.sqrt(r * r - 53824))}`;
    out.push(path(`${arc(EARTH.r + DEEP / 2)}`, { 'stroke-width': DEEP, stroke: 'currentColor', 'stroke-opacity': 0.09 }));
    out.push(path(arc(EARTH.r), { 'stroke-width': 1.4 }));
    for (const [d, l] of [[0, 'D'], [90, 'R'], [s.rise, 'S']]) {
      const far = drawn(d) * DEEP;
      const [x, y] = spot(d, far);
      out.push(line(P[0], P[1], x, y, { 'stroke-width': l === 'S' ? 2.4 : 0.9 }));
      if (l === 'S' && (s.rise < 6 || s.rise > 78)) continue;
      const [mx, my] = spot(d, far + 13);
      out.push(mark(mx, my + 5, l));
    }
    out.push(dot(P[0], P[1], 3.4), mark(P[0] - 12, P[1] + 18, 'P'));
    // The sky as that eye sees it, from the horizon up to overhead.
    const [x, top, tall] = [312, 8, 190];
    for (let i = 0; i < 45; i += 1) out.push(tag('rect', { x, y: top + (tall * i) / 45, width: 40, height: tall / 45 + 0.5, fill: sky(90 - (i + 0.5) * 2) }));
    const h = top + tall * (1 - s.rise / 90);
    out.push(line(x - 12, h, x - 2, h, { 'stroke-width': 2.4 }));
    return out.join('');
  },
  say(s, t) { return t.say(s.rise, (Math.round(along(s.rise) * 10) / 10).toLocaleString('en')); },
  rows(s, t) { return [[0, 0], [1, s.rise], [2, 90]].map(([i, d]) => ({ [t.row[0]]: t.names[i], [t.row[1]]: t.deg(d), [t.row[2]]: Math.round(along(d) * 10) / 10 })); },
  controls: [{ type: 'range', key: 'rise', min: 0, max: 90, label: (t) => t.rise, value: (t, s) => t.deg(s.rise) }],
  summary: {
    en: 'The earth, the thick air over it and an eye at P. The line to the horizon D stays longest in the air, the line S less, and the line R overhead least. The strip beside it is the sky from the horizon to overhead: the dark beyond, seen through more or less of the lit air. The air is drawn much deeper than it is; the strip and the numbers follow its true depth.',
    'es-MX': 'La tierra, el aire grueso encima y un ojo en P. La línea al horizonte D es la que más camino hace por el aire; la línea S, menos, y la R, sobre la cabeza, menos que todas. La franja de al lado es el Cielo desde el horizonte hasta lo alto: la obscuridad de más allá, vista a través de más o de menos aire iluminado. El aire se dibuja mucho más alto de lo que es; la franja y los números siguen su altura verdadera.',
  },
  plates: [
    { id: 'three-lines', params: {}, label: { en: 'Three lines from the eye P through the air: to D at the horizon, to S, and to R overhead.', 'es-MX': 'Tres líneas del ojo P a través del aire: a D en el horizonte, a S y a R sobre la cabeza.' } },
    { id: 'near-the-horizon', params: { rise: 8 }, label: { en: 'Close to the horizon the line of sight stays long in the air, and the sky is almost white.', 'es-MX': 'Cerca del horizonte la vista hace un camino largo por el aire, y el Cielo es casi blanco.' } },
  ],
};
