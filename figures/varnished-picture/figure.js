// A varnished picture gives back the light of the window, as a mirror does.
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
