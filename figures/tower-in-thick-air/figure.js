// Towers of one height seen through air that is thicker the lower it lies.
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

  // ---- The figure: towers seen through air that is thicker the lower it lies. ----

  const GROUND = 150;
  const STEP = 26;
  const NEAR = [128, 206, 284];
  const N = 30;
  const TOP = 4.7;
  // The four degrees of the air, the thickest at the ground. Above them the air is clear.
  const THICK = [8, 4, 2, 1];
  /** The air that a line of sight crosses, from the eye at height `a` to a point at height `b`, `far` away. Counted in lengths of the thinnest air. */
  function crossed(a, b, far, fog) {
    let all = 0;
    const cuts = 48;
    for (let i = 0; i < cuts; i += 1) {
      const h = a + ((b - a) * (i + 0.5)) / cuts;
      all += h < 4 ? THICK[Math.max(0, Math.floor(h))] : 0;
    }
    return ((all / cuts) * Math.hypot(far, b - a) * fog) / 5;
  }
  const farOf = (i) => (NEAR[i] - N) / STEP;
  /** How much of the tower's own dark still reaches the eye. */
  const left = (air) => Math.exp(-air / 15);
  const grey = (own) => `#${[22, 24, 29].map((v, i) => Math.round([250, 251, 252][i] + (v - [250, 251, 252][i]) * (0.04 + 0.92 * own)).toString(16).padStart(2, '0')).join('')}`;
  const PARTS = 5;

  const FIGURE = {
    about: 'Towers of one height seen through air that is thicker the lower it lies.',
    size: [360, 300],
    minHeightPx: 540,
    says: true,
    defaults: { eye: 1, fog: 5, tower: 1 },
    parameters: {
      eye: { type: 'number', min: 0.5, max: 4.5, default: 1, step: 0.5 },
      fog: { type: 'number', min: 0, max: 10, default: 5, step: 1 },
      tower: { type: 'number', min: 1, max: 3, default: 1, step: 1 },
    },
    text: {
      en: { title: 'Towers in thick air', eye: 'Height of the eye N', fog: 'Thickness of the air', tower: 'Tower looked at', which: ['the nearest', 'the middle one', 'the farthest'], deg: (v) => `${v} of the air’s four degrees`, ten: (v) => `${v} of 10`,
        say: (w, a, b) => `Of ${w} tower, the top keeps ${Number(a) === 100 ? 'all' : `${a} % of`} its dark, and the foot ${b} %.`, none: 'With no air between, every part keeps its own dark.', row: ['Part, from the top', 'Air crossed', 'Of its dark, % that arrives'], parts: ['A, the top', 'B', 'C', 'D', 'E, the foot'] },
      'es-MX': { title: 'Torres en aire grueso', eye: 'Altura del ojo N', fog: 'Grueso del aire', tower: 'Torre que se mira', which: ['la más cercana', 'la de en medio', 'la más lejana'], deg: (v) => `${v} de los cuatro grados del aire`, ten: (v) => `${v} de 10`,
        say: (w, a, b) => `De la torre ${w.replace(/^la /, '')}, lo alto conserva ${Number(a) === 100 ? 'todo' : `el ${a} % de`} su oscuro, y el pie, el ${b} %.`, none: 'Sin aire de por medio, cada parte conserva su oscuro.', row: ['Parte, desde lo alto', 'Aire que se cruza', 'De su oscuro, % que llega'], parts: ['A, lo alto', 'B', 'C', 'D', 'E, el pie'] },
    },
    parts(s, i) {
      return Array.from({ length: PARTS }, (_, k) => {
        const h = TOP * (1 - (k + 0.5) / PARTS);
        const air = crossed(s.eye, h, farOf(i), s.fog);
        return { h, air, own: left(air) };
      });
    },
    draw(s) {
      const out = [];
      const y = (h) => GROUND - h * STEP;
      THICK.forEach((v, i) => out.push(tag('rect', { x: 0, y: y(i + 1), width: 360, height: STEP, fill: 'currentColor', 'fill-opacity': 0.022 * v * (s.fog / 5) })));
      out.push(line(0, GROUND, 360, GROUND, { 'stroke-width': 1 }));
      NEAR.forEach((x, i) => {
        const seen = i === s.tower - 1;
        out.push(tag('rect', { x: x - 7, y: y(TOP), width: 14, height: TOP * STEP, fill: seen ? 'currentColor' : 'none', 'fill-opacity': 0.85, stroke: 'currentColor', 'stroke-width': 1 }));
        if (seen) for (let k = 0; k <= PARTS; k += 1) out.push(line(N, y(s.eye), x - 7, y(TOP * (1 - k / PARTS)), THIN));
        if (seen) ['A', 'B', 'C', 'D', 'E'].forEach((l, k) => out.push(mark(x + 17, y(TOP * (1 - (k + 0.5) / PARTS)) + 5, l, { 'font-size': 14 })));
      });
      out.push(eye(N, y(s.eye)), mark(10, y(s.eye) + 6, 'N'));
      // Below, what the eye has before it: each tower as large as its distance leaves it, and as dark as the air leaves it.
      const foot = 292;
      [2, 1, 0].forEach((i) => {
        const k = (farOf(0) / farOf(i)) * 22;
        const cx = [70, 200, 300][i];
        this.parts(s, i).forEach(({ own }, j) => {
          const h1 = TOP * k * (1 - j / PARTS);
          out.push(tag('rect', { x: cx - k * 0.75, y: foot - h1, width: k * 1.5, height: (TOP * k) / PARTS + 0.4, fill: grey(own) }));
        });
      });
      out.push(line(0, 170, 360, 170, { 'stroke-width': 0.5, stroke: QUIET }));
      return out.join('');
    },
    say(s, t) {
      if (s.fog === 0) return t.none;
      const p = this.parts(s, s.tower - 1);
      return t.say(t.which[s.tower - 1], Math.round(p[0].own * 100), Math.round(p[4].own * 100));
    },
    rows(s, t) { return this.parts(s, s.tower - 1).map((p, k) => ({ [t.row[0]]: t.parts[k], [t.row[1]]: Math.round(p.air * 10) / 10, [t.row[2]]: Math.round(p.own * 100) })); },
    controls: [
      { type: 'range', key: 'eye', min: 0.5, max: 4.5, step: 0.5, label: (t) => t.eye, value: (t, s) => t.deg(s.eye) },
      { type: 'range', key: 'fog', min: 0, max: 10, label: (t) => t.fog, value: (t, s) => t.ten(s.fog) },
      { type: 'range', key: 'tower', min: 1, max: 3, label: (t) => t.tower, value: (t, s) => t.which[s.tower - 1] },
    ],
    summary: {
      en: 'Above, from the side: an eye, three towers of one height, and air in four degrees, each twice as thick as the one over it. Below, the same towers as that eye has them before it. The foot of a tower is lost before its top, and the farthest tower before the nearest.',
      'es-MX': 'Arriba, de costado: un ojo, tres torres de igual altura y el aire en cuatro grados, cada uno el doble de grueso que el de encima. Abajo, las mismas torres como ese ojo las tiene delante. El pie de una torre se pierde antes que lo alto, y la torre más lejana antes que la cercana.',
    },
    plates: [
      { id: 'the-near-tower', params: {}, label: { en: 'The eye N looks at the nearest tower through the four degrees of the air: its top is dark and its foot is pale.', 'es-MX': 'El ojo N mira la torre más cercana a través de los cuatro grados del aire: lo alto es oscuro y el pie es claro.' } },
      { id: 'the-far-tower', params: { tower: 3, fog: 6 }, label: { en: 'The eye looks at the farthest of three towers of one height: all of it is paler.', 'es-MX': 'El ojo mira la más lejana de tres torres de igual altura: toda ella es más clara.' } },
      { id: 'from-high-up', params: { eye: 4.5, tower: 2 }, label: { en: 'From high up, the eye sees the tops through clear air and the feet through all of it.', 'es-MX': 'Desde lo alto, el ojo ve las cumbres por aire limpio y los pies a través de todo él.' } },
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
