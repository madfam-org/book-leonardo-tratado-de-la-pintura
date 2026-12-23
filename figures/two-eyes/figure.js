// Two eyes see round a small body, and one eye does not.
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
