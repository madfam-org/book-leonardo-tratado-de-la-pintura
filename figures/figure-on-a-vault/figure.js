// How a figure twenty-four braccia high is drawn on a wall of twelve and on the vault over it.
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

  // ---- The figure: a figure twenty-four braccia high on a wall of twelve, with the rest of it on the vault. ----

  const B = 7;
  const WALLX = 236;
  const FLOOR = 232;
  const HALF = 12;
  const ROUND = HALF * B;
  const LOOK = 2.8;
  const eyeOf = (s) => [WALLX - s.away * B, FLOOR - LOOK * B];
  /** Where the line from the eye to the height `h` of the true figure meets the wall or the vault, and how far up the painted surface that is. */
  function lands(s, h) {
    if (h <= HALF) return { at: [WALLX, FLOOR - h * B], along: h, near: 1 };
    const [ex, ey] = eyeOf(s);
    const [tx, ty] = [WALLX, FLOOR - h * B];
    const [cx, cy] = [WALLX - ROUND, FLOOR - ROUND];
    const [dx, dy] = [tx - ex, ty - ey];
    const a = dx * dx + dy * dy;
    const b = 2 * (dx * (ex - cx) + dy * (ey - cy));
    const c = (ex - cx) ** 2 + (ey - cy) ** 2 - ROUND * ROUND;
    const k = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
    const p = [ex + dx * k, ey + dy * k];
    return { at: p, along: HALF + (Math.atan2(cy - p[1], p[0] - cx) * ROUND) / B, near: k };
  }
  // Half-widths of a clothed figure, in hundredths of its height.
  const SHAPE = [[0, 9], [3, 11], [20, 12.2], [40, 13], [52, 11], [60, 8.5], [66, 10], [72, 11.5], [80, 12.5], [84, 9], [86.5, 3], [87.4, 3.6], [90, 5], [93, 5.4], [96, 4.8], [98.6, 2.8], [100, 0.4]];
  const round2 = (v) => Math.round(v * 10) / 10;

  const FIGURE = {
    about: 'How a figure twenty-four braccia high is drawn on a wall of twelve and on the vault over it.',
    size: [360, 244],
    minHeightPx: 440,
    says: true,
    defaults: { away: 20 },
    parameters: { away: { type: 'number', min: 14, max: 30, default: 20, step: 1 } },
    text: {
      en: { title: 'A figure on a wall and its vault', away: 'Distance of the eye F', br: (v) => `${v} braccia`, say: (d, p) => `Seen from ${d} braccia away, the upper half of the figure, twelve braccia, takes ${p} on the vault.`, row: ['Height in the true figure, braccia', 'Place on the painted surface, braccia from the floor', 'Breadth, with the true one as 100'] },
      'es-MX': { title: 'Una figura en la pared y en la bóveda', away: 'Distancia del ojo F', br: (v) => `${v} brazas`, say: (d, p) => `Vista desde ${d} brazas, la mitad alta de la figura, de doce brazas, ocupa ${p} en la bóveda.`, row: ['Altura en la figura verdadera, brazas', 'Lugar en la superficie pintada, brazas desde el suelo', 'Ancho, con el verdadero como 100'] },
    },
    draw(s) {
      const [ex, ey] = eyeOf(s);
      const out = [
        line(8, FLOOR, 352, FLOOR, { 'stroke-width': 1 }),
        path(`M ${WALLX} ${FLOOR} L ${WALLX} ${FLOOR - ROUND} A ${ROUND} ${ROUND} 0 0 0 ${WALLX - ROUND} ${FLOOR - 2 * ROUND}`, { 'stroke-width': 4 }),
        line(WALLX, FLOOR - ROUND, WALLX, FLOOR - 24 * B, DASH),
      ];
      for (let h = 0; h <= 24; h += 4) {
        const q = lands(s, h);
        out.push(line(ex, ey, ...q.at, THIN));
        if (h > HALF) out.push(line(...q.at, WALLX, FLOOR - h * B, { ...DASH, 'stroke-opacity': 0.6 }), dot(...q.at, 3));
      }
      // The figure as it is painted, with the wall and the vault laid flat. It is broken at the line where the vault begins.
      const cx = 304;
      const flat = SHAPE.map(([p, w]) => { const h = (p / 100) * 24; const q = lands(s, h); return [((w * 24) / 100) * q.near * B, FLOOR - q.along * B]; });
      out.push(poly([...flat.map(([w, y]) => [cx - w, y]), ...flat.map(([w, y]) => [cx + w, y]).reverse()], { fill: 'currentColor', stroke: 'none' }));
      out.push(line(cx - 40, FLOOR - ROUND, cx + 44, FLOOR - ROUND, DASH));
      out.push(eye(ex, ey, -24), mark(ex - 20, ey + 6, 'F'), mark(WALLX + 13, FLOOR - ROUND + 6, 'M'), mark(WALLX + 13, FLOOR - 5, 'N'), mark(WALLX - ROUND - 12, FLOOR - 2 * ROUND + 6, 'R'));
      return out.join('');
    },
    say(s, t) { return t.say(s.away, round2(lands(s, 24).along - HALF)); },
    rows(s, t) { return [0, 4, 8, 12, 16, 20, 24].map((h) => { const q = lands(s, h); return { [t.row[0]]: h, [t.row[1]]: round2(q.along), [t.row[2]]: Math.round(q.near * 100) }; }); },
    controls: [{ type: 'range', key: 'away', min: 14, max: 30, label: (t) => t.away, value: (t, s) => t.br(s.away) }],
    summary: {
      en: 'From the side, a wall M N twelve braccia high and the vault M R over it. Behind them stands the true figure of twenty-four braccia, as a broken line. The lines from its divisions to the eye F cut the vault where each part must be painted. At the right, the figure as it is painted, with the wall and the vault laid flat.',
      'es-MX': 'De costado, una pared M N de doce brazas de alto y la bóveda M R encima. Detrás está la figura verdadera de veinte y cuatro brazas, como línea cortada. Las líneas de sus divisiones al ojo F cortan la bóveda en donde ha de pintarse cada parte. A la derecha, la figura como se pinta, con la pared y la bóveda extendidas.',
    },
    plates: [
      { id: 'from-twenty-braccia', params: {}, label: { en: 'The lines from the true figure to the eye F cut the vault M R, and give the places of its upper half.', 'es-MX': 'Las líneas de la figura verdadera al ojo F cortan la bóveda M R y dan los lugares de su mitad alta.' } },
      { id: 'from-close-by', params: { away: 14 }, label: { en: 'From fourteen braccia, the upper half takes another measure on the vault.', 'es-MX': 'Desde catorce brazas, la mitad alta toma otra medida en la bóveda.' } },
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
