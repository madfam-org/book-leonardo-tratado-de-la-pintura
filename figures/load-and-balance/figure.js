// A man who carries a load on one shoulder bends to the other side until all the weight stands over his foot.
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

  // ---- The figure: a man with a load on one shoulder, and the line of all the weight. ----

  const FOOT = [176, 252];
  const MAN = 70;
  const HIP = 104;
  const BACK = 78;
  /** Body parts as shares of the man's weight, with how far up the bending part each one lies. */
  const LEGS = 0.36;
  const TRUNK = 0.5;
  const HEAD = 0.14;
  const rad = (d) => (d * Math.PI) / 180;
  /** The trunk turns about the hip by `lean` degrees, away from the load. */
  function pose(lean) {
    const hip = [FOOT[0] - lean * 0.25, FOOT[1] - HIP];
    const up = (far, side) => [hip[0] - Math.sin(rad(lean)) * far + Math.cos(rad(lean)) * side, hip[1] - Math.cos(rad(lean)) * far - Math.sin(rad(lean)) * side];
    return { hip, neck: up(BACK, 0), head: up(BACK + 21, -1), loaded: up(BACK - 5, 23), free: up(BACK - 5, -23), sack: up(BACK + 15, 33), up };
  }
  function centre(load, lean) {
    const p = pose(lean);
    const of = [[LEGS * MAN, (FOOT[0] + p.hip[0]) / 2 + 2], [TRUNK * MAN, p.up(BACK * 0.52, 0)[0]], [HEAD * MAN, p.head[0]], [load, p.sack[0]]];
    return of.reduce((s, [w, x]) => s + w * x, 0) / (MAN + load);
  }
  /** The lean that brings all the weight over the foot. */
  function needed(load) {
    let [lo, hi] = [-5, 40];
    for (let i = 0; i < 40; i += 1) { const m = (lo + hi) / 2; if (centre(load, m) > FOOT[0]) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  const FIGURE = {
    about: 'A man who carries a load on one shoulder bends to the other side until all the weight stands over his foot.',
    size: [360, 268],
    minHeightPx: 470,
    says: true,
    defaults: { load: 25, bends: true },
    parameters: { load: { type: 'number', min: 0, max: 60, default: 25, step: 5 }, bends: { type: 'boolean', default: true } },
    glide: ['load'],
    text: {
      en: { title: 'A load on one shoulder', load: 'Load', kg: (v) => `${v} kg on a man of ${MAN} kg`, bends: 'The man bends', none: 'With no load the man stands upright, and the line of his weight falls through his foot.',
        held: (l, d) => `With ${l} kg on one shoulder he leans ${d}° to the other side, and the line of all the weight falls through the foot.`, falls: (l, c) => `Upright under ${l} kg, the line of all the weight falls ${c} cm outside the middle of the foot: he goes down.`, row: ['Measure', 'Value'], names: ['Load, kg', 'Lean of the body, degrees', 'All the weight, cm to the side of the foot', 'Loaded shoulder above the free one, cm'] },
      'es-MX': { title: 'Un peso sobre un ombro', load: 'Peso', kg: (v) => `${v} kg sobre un hombre de ${MAN} kg`, bends: 'El hombre se dobla', none: 'Sin carga el hombre está derecho, y la línea de su peso cae por el pie.',
        held: (l, d) => `Con ${l} kg en un hombro se inclina ${d}° al lado opuesto, y la línea de todo el peso cae por el pie.`, falls: (l, c) => `Derecho bajo ${l} kg, la línea de todo el peso cae ${c} cm fuera del medio del pie: se va abajo.`, row: ['Medida', 'Valor'], names: ['Peso, kg', 'Inclinación del cuerpo, grados', 'Todo el peso, cm al lado del pie', 'Hombro cargado sobre el libre, cm'] },
    },
    now(s) {
      const lean = s.bends ? needed(s.load) - needed(0) * (s.load === 0 ? 1 : 0) : 0;
      const p = pose(lean);
      const cm = 172 / 230;
      return { lean, p, x: centre(s.load, lean), off: (centre(s.load, lean) - FOOT[0]) * cm, rise: (p.free[1] - p.loaded[1]) * cm };
    },
    draw(s) {
      const { p, x } = this.now(s);
      const [fx, fy] = FOOT;
      const limb = (pts, w) => path(`M ${pts.map((q) => `${at(q[0])} ${at(q[1])}`).join(' L ')}`, { 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const curve = (a, c, b, w) => path(`M ${at(a[0])} ${at(a[1])} Q ${at(c[0])} ${at(c[1])} ${at(b[0])} ${at(b[1])}`, { 'stroke-width': w, 'stroke-linecap': 'round' });
      const side = Math.cbrt(s.load / 60) * 46;
      const falls = Math.abs(x - fx) > 12;
      return [
        line(40, fy + 4, 320, fy + 4, { 'stroke-width': 1 }),
        // The free leg, which carries nothing, only touches the ground.
        limb([[p.hip[0] - 8, p.hip[1]], [p.hip[0] - 34, fy - 52], [p.hip[0] - 50, fy]], 9), limb([[p.hip[0] - 50, fy], [p.hip[0] - 62, fy + 0.5]], 6),
        limb([[p.hip[0] + 6, p.hip[1]], [fx + 4, fy - 52], [fx, fy]], 11), limb([[fx, fy], [fx - 14, fy + 0.5]], 6),
        // The trunk, from the hips to the shoulders.
        path(`M ${at(p.hip[0] - 14)} ${at(p.hip[1] + 6)} Q ${at(p.up(34, -10)[0])} ${at(p.up(34, -10)[1])} ${at(p.free[0])} ${at(p.free[1])} L ${at(p.loaded[0])} ${at(p.loaded[1])} Q ${at(p.up(34, 11)[0])} ${at(p.up(34, 11)[1])} ${at(p.hip[0] + 14)} ${at(p.hip[1] + 6)} Z`, { fill: 'currentColor', 'stroke-width': 5, 'stroke-linejoin': 'round' }),
        tag('ellipse', { cx: p.head[0], cy: p.head[1], rx: 10.5, ry: 14, fill: 'currentColor', transform: `rotate(${at(-this.now(s).lean * 0.5)} ${at(p.head[0])} ${at(p.head[1])})` }),
        curve(p.free, [p.free[0] - 16, p.free[1] + 32], [p.free[0] - 13, p.free[1] + 66], 7.5),
        s.load > 0 ? tag('rect', { x: p.sack[0] - side / 2 + 3, y: p.sack[1] - side + 14, width: side, height: side, rx: side * 0.28, fill: 'currentColor', 'fill-opacity': 0.16, stroke: 'currentColor', 'stroke-width': 1.4, transform: `rotate(${at(-this.now(s).lean * 0.6)} ${at(p.sack[0])} ${at(p.sack[1])})` }) : '',
        s.load > 0 ? limb([p.loaded, [p.loaded[0] + 19, p.loaded[1] + 17], [p.sack[0] + side * 0.42, p.sack[1] + 6]], 7) : curve(p.loaded, [p.loaded[0] + 16, p.loaded[1] + 32], [p.loaded[0] + 13, p.loaded[1] + 66], 7.5),
        // The line of all the weight.
        line(x, 6, x, fy + 14, { 'stroke-width': falls ? 2.4 : 1.2, 'stroke-dasharray': '7 4' }), poly([[x - 5, fy + 8], [x + 5, fy + 8], [x, fy + 16]], { fill: 'currentColor', stroke: 'none' }),
      ].join('');
    },
    say(s, t) {
      const { lean, off } = this.now(s);
      if (s.load === 0) return t.none;
      return s.bends ? t.held(s.load, Math.round(lean)) : t.falls(s.load, Math.round(Math.abs(off)));
    },
    rows(s, t) {
      const { lean, off, rise } = this.now(s);
      return [s.load, Math.round(lean), Math.round(off), Math.round(rise)].map((v, i) => ({ [t.row[0]]: t.names[i], [t.row[1]]: v }));
    },
    controls: [
      { type: 'range', key: 'load', min: 0, max: 60, step: 5, label: (t, s) => `${t.load}: ${s.load} kg`, value: (t, s) => t.kg(s.load) },
      { type: 'check', key: 'bends', label: (t) => t.bends },
    ],
    summary: {
      en: 'A man stands on one leg with a load on his shoulder, seen from the front. The broken line falls from the centre of all the weight, his own and the load. While he bends away from the load it passes through the foot. If he stays upright it falls outside, and he cannot stand.',
      'es-MX': 'Un hombre se apoya en una pierna con un peso en el hombro, visto de frente. La línea cortada cae desde el centro de todo el peso, el suyo y el de la carga. Mientras se dobla al lado contrario, pasa por el pie. Si se queda derecho, cae fuera, y no puede sostenerse.',
    },
    plates: [
      { id: 'the-man-bends', params: {}, label: { en: 'The man bends away from his load: the loaded shoulder is higher, and the line of all the weight falls through the foot.', 'es-MX': 'El hombre se dobla al lado contrario de su carga: el hombro cargado queda más alto, y la línea de todo el peso cae por el pie.' } },
      { id: 'the-man-upright', params: { load: 45, bends: false }, label: { en: 'Upright under a heavy load: the line of all the weight falls outside the foot.', 'es-MX': 'Derecho bajo un gran peso: la línea de todo el peso cae fuera del pie.' } },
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
