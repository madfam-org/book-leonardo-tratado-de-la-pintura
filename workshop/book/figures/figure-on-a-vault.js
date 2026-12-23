// ---- The figure: a figure twenty-four braccia high on a wall of twelve, with the rest of it on the vault. ----

const B = 7;
const WALLX = 236;
const FLOOR = 232;
const HALF = 12;
const ROUND = HALF * B;
const LOOK = 2.8;
const eyeOf = (s) => [WALLX - s.away * B, FLOOR - LOOK * B];
/** Where the line from the eye to the height `h` of the true figure meets the wall or the vault, and how far up the painted surface that is. */
function lands(s, h) {
  if (h <= HALF) return { at: [WALLX, FLOOR - h * B], along: h, near: 1 };
  const [ex, ey] = eyeOf(s);
  const [tx, ty] = [WALLX, FLOOR - h * B];
  const [cx, cy] = [WALLX - ROUND, FLOOR - ROUND];
  const [dx, dy] = [tx - ex, ty - ey];
  const a = dx * dx + dy * dy;
  const b = 2 * (dx * (ex - cx) + dy * (ey - cy));
  const c = (ex - cx) ** 2 + (ey - cy) ** 2 - ROUND * ROUND;
  const k = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
  const p = [ex + dx * k, ey + dy * k];
  return { at: p, along: HALF + (Math.atan2(cy - p[1], p[0] - cx) * ROUND) / B, near: k };
}
// Half-widths of a clothed figure, in hundredths of its height.
const SHAPE = [[0, 9], [3, 11], [20, 12.2], [40, 13], [52, 11], [60, 8.5], [66, 10], [72, 11.5], [80, 12.5], [84, 9], [86.5, 3], [87.4, 3.6], [90, 5], [93, 5.4], [96, 4.8], [98.6, 2.8], [100, 0.4]];
const round2 = (v) => Math.round(v * 10) / 10;

const FIGURE = {
  about: 'How a figure twenty-four braccia high is drawn on a wall of twelve and on the vault over it.',
  size: [360, 244],
  minHeightPx: 440,
  says: true,
  defaults: { away: 20 },
  parameters: { away: { type: 'number', min: 14, max: 30, default: 20, step: 1 } },
  text: {
    en: { title: 'A figure on a wall and its vault', away: 'Distance of the eye F', br: (v) => `${v} braccia`, say: (d, p) => `Seen from ${d} braccia away, the upper half of the figure, twelve braccia, takes ${p} on the vault.`, row: ['Height in the true figure, braccia', 'Place on the painted surface, braccia from the floor', 'Breadth, with the true one as 100'] },
    'es-MX': { title: 'Una figura en la pared y en la bóveda', away: 'Distancia del ojo F', br: (v) => `${v} brazas`, say: (d, p) => `Vista desde ${d} brazas, la mitad alta de la figura, de doce brazas, ocupa ${p} en la bóveda.`, row: ['Altura en la figura verdadera, brazas', 'Lugar en la superficie pintada, brazas desde el suelo', 'Ancho, con el verdadero como 100'] },
  },
  draw(s) {
    const [ex, ey] = eyeOf(s);
    const out = [
      line(8, FLOOR, 352, FLOOR, { 'stroke-width': 1 }),
      path(`M ${WALLX} ${FLOOR} L ${WALLX} ${FLOOR - ROUND} A ${ROUND} ${ROUND} 0 0 0 ${WALLX - ROUND} ${FLOOR - 2 * ROUND}`, { 'stroke-width': 4 }),
      line(WALLX, FLOOR - ROUND, WALLX, FLOOR - 24 * B, DASH),
    ];
    for (let h = 0; h <= 24; h += 4) {
      const q = lands(s, h);
      out.push(line(ex, ey, ...q.at, THIN));
      if (h > HALF) out.push(line(...q.at, WALLX, FLOOR - h * B, { ...DASH, 'stroke-opacity': 0.6 }), dot(...q.at, 3));
    }
    // The figure as it is painted, with the wall and the vault laid flat. It is broken at the line where the vault begins.
    const cx = 304;
    const flat = SHAPE.map(([p, w]) => { const h = (p / 100) * 24; const q = lands(s, h); return [((w * 24) / 100) * q.near * B, FLOOR - q.along * B]; });
    out.push(poly([...flat.map(([w, y]) => [cx - w, y]), ...flat.map(([w, y]) => [cx + w, y]).reverse()], { fill: 'currentColor', stroke: 'none' }));
    out.push(line(cx - 40, FLOOR - ROUND, cx + 44, FLOOR - ROUND, DASH));
    out.push(eye(ex, ey, -24), mark(ex - 20, ey + 6, 'F'), mark(WALLX + 13, FLOOR - ROUND + 6, 'M'), mark(WALLX + 13, FLOOR - 5, 'N'), mark(WALLX - ROUND - 12, FLOOR - 2 * ROUND + 6, 'R'));
    return out.join('');
  },
  say(s, t) { return t.say(s.away, round2(lands(s, 24).along - HALF)); },
  rows(s, t) { return [0, 4, 8, 12, 16, 20, 24].map((h) => { const q = lands(s, h); return { [t.row[0]]: h, [t.row[1]]: round2(q.along), [t.row[2]]: Math.round(q.near * 100) }; }); },
  controls: [{ type: 'range', key: 'away', min: 14, max: 30, label: (t) => t.away, value: (t, s) => t.br(s.away) }],
  summary: {
    en: 'From the side, a wall M N twelve braccia high and the vault M R over it. Behind them stands the true figure of twenty-four braccia, as a broken line. The lines from its divisions to the eye F cut the vault where each part must be painted. At the right, the figure as it is painted, with the wall and the vault laid flat.',
    'es-MX': 'De costado, una pared M N de doce brazas de alto y la bóveda M R encima. Detrás está la figura verdadera de veinte y cuatro brazas, como línea cortada. Las líneas de sus divisiones al ojo F cortan la bóveda en donde ha de pintarse cada parte. A la derecha, la figura como se pinta, con la pared y la bóveda extendidas.',
  },
  plates: [
    { id: 'from-twenty-braccia', params: {}, label: { en: 'The lines from the true figure to the eye F cut the vault M R, and give the places of its upper half.', 'es-MX': 'Las líneas de la figura verdadera al ojo F cortan la bóveda M R y dan los lugares de su mitad alta.' } },
    { id: 'from-close-by', params: { away: 14 }, label: { en: 'From fourteen braccia, the upper half takes another measure on the vault.', 'es-MX': 'Desde catorce brazas, la mitad alta toma otra medida en la bóveda.' } },
  ],
};
