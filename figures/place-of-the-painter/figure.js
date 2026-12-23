// The painter, the window and the model from above, with the model as the painter sees it.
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
