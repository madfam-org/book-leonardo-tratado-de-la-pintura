// A round body between two coloured cards, with the light that each of them returns to it.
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
