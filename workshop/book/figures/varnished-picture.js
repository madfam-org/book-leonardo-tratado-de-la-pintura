// ---- The figure: where the light of a window shines back from a varnished picture. Seen from above. ----

const A = [96, 26];
const B = [236, 26];
const VIEW = 176;
const lightAt = (s) => [s.light, 150];
/** Where, on the line of the picture, the light turns back to the viewer: as if it came from behind, at the same depth. */
function turns(s) {
  const [lx, ly] = lightAt(s);
  const k = (ly - A[1]) / (ly - A[1] + VIEW - A[1]);
  return lx + (s.viewer - lx) * k;
}
const shines = (s) => { const x = turns(s); return x >= A[0] && x <= B[0]; };
/** Of the viewers' line, the stretch from which the light is seen in the picture. */
function bad(s) {
  const [lx, ly] = lightAt(s);
  const k = (VIEW - A[1]) / (ly - A[1]);
  return [A[0], B[0]].map((x) => x + (x - lx) * k);
}

const FIGURE = {
  about: 'A varnished picture gives back the light of the window, as a mirror does.',
  size: [360, 206],
  minHeightPx: 400,
  says: true,
  defaults: { viewer: 250, light: 60 },
  parameters: { viewer: { type: 'number', min: 20, max: 340, default: 250, step: 5 }, light: { type: 'number', min: 20, max: 160, default: 60, step: 5 } },
  text: {
    en: { title: 'Where to stand before a picture', viewer: 'Place of the viewer', light: 'Place of the light D', of: (v) => `${v} of 100 along the room`, bad: 'From here the light shines back from the picture, and that part of it cannot be seen.', good: 'From here the light passes to one side, and the whole picture can be seen.', row: ['Thing', 'Place along the room, of 100'], names: ['The light D', 'The viewer', 'The shine on the picture', 'Shine seen from', 'Shine seen up to'] },
    'es-MX': { title: 'Dónde ponerse ante una pintura', viewer: 'Lugar del que mira', light: 'Lugar de la luz D', of: (v) => `${v} de 100 a lo largo de la sala`, bad: 'Desde aquí la luz resalta de la pintura, y esa parte no se puede ver.', good: 'Desde aquí la luz pasa a un lado, y toda la pintura se ve bien.', row: ['Cosa', 'Lugar a lo largo de la sala, de 100'], names: ['La luz D', 'El que mira', 'El brillo en la pintura', 'El brillo se ve desde', 'El brillo se ve hasta'] },
  },
  draw(s) {
    const [lx, ly] = lightAt(s);
    const x = turns(s);
    const glare = shines(s);
    const [from, to] = bad(s);
    return [
      line(0, A[1] - 5, 360, A[1] - 5, THIN),
      poly([[A[0], A[1]], [B[0], B[1]], [Math.min(to, 760), VIEW], [from, VIEW]], { fill: 'currentColor', 'fill-opacity': 0.08, stroke: 'none' }),
      line(A[0], A[1], from, VIEW, DASH), line(B[0], B[1], to, VIEW, DASH),
      line(A[0], A[1], glare ? Math.max(A[0], x - 8) : B[0], A[1], { 'stroke-width': 6 }), glare ? line(Math.min(B[0], x + 8), B[1], B[0], B[1], { 'stroke-width': 6 }) : '', mark(A[0] - 14, A[1] + 12, 'A'), mark(B[0] + 14, B[1] + 12, 'B'),
      line(lx, ly, x, A[1] - (glare ? 0 : 5), { 'stroke-width': glare ? 2 : 0.8 }), line(x, A[1] - (glare ? 0 : 5), s.viewer, VIEW - 12, { 'stroke-width': glare ? 2 : 0.8 }),
      circle(lx, ly, 6, { 'stroke-width': 1.4 }), ...[0, 45, 90, 135, 180, 225, 270, 315].map((d) => { const a = (d * Math.PI) / 180; return line(lx + Math.cos(a) * 9, ly + Math.sin(a) * 9, lx + Math.cos(a) * 13, ly + Math.sin(a) * 13, { 'stroke-width': 1 }); }), mark(lx - 22, ly + 6, 'D'),
      eye(s.viewer, VIEW, -90 + (Math.atan2(s.viewer - (A[0] + B[0]) / 2, VIEW - A[1]) * -180) / Math.PI),
      from < 340 ? mark(clamp(from, 12, 340), VIEW + 24, 'E') : '', to < 352 ? mark(to, VIEW + 24, 'C') : mark(350, VIEW + 24, 'C'),
    ].join('');
  },
  say(s, t) { return shines(s) ? t.bad : t.good; },
  rows(s, t) { const n = (v) => Math.round((v / 360) * 100); return [s.light, s.viewer, ...(shines(s) ? [turns(s)] : [null]), ...bad(s)].map((v, i) => (v === null ? null : { [t.row[0]]: t.names[i], [t.row[1]]: n(v) })).filter(Boolean); },
  controls: [
    { type: 'range', key: 'viewer', min: 20, max: 340, step: 5, label: (t) => t.viewer, value: (t, s) => t.of(Math.round((s.viewer / 360) * 100)) },
    { type: 'range', key: 'light', min: 20, max: 160, step: 5, label: (t) => t.light, value: (t, s) => t.of(Math.round((s.light / 360) * 100)) },
  ],
  summary: {
    en: 'A room from above: the picture A B on the wall, the light at D, and someone who looks. The light turns back from the varnish as from a mirror. Between E and C some of it reaches the eye and hides a part of the picture. On the side of D nothing is hidden.',
    'es-MX': 'Una sala desde arriba: la pintura A B en la pared, la luz en D y alguien que mira. La luz resalta del barniz como de un espejo. Entre E y C una parte llega al ojo y oculta algo de la pintura. Del lado de D no se oculta nada.',
  },
  plates: [
    { id: 'in-the-shine', params: {}, label: { en: 'The viewer stands between E and C: the light of D shines back from the picture.', 'es-MX': 'El que mira está entre E y C: la luz de D resalta de la pintura.' } },
    { id: 'beside-the-light', params: { viewer: 90 }, label: { en: 'The viewer stands between E and D: the light passes to one side.', 'es-MX': 'El que mira está entre E y D: la luz pasa a un lado.' } },
  ],
};
