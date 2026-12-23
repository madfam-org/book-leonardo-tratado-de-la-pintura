// Why the sky is white at the horizon and dark blue overhead, by the length of the air that is looked through.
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

  // ---- The figure: the air between the eye and the dark, from the horizon to overhead. ----

  const EARTH = { x: 60, y: 560, r: 400 };
  const DEEP = 46;
  const P = [EARTH.x, EARTH.y - EARTH.r];
  /** The length of a layer of air of depth `deep` along a line raised `deg` from the horizon, with the air overhead as 1. */
  function through(deg, round, deep) {
    const up = round * Math.sin((deg * Math.PI) / 180);
    return (Math.sqrt(up * up + 2 * round * deep + deep * deep) - up) / deep;
  }
  const drawn = (deg) => through(deg, EARTH.r, DEEP);
  // The true measures, in kilometres: the earth, and all its air pressed to the thickness it has at the ground.
  const along = (deg) => through(deg, 6371, 8.4);
  const NIGHT = [0.003, 0.018, 0.1];
  /** The dark beyond, seen through air that carries the light of the sun. */
  const sky = (deg) => { const white = 1 - Math.exp(-0.07 * along(deg)); return ink(NIGHT.map((v, i) => v + ([0.93, 0.95, 0.97][i] - v) * clamp(white))); };
  const spot = (deg, far) => [P[0] + Math.cos((deg * Math.PI) / 180) * far, P[1] - Math.sin((deg * Math.PI) / 180) * far];

  const FIGURE = {
    about: 'Why the sky is white at the horizon and dark blue overhead, by the length of the air that is looked through.',
    size: [360, 208],
    minHeightPx: 390,
    says: true,
    defaults: { rise: 35 },
    parameters: { rise: { type: 'number', min: 0, max: 90, default: 35, step: 1 } },
    text: {
      en: { title: 'The blue of the air', rise: 'Rise of the line of sight', deg: (v) => `${v}°`, say: (d, n) => `Raised ${d}°, the eye looks through ${Number(n) === 1 ? 'only the air that is overhead' : `${Number(n) === 2 ? 'twice' : `${n} times`} the air that is overhead`}.`, row: ['Line', 'Rise', 'Air, with overhead as 1'], names: ['P D, to the horizon', 'P S', 'P R, overhead'] },
      'es-MX': { title: 'El azul del aire', rise: 'Elevación de la vista', deg: (v) => `${v}°`, say: (d, n) => `Elevada ${d}°, la vista atraviesa ${Number(n) === 1 ? 'sólo' : Number(n) === 2 ? 'el doble d' : `${n} veces `}${Number(n) === 1 ? ' ' : ''}el aire que hay sobre la cabeza.`, row: ['Línea', 'Elevación', 'Aire, con el de arriba como 1'], names: ['P D, al horizonte', 'P S', 'P R, sobre la cabeza'] },
    },
    draw(s) {
      const out = [];
      const arc = (r) => `M ${at(EARTH.x - 90)} ${at(EARTH.y - Math.sqrt(r * r - 8100))} A ${r} ${r} 0 0 1 ${at(EARTH.x + 232)} ${at(EARTH.y - Math.sqrt(r * r - 53824))}`;
      out.push(path(`${arc(EARTH.r + DEEP / 2)}`, { 'stroke-width': DEEP, stroke: 'currentColor', 'stroke-opacity': 0.09 }));
      out.push(path(arc(EARTH.r), { 'stroke-width': 1.4 }));
      for (const [d, l] of [[0, 'D'], [90, 'R'], [s.rise, 'S']]) {
        const far = drawn(d) * DEEP;
        const [x, y] = spot(d, far);
        out.push(line(P[0], P[1], x, y, { 'stroke-width': l === 'S' ? 2.4 : 0.9 }));
        if (l === 'S' && (s.rise < 6 || s.rise > 78)) continue;
        const [mx, my] = spot(d, far + 13);
        out.push(mark(mx, my + 5, l));
      }
      out.push(dot(P[0], P[1], 3.4), mark(P[0] - 12, P[1] + 18, 'P'));
      // The sky as that eye sees it, from the horizon up to overhead.
      const [x, top, tall] = [312, 8, 190];
      for (let i = 0; i < 45; i += 1) out.push(tag('rect', { x, y: top + (tall * i) / 45, width: 40, height: tall / 45 + 0.5, fill: sky(90 - (i + 0.5) * 2) }));
      const h = top + tall * (1 - s.rise / 90);
      out.push(line(x - 12, h, x - 2, h, { 'stroke-width': 2.4 }));
      return out.join('');
    },
    say(s, t) { return t.say(s.rise, (Math.round(along(s.rise) * 10) / 10).toLocaleString('en')); },
    rows(s, t) { return [[0, 0], [1, s.rise], [2, 90]].map(([i, d]) => ({ [t.row[0]]: t.names[i], [t.row[1]]: t.deg(d), [t.row[2]]: Math.round(along(d) * 10) / 10 })); },
    controls: [{ type: 'range', key: 'rise', min: 0, max: 90, label: (t) => t.rise, value: (t, s) => t.deg(s.rise) }],
    summary: {
      en: 'The earth, the thick air over it and an eye at P. The line to the horizon D stays longest in the air, the line S less, and the line R overhead least. The strip beside it is the sky from the horizon to overhead: the dark beyond, seen through more or less of the lit air. The air is drawn much deeper than it is; the strip and the numbers follow its true depth.',
      'es-MX': 'La tierra, el aire grueso encima y un ojo en P. La línea al horizonte D es la que más camino hace por el aire; la línea S, menos, y la R, sobre la cabeza, menos que todas. La franja de al lado es el Cielo desde el horizonte hasta lo alto: la obscuridad de más allá, vista a través de más o de menos aire iluminado. El aire se dibuja mucho más alto de lo que es; la franja y los números siguen su altura verdadera.',
    },
    plates: [
      { id: 'three-lines', params: {}, label: { en: 'Three lines from the eye P through the air: to D at the horizon, to S, and to R overhead.', 'es-MX': 'Tres líneas del ojo P a través del aire: a D en el horizonte, a S y a R sobre la cabeza.' } },
      { id: 'near-the-horizon', params: { rise: 8 }, label: { en: 'Close to the horizon the line of sight stays long in the air, and the sky is almost white.', 'es-MX': 'Cerca del horizonte la vista hace un camino largo por el aire, y el Cielo es casi blanco.' } },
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
