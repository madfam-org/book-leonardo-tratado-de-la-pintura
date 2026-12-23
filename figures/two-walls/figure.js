// A blue solid between a white wall and a black wall. Its tints are mixed as the text says, by spoonfuls.
// No dependency: the figure's folder is all it needs. Made from its source by the edition's figure kit.
(() => {
  'use strict';

  // ---- Drawing: each function returns a piece of SVG, as text. The live figure and its still plates use the same ones. ----

  const SANS = "Seravek, 'Gill Sans Nova', Ubuntu, Calibri, 'DejaVu Sans', sans-serif";
  const SERIF = "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, 'Iowan Old Style', Georgia, serif";
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const at = (v) => String(Math.round(v * 100) / 100);
  const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== false).map(([k, v]) => ` ${k}="${esc(typeof v === 'number' ? at(v) : v)}"`).join('');
  const tag = (name, o, inside) => `<${name}${attrs(o)}${inside === undefined ? ' /' : ''}>${inside === undefined ? '' : `${inside}</${name}>`}`;
  const line = (x1, y1, x2, y2, o = {}) => tag('line', { x1, y1, x2, y2, stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const circle = (cx, cy, r, o = {}) => tag('circle', { cx, cy, r, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const path = (d, o = {}) => tag('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const poly = (points, o = {}) => path(`M ${points.map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')} Z`, o);
  /** `s` is marked-up text already: plain words go through `esc` first. */
  const text = (x, y, s, o = {}) => tag('text', { x, y, 'font-family': SANS, 'font-size': 14, fill: 'currentColor', ...o }, s);
  const QUIET = '#5d6470';

  // ---- Shared by the figures of the Treatise: its letters, its eye, its round bodies and its air. ----

  /** A letter of the text, as an engraver sets it beside a point. */
  const mark = (x, y, s, o = {}) => text(x, y, s, { 'font-family': SERIF, 'font-style': 'italic', 'font-size': 18, 'text-anchor': 'middle', ...o });
  const dot = (x, y, r = 2.6) => circle(x, y, r, { fill: 'currentColor', stroke: 'none' });
  /** An eye that looks to the right, turned by `deg`. */
  const eye = (x, y, deg = 0) => tag('g', { transform: `translate(${at(x)} ${at(y)}) rotate(${at(deg)})` },
    path('M -11 -8 Q -1 -8 5 0 Q -1 8 -11 8', { 'stroke-width': 1.5 }) + circle(-1.5, 0, 2.8, { fill: 'currentColor', stroke: 'none' }));
  const THIN = { 'stroke-width': 0.8 };
  const DASH = { 'stroke-width': 0.8, 'stroke-dasharray': '4 4' };
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  /** From light, counted as three bands from 0 to 1, to a colour of the screen. */
  const ink = (rgb) => `#${rgb.map((v) => Math.round(255 * clamp(v) ** (1 / 2.2)).toString(16).padStart(2, '0')).join('')}`;
  const sum = (...lights) => [0, 1, 2].map((i) => lights.reduce((s, l) => s + l[i], 0));
  const times = (a, b) => [0, 1, 2].map((i) => a[i] * (typeof b === 'number' ? b : b[i]));

  /** A round body: each small patch takes the light that comes to it from each side. `lights`: [{ from: [x, y, z], light: [r, g, b], wide? }]; z comes to the reader. */
  function ball(cx, cy, r, body, lights) {
    const patches = [];
    const rings = 8;
    const turn = 36;
    const unit = (v) => { const n = Math.hypot(...v); return v.map((q) => q / n); };
    const from = lights.map((l) => ({ ...l, from: unit(l.from) }));
    const tone = (nx, ny, nz) => ink(times(sum(...from.map((l) => {
      const face = nx * l.from[0] + ny * l.from[1] + nz * l.from[2];
      // A wide light, such as a wall or the sky, still reaches what is turned a little away from it.
      const got = l.wide ? clamp((face + l.wide) / (1 + l.wide)) ** 1.5 : clamp(face);
      return times(l.light, got);
    })), body));
    const edge = (i) => Math.sin((i / rings) * (Math.PI / 2)) * r * (i === rings ? 1.12 : 1);
    for (let i = rings; i >= 1; i -= 1) {
      const mid = ((i - 0.5) / rings) * (Math.PI / 2);
      for (let k = 0; k < turn; k += 1) {
        const [a, b] = [k / turn, (k + 1.1) / turn].map((q) => q * 2 * Math.PI);
        const m = (a + b) / 2;
        const spot = (angle, far) => [cx + Math.cos(angle) * far, cy + Math.sin(angle) * far];
        patches.push(poly([spot(a, edge(i)), spot(b, edge(i)), spot(b, edge(i - 1)), spot(a, edge(i - 1))], { fill: tone(Math.sin(mid) * Math.cos(m), Math.sin(mid) * Math.sin(m), Math.cos(mid)), stroke: false, 'stroke-width': false }));
      }
    }
    // The patches melt into one another, and the outline stays sharp.
    const id = `ball-${Math.round(cx)}-${Math.round(cy)}-${Math.round(r)}`;
    return `<clipPath id="${id}"><circle cx="${at(cx)}" cy="${at(cy)}" r="${at(r)}" /></clipPath><filter id="${id}-soft"><feGaussianBlur stdDeviation="${at(r / 18)}" /></filter><g clip-path="url(#${id})"><g filter="url(#${id}-soft)">${patches.join('')}</g></g>`;
  }

  // ---- The solids. Geometry of the prism of `math-solids`, a cartridge of MADFAM's Hyperobjects Commons,
  // https://github.com/madfam-org/solid-hyperobjects at 31ea7946799a. CERN-OHL-W-2.0.
  // Exported by running the cartridge with 4, 6, 8 and 12 sides, 40 mm across the corners and 46 mm high. ----

  const SOLIDS = {"4":{"points":[[-20.0,0.0,0.0],[-20.0,0.0,46.0],[0.0,20.0,46.0],[0.0,20.0,0.0],[0.0,-20.0,46.0],[0.0,-20.0,0.0],[20.0,0.0,46.0],[20.0,0.0,0.0]],
    "faces":[[0,1,2,3],[4,1,0,5],[6,4,5,7],[2,6,7,3],[7,5,0,3],[6,2,1,4]]},
    "6":{"points":[[-17.321,10.0,46.0],[0.0,20.0,46.0],[0.0,20.0,0.0],[-17.321,10.0,0.0],[-17.321,-10.0,46.0],[-17.321,-10.0,0.0],[0.0,-20.0,46.0],[0.0,-20.0,0.0],[17.321,-10.0,0.0],[17.321,-10.0,46.0],[17.321,10.0,0.0],[17.321,10.0,46.0]],
    "faces":[[0,1,2,3],[4,0,3,5],[6,4,5,7],[8,9,6,7],[10,11,9,8],[1,11,10,2],[8,7,5,3,2,10],[9,11,1,0,4,6]]},
    "8":{"points":[[-14.142,14.142,46.0],[0.0,20.0,46.0],[0.0,20.0,0.0],[-14.142,14.142,0.0],[-20.0,0.0,46.0],[-20.0,0.0,0.0],[-14.142,-14.142,46.0],[-14.142,-14.142,0.0],[0.0,-20.0,46.0],[0.0,-20.0,0.0],[14.142,-14.142,46.0],[14.142,-14.142,0.0],[20.0,0.0,46.0],[20.0,0.0,0.0],[14.142,14.142,46.0],[14.142,14.142,0.0]],
    "faces":[[0,1,2,3],[4,0,3,5],[6,4,5,7],[8,6,7,9],[10,8,9,11],[12,10,11,13],[14,12,13,15],[2,1,14,15],[11,9,7,5,3,2,15,13],[10,12,14,1,0,4,6,8]]},
    "12":{"points":[[-10.0,17.321,46.0],[0.0,20.0,46.0],[0.0,20.0,0.0],[-10.0,17.321,0.0],[-17.321,10.0,46.0],[-17.321,10.0,0.0],[-20.0,0.0,46.0],[-20.0,0.0,0.0],[-17.321,-10.0,0.0],[-17.321,-10.0,46.0],[-10.0,-17.321,46.0],[-10.0,-17.321,0.0],[0.0,-20.0,0.0],[0.0,-20.0,46.0],[10.0,-17.321,46.0],[10.0,-17.321,0.0],[17.321,-10.0,46.0],[17.321,-10.0,0.0],[20.0,0.0,0.0],[20.0,0.0,46.0],[17.321,10.0,46.0],[17.321,10.0,0.0],[10.0,17.321,46.0],[10.0,17.321,0.0]],
    "faces":[[0,1,2,3],[4,0,3,5],[6,4,5,7],[8,9,6,7],[10,9,8,11],[12,13,10,11],[14,13,12,15],[16,14,15,17],[18,19,16,17],[20,19,18,21],[22,20,21,23],[2,1,22,23],[15,12,11,8,7,5,3,2,23,21,18,17],[13,14,16,19,20,22,1,0,4,6,9,10]]}};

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

  // ---- The channel. The same shape as `acceptFigureChannel` in the figure kit, in plain JavaScript. ----

  function acceptFigureChannel(scope, handlers) {
    const listener = (event) => {
      const { data, source, ports } = event;
      if (source !== scope.parent || ports.length !== 1) return;
      if (data?.type !== 'nauta-press:figure-channel' || data.protocol !== 1) return;
      scope.removeEventListener('message', listener);
      const port = ports[0];
      const send = (method, params) => port.postMessage({ jsonrpc: '2.0', method, params });
      const channel = {
        resize: (params) => send('host:resize', params),
        stateChanged: (params) => send('figure:stateChanged', params),
        captureReady: (params) => send('figure:captureReady', params),
        navigateRef: (params) => send('host:navigateRef', params),
      };
      port.onmessage = ({ data: message }) => {
        if (message?.jsonrpc !== '2.0') return;
        if (message.method === 'figure:init') handlers.onInit(message.params, channel);
        else if (message.method === 'figure:setState') handlers.onSetState(message.params, channel);
      };
    };
    scope.addEventListener('message', listener);
  }

  // ---- What every figure of these editions shares: controls, steps, motion and the report to the page. ----

  const root = document.documentElement;
  const drawing = document.getElementById('drawing');
  const controls = document.getElementById('controls');
  // What the figure says of its state, in the reader's language. A plate serves every language, so it carries letters and no words.
  const said = document.createElement('p');
  said.id = 'said';
  if (FIGURE.says) drawing.after(said);
  const state = { ...FIGURE.defaults };
  let lang = root.lang in FIGURE.text ? root.lang : Object.keys(FIGURE.text)[0];
  let t = FIGURE.text[lang];
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let capturing = false;
  let channel = null;
  let playing = 0;
  let frame = 0;
  const widgets = [];

  const top = (key) => (FIGURE.max?.[key] ? FIGURE.max[key](state) : Infinity);
  function settle() {
    for (const key of Object.keys(FIGURE.max ?? {})) state[key] = Math.min(state[key], top(key));
  }

  function draw(seen = state, phase = 1) {
    drawing.innerHTML = FIGURE.draw(seen, t, phase, FIGURE.from);
    drawing.setAttribute('aria-label', FIGURE.say(state, t));
    if (FIGURE.says) said.textContent = FIGURE.say(state, t);
  }

  function show() {
    draw();
    for (const w of widgets) w();
  }

  function report(announce) {
    channel?.stateChanged({
      params: { ...state },
      tableRows: FIGURE.rows(state, t),
      ...(announce ? { liveAnnouncement: FIGURE.say(state, t) } : {}),
    });
  }

  /** Moves to a new state: at once, or drawing what lies between when the reader has not asked for stillness. */
  function go(changes, announce = true) {
    const before = { ...state };
    Object.assign(state, changes);
    settle();
    cancelAnimationFrame(frame);
    const glide = (FIGURE.glide ?? []).filter((k) => typeof state[k] === 'number' && before[k] !== state[k]);
    if (still || capturing || glide.length === 0) show();
    else {
      for (const w of widgets) w();
      const start = performance.now();
      const long = FIGURE.glideMs ?? 700;
      const tick = (now) => {
        // The first frame can carry a time from just before the start: a motion never goes back beyond where it began.
        const p = Math.min(1, Math.max(0, now - start) / long);
        const e = 1 - (1 - p) ** 3;
        const seen = { ...state };
        for (const k of glide) seen[k] = before[k] + (state[k] - before[k]) * e;
        draw(p < 1 ? seen : state, p);
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    report(announce);
  }

  function stop() {
    clearInterval(playing);
    playing = 0;
  }

  const el = (name, props = {}, ...inside) => {
    const e = Object.assign(document.createElement(name), props);
    e.append(...inside);
    return e;
  };

  const MAKE = {
    range(c) {
      const words = el('span');
      const input = el('input', { type: 'range', min: String(c.min), step: String(c.step ?? 1) });
      input.oninput = () => { stop(); cancelAnimationFrame(frame); state[c.key] = Number(input.value); settle(); show(); report(false); };
      input.onchange = () => report(true);
      widgets.push(() => {
        input.max = String(Math.min(c.max ?? Infinity, top(c.key)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t, state);
        input.setAttribute('aria-valuetext', c.value ? c.value(t, state) : String(state[c.key]));
      });
      return el('label', { className: 'range' }, words, input);
    },
    select(c) {
      const words = el('span');
      const input = el('select');
      input.onchange = () => { stop(); go({ [c.key]: input.value, ...(c.also ?? {}) }); };
      widgets.push(() => {
        const list = c.options(t);
        if (input.options.length !== list.length || input.options[0].textContent !== list[0][1]) input.replaceChildren(...list.map(([value, label]) => el('option', { value }, label)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t);
      });
      return el('label', {}, words, input);
    },
    check(c) {
      const words = el('span');
      const input = el('input', { type: 'checkbox' });
      input.onchange = () => { stop(); go({ [c.key]: input.checked }); };
      widgets.push(() => { input.checked = state[c.key]; words.textContent = c.label(t); });
      return el('label', {}, input, words);
    },
    steps(c) {
      const back = el('button', { type: 'button' });
      const next = el('button', { type: 'button' });
      const run = el('button', { type: 'button' });
      const count = el('span', { className: 'count' });
      const last = () => Math.min(c.max ?? Infinity, top(c.key));
      back.onclick = () => { stop(); if (state[c.key] > 0) go({ [c.key]: Math.ceil(state[c.key]) - 1 }); };
      next.onclick = () => { stop(); go({ [c.key]: state[c.key] >= last() ? 0 : Math.floor(state[c.key]) + 1 }); };
      run.onclick = () => {
        if (playing) { stop(); show(); report(true); return; }
        const forward = () => {
          if (state[c.key] >= last()) { stop(); show(); report(true); return; }
          go({ [c.key]: Math.floor(state[c.key]) + 1 }, false);
        };
        if (state[c.key] >= last()) go({ [c.key]: 0 }, false);
        playing = setInterval(forward, c.everyMs ?? 1100);
        forward();
      };
      widgets.push(() => {
        back.textContent = c.words(t).back;
        next.textContent = state[c.key] >= last() ? c.words(t).again : c.words(t).next;
        run.textContent = playing ? c.words(t).stop : c.words(t).run;
        back.setAttribute('aria-disabled', String(state[c.key] <= 0));
        run.hidden = still;
        count.textContent = c.words(t).count(state[c.key], last());
      });
      return el('div', { className: 'steps' }, back, next, run, count);
    },
    goto(c) {
      const b = el('button', { type: 'button' });
      b.onclick = () => { const to = c.to(state); if (to) channel?.navigateRef({ targetNodeId: to }); };
      widgets.push(() => { b.hidden = !channel || !c.to(state); b.textContent = c.label(t, state); });
      return b;
    },
  };

  function write() {
    document.title = t.title;
    root.lang = lang;
  }

  controls.append(...FIGURE.controls.map((c) => MAKE[c.type](c)));
  FIGURE.wire?.({ drawing, state, go, stop, show, report: () => report(true), still: () => still });
  write();
  show();

  acceptFigureChannel(window, {
    onInit(params, opened) {
      channel = opened;
      lang = params.locale;
      t = FIGURE.text[lang];
      capturing = params.mode === 'capture';
      still = still || params.reducedMotion === true;
      root.dataset.theme = params.theme;
      Object.assign(state, params.initialParams);
      settle();
      write();
      show();
      channel.resize({ heightPx: document.querySelector('main').scrollHeight });
      report(false);
    },
    onSetState(params) {
      stop();
      go(params.params, !capturing);
      if (capturing && params.stepId) channel.captureReady({ plateId: params.stepId, svgMarkup: new XMLSerializer().serializeToString(drawing) });
    },
  });

})();
