// Still water shows the far shore to an eye that stands low enough.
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
