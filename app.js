(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const C = { ink: '#ffffff', series: '#1fd62c', critical: '#ff5c5c', grid: '#242824', axis: '#4d544e', band: '#3a403b', surface: '#0c0c0c' };

  function el(parent, name, attrs, text) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text !== undefined) n.textContent = text;
    parent.appendChild(n);
    return n;
  }

  // hours -> "45 min", "3.5 h", "2.1 days"
  function span(h) {
    if (h * 60 < 1) return '< 1 min';
    if (h * 60 < 59.5) return Math.round(h * 60) + ' min';
    if (h < 48) return +h.toFixed(1) + ' h';
    return +(h / 24).toFixed(1) + ' days';
  }

  /* ---------- Labs that play by themselves until someone takes over ---------- */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function autoplay(host, every, step) {
    const win = host.closest('.win'), b = document.createElement('button');
    let on = !calm, seen = false, n = 0;
    b.type = 'button'; b.className = 'auto';
    const label = () => { b.textContent = on ? '❚❚ Pause demo' : '▶ Play demo'; };
    const live = win.querySelector('[aria-live]');
    const set = (v) => { on = v; label(); if (live) live.setAttribute('aria-live', v ? 'off' : 'polite'); };
    set(on);
    host.after(b);
    b.addEventListener('click', () => { set(!on); if (on) step(n++); else host.getAnimations({ subtree: true }).forEach((a) => a.finish()); });
    // Any own click, key or slider move inside the project hands over control.
    ['pointerdown', 'keydown'].forEach((type) => win.addEventListener(type, (e) => {
      if (on && !b.contains(e.target) && e.target.closest('button, input, select')) set(false);
    }));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.4 }).observe(host);
    setInterval(() => { if (on && seen && !document.hidden && !host.matches(':hover')) step(n++); }, every);
  }
  // Moves sliders smoothly through a list of [values, steps to get there, steps to wait]
  function sliders(ids, plan, draw, before) {
    let part = 0, k = 0, from = null;
    return () => {
      const [to, move, wait] = plan[part];
      if (!k) { if (before) before(part); from = ids.map((id) => +$(id).value); }
      k++;
      if (k <= move) { ids.forEach((id, i) => { $(id).value = from[i] + (to[i] - from[i]) * (k / move); }); draw(); }
      if (k >= move + wait) { k = 0; part = (part + 1) % plan.length; }
    };
  }

  /* ---------- Trace of this page load ---------- */
  function drawTrace() {
    const nav = performance.getEntriesByType('navigation')[0];
    const list = $('trace');
    if (!nav || !nav.loadEventEnd) { list.innerHTML = '<li>Your browser does not share load timings.</li>'; return; }
    const total = nav.loadEventEnd;
    const rows = [{ label: 'Whole page load', from: 0, to: total, root: true }];
    const add = (label, from, to) => { if (to > from && from <= total) rows.push({ label, from, to: Math.min(to, total) }); };
    add('Connect to server', nav.domainLookupStart, nav.connectEnd);
    add('Wait for server', nav.requestStart, nav.responseStart);
    add('Download HTML', nav.responseStart, nav.responseEnd);
    performance.getEntriesByType('resource').forEach((r) => {
      const file = r.name.split('?')[0].split('/').pop();
      if (/^(styles\.css|app\.js|leo-tanlaka\.jpg)$/.test(file)) add(file, r.startTime, r.responseEnd);
    });
    add('Build the page', nav.responseEnd, nav.domComplete);
    list.replaceChildren(...rows.map((r) => {
      const li = document.createElement('li');
      li.className = 'span' + (r.root ? ' root' : '');
      const ms = r.to - r.from;
      li.innerHTML = '<span class="label"></span><span class="track"><span class="bar"></span></span><span class="ms"></span>';
      li.children[0].textContent = r.label;
      li.querySelector('.bar').style.left = (r.from / total) * 100 + '%';
      li.querySelector('.bar').style.width = (ms / total) * 100 + '%';
      li.children[2].textContent = (ms < 10 ? ms.toFixed(1) : Math.round(ms)) + ' ms';
      return li;
    }));
  }
  if ($('trace')) window.addEventListener('load', () => setTimeout(() => {
    drawTrace();
    const bars = [...$('trace').querySelectorAll('.bar')];
    if (bars.length) autoplay($('trace'), 5500, () => bars.forEach((b) => b.animate(
      [{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'scaleX(1)', transformOrigin: 'left' }],
      { duration: Math.max(80, parseFloat(b.style.width) * 28), delay: parseFloat(b.style.left) * 28, fill: 'backwards' })));
  }, 0));

  /* ---------- Shared chart frame ---------- */
  function innerWidthOf(host) {
    const s = getComputedStyle(host);
    return host.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
  }

  function frame(host, height, label) {
    const old = host.querySelector('svg');
    if (old) old.remove();
    const W = Math.max(240, innerWidthOf(host)), m = { l: 44, r: 12, t: 22, b: 28 };
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${height}`);
    svg.setAttribute('height', height);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
    host.appendChild(svg);
    let tip = host.querySelector('.tip');
    if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; host.appendChild(tip); }
    tip.hidden = true;
    return { svg, tip, W, H: height, m, pw: W - m.l - m.r, ph: height - m.t - m.b };
  }

  function hover(f, host, read) {
    const line = el(f.svg, 'line', { y1: f.m.t, y2: f.m.t + f.ph, stroke: C.ink, 'stroke-width': 1, visibility: 'hidden' });
    const dot = el(f.svg, 'circle', { r: 4.5, fill: C.series, stroke: C.surface, 'stroke-width': 2, visibility: 'hidden' });
    const hit = el(f.svg, 'rect', { x: f.m.l, y: f.m.t, width: f.pw, height: f.ph, fill: 'transparent' });
    hit.addEventListener('pointermove', (e) => {
      const box = f.svg.getBoundingClientRect(), outer = host.getBoundingClientRect();
      const share = Math.min(1, Math.max(0, (e.clientX - box.left - f.m.l) / f.pw));
      const p = read(share);
      line.setAttribute('x1', p.x); line.setAttribute('x2', p.x);
      dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
      line.setAttribute('visibility', 'visible'); dot.setAttribute('visibility', 'visible');
      f.tip.textContent = p.text; f.tip.hidden = false;
      f.tip.style.left = box.left - outer.left + Math.max(0, Math.min(p.x + 10, f.W - f.tip.offsetWidth)) + 'px';
      const top = box.top - outer.top;
      f.tip.style.top = top + f.m.t + 4 + 'px';
    });
    hit.addEventListener('pointerleave', () => {
      line.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); f.tip.hidden = true;
    });
  }

  /* ---------- Error budget lab ---------- */
  const WINDOW_H = 720;
  const RULES = [
    { rate: 14.4, long: 1, windows: '1 h and 5 min', action: 'Page now' },
    { rate: 6, long: 6, windows: '6 h and 30 min', action: 'Page now' },
    { rate: 1, long: 72, windows: '3 days and 6 h', action: 'Open a ticket' }
  ];

  function budgetModel(slo, errPct, hours) {
    const burn = errPct / (100 - slo);
    const alerts = RULES.map((r) => {
      // The long window must average above the limit; before the incident it holds no errors.
      const at = (r.rate * r.long) / burn;
      const fires = burn >= r.rate - 1e-9 && at <= hours + 1e-9;
      return { ...r, at, fires, reason: burn < r.rate - 1e-9 ? 'Burn rate too low' : 'Incident ends first' };
    });
    return { burn, used: (burn * hours) / WINDOW_H, gone: WINDOW_H / burn, alerts };
  }

  function drawBudget() {
    const slo = +$('slo').value;
    const err = Math.min(100, Math.pow(10, +$('err').value));
    const hours = (5 / 60) * Math.pow(72 / (5 / 60), +$('dur').value);
    const b = budgetModel(slo, err, hours);
    const pct = (v) => (v >= 10 ? Math.round(v) : v >= 1 ? +v.toFixed(1) : +v.toFixed(2)) + '%';
    $('err-out').textContent = pct(err);
    $('dur-out').textContent = span(hours);
    $('b-burn').textContent = (b.burn >= 100 ? Math.round(b.burn) : +b.burn.toFixed(b.burn < 1 ? 2 : 1)) + '×';
    $('b-used').textContent = b.used >= 1 ? 'All of it' : b.used < 0.0001 ? '< 0.01%' : pct(b.used * 100);
    $('b-gone').textContent = span(b.gone);
    const first = b.alerts.filter((a) => a.fires).sort((x, y) => x.at - y.at)[0];
    $('b-first').textContent = first ? span(first.at) : 'No alert';
    $('rules').replaceChildren(...b.alerts.map((a) => {
      const tr = document.createElement('tr');
      [`Burn rate ${a.rate}×`, a.windows, a.action, a.fires ? '▲ Fires after ' + span(a.at) : a.reason].forEach((t, i) => {
        const td = document.createElement('td'); td.textContent = t;
        if (i === 3 && a.fires) td.className = 'fires';
        tr.appendChild(td);
      });
      return tr;
    }));

    const host = $('budget-chart');
    const f = frame(host, 220, `Budget left falls to ${Math.max(0, Math.round((1 - b.used) * 100))} percent after ${span(hours)}`);
    const max = hours * 1.2;
    const x = (h) => f.m.l + (h / max) * f.pw;
    const y = (v) => f.m.t + (1 - v) * f.ph;
    const left = (h) => Math.max(0, 1 - (b.burn * Math.min(h, hours)) / WINDOW_H);
    [0, 0.25, 0.5, 0.75, 1].forEach((v) => {
      el(f.svg, 'line', { x1: f.m.l, x2: f.m.l + f.pw, y1: y(v), y2: y(v), stroke: v ? C.grid : C.axis });
      el(f.svg, 'text', { x: f.m.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, v * 100 + '%');
    });
    el(f.svg, 'text', { x: f.m.l, y: f.H - 8 }, 'Start');
    el(f.svg, 'text', { x: x(hours), y: f.H - 8, 'text-anchor': 'middle' }, 'Ends, ' + span(hours));
    const pts = [[0, 1]];
    if (b.gone < hours) pts.push([b.gone, 0]);
    pts.push([hours, left(hours)], [max, left(hours)]);
    el(f.svg, 'path', { d: 'M' + pts.map((p) => x(p[0]) + ' ' + y(p[1])).join('L'), fill: 'none', stroke: C.series, 'stroke-width': 2, 'stroke-linejoin': 'round' });
    if (first) {
      const fx = x(first.at), end = fx > f.m.l + f.pw * 0.6;
      el(f.svg, 'line', { x1: fx, x2: fx, y1: f.m.t - 4, y2: f.m.t + f.ph, stroke: C.critical, 'stroke-width': 1.5 });
      el(f.svg, 'text', { x: fx + (end ? -6 : 6), y: f.m.t - 8, 'text-anchor': end ? 'end' : 'start', class: 'strong' }, '▲ First alert, ' + span(first.at));
    }
    hover(f, host, (s) => {
      const h = s * max;
      return { x: x(h), y: y(left(h)), text: `${span(h)}: ${+(left(h) * 100).toFixed(1)}% left` };
    });
  }

  /* ---------- Alert tuning lab ---------- */
  const DAY = 1440;
  function random(seed) { // mulberry32
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeDay(seed) {
    const r = random(seed), v = new Array(DAY);
    for (let i = 0; i < DAY; i++) v[i] = 210 + 50 * Math.sin(((i - 420) / DAY) * 2 * Math.PI) + (r() + r() - 1) * 45;
    for (let k = 0; k < 26; k++) { // harmless spikes, 1 to 4 minutes
      const at = Math.floor(r() * (DAY - 5)), len = 1 + Math.floor(r() * 4), h = 120 + r() * 380;
      for (let i = at; i < at + len; i++) v[i] += h;
    }
    const incidents = [[150, 330], [620, 800], [1050, 1270]].map((slot) => {
      const start = Math.floor(slot[0] + r() * (slot[1] - slot[0])), len = 28 + Math.floor(r() * 35), h = 300 + r() * 170;
      for (let i = start; i < start + len; i++) {
        const ramp = Math.min(1, (i - start + 1) / 6);
        v[i] += h * ramp * (r() < 0.07 ? 0.25 : 1);
      }
      return { start, end: start + len };
    });
    return { v: v.map((n) => Math.round(Math.min(950, n))), incidents };
  }

  function evaluate(day, thr, hold, group) {
    const pages = [];
    let run = 0, firing = false, lastEnd = -Infinity;
    day.v.forEach((n, i) => {
      if (n > thr) {
        run++;
        if (run >= hold && !firing) {
          firing = true;
          if (i - lastEnd > group) pages.push({ at: i, useful: false });
        }
      } else {
        if (firing) lastEnd = i;
        firing = false; run = 0;
      }
    });
    const delays = [];
    day.incidents.forEach((inc) => {
      const p = pages.find((q) => q.at >= inc.start && q.at < inc.end);
      if (p) { p.useful = true; delays.push(p.at - inc.start + 1); }
    });
    return { pages, caught: delays.length, delay: delays.length ? delays.reduce((a, c) => a + c, 0) / delays.length : null };
  }

  let seed = 4, day = makeDay(seed);
  const clock = (i) => String(Math.floor(i / 60)).padStart(2, '0') + ':' + String(i % 60).padStart(2, '0');

  function drawAlerts() {
    const thr = +$('thr').value, hold = +$('hold').value, group = +$('group').value;
    const res = evaluate(day, thr, hold, group);
    const wasted = res.pages.length - res.caught;
    $('thr-out').textContent = thr + ' ms';
    $('hold-out').textContent = hold + ' min';
    $('group-out').textContent = group ? group + ' min' : 'off';
    $('a-pages').textContent = res.pages.length;
    $('a-false').textContent = wasted;
    $('a-caught').textContent = res.caught + ' of 3';
    $('a-delay').textContent = res.delay === null ? 'None' : Math.round(res.delay) + ' min';
    $('verdict').textContent =
      res.caught < 3 ? `This rule stays quiet during ${3 - res.caught} of 3 real incidents. Customers would notice before you do.`
      : wasted > 10 ? 'Every incident is caught, but the useful pages are buried. After a week of this, people mute the channel.'
      : wasted > 0 ? `Close. All three incidents are caught, with ${wasted} page${wasted > 1 ? 's' : ''} nobody needed.`
      : 'Three incidents, three pages. This is a rule people will trust.';

    const host = $('alert-chart');
    const f = frame(host, 220, `${res.pages.length} pages sent, ${wasted} false or repeated, ${res.caught} of 3 incidents caught`);
    const x = (i) => f.m.l + (i / (DAY - 1)) * f.pw;
    const y = (n) => f.m.t + (1 - n / 1000) * f.ph;
    day.incidents.forEach((inc) => el(f.svg, 'rect', { x: x(inc.start), y: f.m.t, width: x(inc.end) - x(inc.start), height: f.ph, fill: C.band }));
    [0, 250, 500, 750, 1000].forEach((n) => {
      el(f.svg, 'line', { x1: f.m.l, x2: f.m.l + f.pw, y1: y(n), y2: y(n), stroke: n ? C.grid : C.axis });
      el(f.svg, 'text', { x: f.m.l - 8, y: y(n) + 4, 'text-anchor': 'end' }, n.toLocaleString('en'));
    });
    const step = f.W < 520 ? 6 : 3;
    for (let h = 0; h < 24; h += step) el(f.svg, 'text', { x: x(h * 60), y: f.H - 8, 'text-anchor': h ? 'middle' : 'start' }, clock(h * 60));
    el(f.svg, 'path', { d: 'M' + day.v.map((n, i) => x(i).toFixed(1) + ' ' + y(n).toFixed(1)).join('L'), fill: 'none', stroke: C.series, 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
    el(f.svg, 'line', { x1: f.m.l, x2: f.m.l + f.pw, y1: y(thr), y2: y(thr), stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' });
    // Wasted pages first, so useful ones stay visible on top.
    res.pages.slice().sort((a, b) => a.useful - b.useful).forEach((p) => {
      const px = x(p.at);
      el(f.svg, 'path', { d: `M${px - 5} 5h10l-5 10z`, fill: p.useful ? C.ink : C.surface, stroke: p.useful ? C.surface : C.critical, 'stroke-width': 1.5 });
    });
    hover(f, host, (s) => {
      const i = Math.round(s * (DAY - 1));
      return { x: x(i), y: y(day.v[i]), text: `${clock(i)}: ${day.v[i]} ms` };
    });
  }

  function setRule(thr, hold, group) {
    $('thr').value = thr; $('hold').value = hold; $('group').value = group;
    drawAlerts();
  }

  // Redraw a chart whenever its box changes width.
  function keepDrawn(host, draw) {
    let width = 0;
    new ResizeObserver(() => {
      if (host.clientWidth !== width) { width = host.clientWidth; draw(); }
    }).observe(host);
    draw();
  }
  if ($('budget-chart')) {
    ['slo', 'err', 'dur'].forEach((id) => $(id).addEventListener('input', drawBudget));
    keepDrawn($('budget-chart'), drawBudget);
    autoplay($('budget-chart'), 90, sliders(['err', 'dur'], [[[1.1, 0.62], 45, 25], [[1.1, 0.35], 30, 25], [[-0.6, 0.9], 50, 25], [[0.3, 0.62], 35, 25]], drawBudget));
  }
  if ($('alert-chart')) {
    ['thr', 'hold', 'group'].forEach((id) => $(id).addEventListener('input', drawAlerts));
    $('p-noisy').addEventListener('click', () => setRule(340, 1, 0));
    $('p-tuned').addEventListener('click', () => setRule(380, 5, 30));
    $('p-day').addEventListener('click', () => { day = makeDay(++seed); drawAlerts(); });
    keepDrawn($('alert-chart'), drawAlerts);
    autoplay($('alert-chart'), 110, sliders(['thr', 'hold', 'group'], [[[380, 5, 30], 40, 30], [[340, 1, 0], 25, 20]], drawAlerts, (part) => { if (!part) day = makeDay(++seed); }));
  }

  /* ---------- Load balancer outage lab ---------- */
  const SERVICES = [{ name: 'Web', servers: ['web-1', 'web-2'] }, { name: 'API', servers: ['api-1', 'api-2'] }];

  function outage(broken) {
    const lb = broken.has('lb'), plain = [], smart = [], state = { lb: lb ? 'DOWN' : 'UP' };
    if (lb) {
      plain.push('Load balancer: no answer');
      smart.push('PAGE: Load balancer is down. Web and API are offline.');
    }
    SERVICES.forEach((s) => {
      const failed = s.servers.filter((n) => broken.has(n));
      s.servers.forEach((n) => {
        // Behind a dead load balancer a healthy server cannot be checked, so its sensors fail as well.
        state[n] = broken.has(n) ? 'DOWN' : lb ? 'NO DATA' : 'UP';
        if (state[n] !== 'UP') plain.push(n + ': ping failed', n + ': pool member down');
      });
      const off = lb || failed.length === s.servers.length;
      state[s.name] = off ? 'DOWN' : failed.length ? 'AT RISK' : 'UP';
      if (off) plain.push(s.name + ' service: down');
      if (lb) return;
      if (off) smart.push('PAGE: ' + s.name + ' service is offline. ' + failed.join(' and ') + ' both failed.');
      else if (failed.length) smart.push('TICKET: ' + failed[0] + ' is down. ' + s.name + ' still runs on ' + s.servers.find((n) => !broken.has(n)) + '.');
    });
    return { state, plain, smart };
  }

  if ($('topo')) {
    let broken = new Set(['lb']);
    const fill = (id, lines) => $(id).replaceChildren(...(lines.length ? lines : ['No emails']).map((text) => {
      const li = document.createElement('li'); li.textContent = text; return li;
    }));
    const draw = () => {
      const r = outage(broken);
      $('topo').querySelectorAll('.n').forEach((n) => {
        const s = r.state[n.dataset.node || n.dataset.svc];
        n.dataset.state = s;
        n.querySelector('b').textContent = s;
        if (n.dataset.node) n.setAttribute('aria-pressed', String(broken.has(n.dataset.node)));
      });
      $('o-plain').textContent = r.plain.length;
      $('o-smart').textContent = r.smart.length;
      fill('o-plain-list', r.plain);
      fill('o-smart-list', r.smart);
    };
    $('topo').addEventListener('click', (e) => {
      const n = e.target.closest('[data-node]');
      if (!n) return;
      if (!broken.delete(n.dataset.node)) broken.add(n.dataset.node);
      draw();
    });
    document.querySelectorAll('[data-break]').forEach((b) => b.addEventListener('click', () => {
      broken = new Set(b.dataset.break.split(' ').filter(Boolean));
      draw();
    }));
    draw();
    const story = [[], ['web-1'], ['web-1', 'web-2'], ['web-1'], [], ['lb'], ['lb']];
    autoplay($('topo'), 1900, (n) => { broken = new Set(story[n % story.length]); draw(); });
  }

  /* ---------- Open and close a lab ---------- */
  document.querySelectorAll('.try').forEach((b) => {
    const lab = $(b.getAttribute('aria-controls')), label = b.textContent;
    lab.hidden = true;
    b.addEventListener('click', () => {
      lab.hidden = !lab.hidden;
      b.setAttribute('aria-expanded', String(!lab.hidden));
      b.textContent = lab.hidden ? label : 'Close ▾';
    });
  });

  /* ---------- App clips play while they are on screen ---------- */
  const watching = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) target.pause();
    else if (!calm && !target.dataset.stopped) target.play().catch(() => {});
  }), { threshold: 0.3 });
  document.querySelectorAll('.clip').forEach((b) => {
    const v = b.querySelector('video');
    v.muted = true;
    watching.observe(v);
    b.addEventListener('click', () => {
      if (v.paused) { delete v.dataset.stopped; v.play().catch(() => {}); } else { v.dataset.stopped = '1'; v.pause(); }
    });
  });

  /* ---------- Typed role ---------- */
  const typed = $('typed');
  if (typed && !calm) {
    const roles = typed.dataset.roles.split('|'), shown = document.createElement('span'), all = document.createElement('span');
    all.className = 'sr'; all.textContent = typed.textContent;
    shown.className = 'caret'; shown.setAttribute('aria-hidden', 'true');
    typed.replaceChildren(all, shown);
    let r = 0, n = 0, step = 1;
    (function type() {
      n += step;
      shown.textContent = roles[r].slice(0, n) || '\u200b';
      let wait = step > 0 ? 65 : 30;
      if (step > 0 && n >= roles[r].length) { step = -1; wait = 2200; }
      else if (step < 0 && n <= 0) { step = 1; r = (r + 1) % roles.length; wait = 350; }
      setTimeout(type, wait);
    })();
  }

  /* ---------- Falling letters ---------- */
  (function rain() {
    const c = $('rain'), g = c.getContext('2d'), CELL = 18.5;
    const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ01';
    let drops = [], last = 0;
    function size() {
      c.width = innerWidth; c.height = innerHeight;
      drops = Array.from({ length: Math.ceil(c.width / CELL) }, (_, i) => drops[i] || 0);
    }
    function step() {
      g.fillStyle = 'rgba(0, 0, 0, 0.12)';
      g.fillRect(0, 0, c.width, c.height);
      g.font = '18px "Share Tech Mono", Consolas, monospace';
      drops.forEach((row, i) => {
        const y = row * CELL;
        g.fillStyle = y < c.height * 0.45 ? '#1fd62c' : '#0b7a1c';
        g.fillText(LETTERS[Math.floor(Math.random() * LETTERS.length)], i * CELL, y);
        drops[i] = y > c.height && Math.random() > 0.95 ? 0 : row + 1;
      });
    }
    size();
    // With reduced motion the letters stand still, spread over the whole screen.
    const still = () => { drops = drops.map(() => Math.floor(Math.random() * c.height / CELL)); for (let i = 0; i < 14; i++) step(); };
    addEventListener('resize', () => { size(); if (calm) still(); });
    if (calm) { still(); return; }
    requestAnimationFrame(function tick(t) {
      if (t - last > 70) { last = t; step(); }
      requestAnimationFrame(tick);
    });
  })();

  /* ---------- Fade in ---------- */
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('show'); seen.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  const heroParts = [...document.querySelectorAll('.hero .reveal')];
  document.querySelectorAll('.reveal').forEach((n) => {
    if (!calm && heroParts.includes(n)) n.style.transitionDelay = heroParts.indexOf(n) * 0.18 + 's';
    seen.observe(n);
  });

  /* ---------- Mobile menu ---------- */
  const menu = document.querySelector('.menu'), nav = $('nav');
  if (menu) {
  const toggle = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  nav.addEventListener('click', () => toggle(false));
  }

  /* ---------- Role carousel ---------- */
  const stage = $('stage');
  if (stage) {
    const first = stage.children.length;
    [...stage.children].forEach((c) => { const copy = c.cloneNode(true); copy.tabIndex = -1; copy.setAttribute('aria-hidden', 'true'); stage.append(copy); });
    const cards = [...stage.children], n = cards.length;
    let middle = first - 2, paused = false;
    const place = () => cards.forEach((card, i) => {
      let off = (i - middle + n) % n;
      if (off > n / 2) off -= n;
      const gap = Math.min(290, Math.max(210, stage.clientWidth / 4.4));
      card.style.transform = `translate(${off * gap}px, ${Math.abs(off) * 22}px) scale(${1 - Math.min(3, Math.abs(off)) * 0.2})`;
      card.style.opacity = [1, 0.6, 0.25][Math.abs(off)] || 0;
      card.style.visibility = Math.abs(off) > 2 ? 'hidden' : 'visible';
      card.style.zIndex = 3 - Math.abs(off);
      card.setAttribute('aria-current', String(off === 0));
    });
    cards.forEach((card, i) => card.addEventListener('click', () => { middle = i; place(); }));
    ['pointerenter', 'focusin'].forEach((e) => stage.addEventListener(e, () => { paused = true; }));
    ['pointerleave', 'focusout'].forEach((e) => stage.addEventListener(e, () => { paused = false; }));
    addEventListener('resize', place);
    place();
    if (!calm) setInterval(() => { if (!paused && !document.hidden) { middle = (middle + 1) % n; place(); } }, 3500);
  }
})();
