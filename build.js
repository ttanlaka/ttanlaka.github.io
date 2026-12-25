// Writes the five pages of the site. Edit the text here, then run: node build.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Adds a short code made from a file's content to its address, so browsers fetch it again when it changes.
const stamp = (html) => html.replace(/(src|href|poster)="(styles\.css|app\.js|assets\/[^"?#]+)"/g, (_, attr, file) =>
  `${attr}="${file}?v=${crypto.createHash('sha1').update(fs.readFileSync(path.join(__dirname, file))).digest('hex').slice(0, 8)}"`);

/* ---------- Shared pieces ---------- */
const svg = (d, extra = '') => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"${extra}>${d}</svg>`;
const I = {
  pulse: svg('<path d="M2 13h5l3-8 4 14 3-6h5"/>'),
  menu: svg('<path d="M3 6h18M3 12h18M3 18h18"/>'),
  planet: svg('<circle cx="12" cy="12" r="5.5"/><path d="M6.8 14.2C3.6 16.5 1.7 18.6 2.3 19.6c.9 1.5 6.4-.4 12.200-4.300S24 7 21.700 4.400c-.8-.9-3 .1-5.700 1.800"/>'),
  mail: svg('<rect x="2" y="4.5" width="20" height="15" rx="2.500"/><path d="M3 6.500l9 7 9-7"/>'),
  school: svg('<path d="M1.500 9L12 4l10.500 5L12 14zM6 11.500V17c3.500 2.600 8.500 2.600 12 0v-5.500"/>'),
  pin: svg('<path d="M12 22c4.500-5.500 7-9 7-12.500a7 7 0 10-14 0C5 13 7.500 16.500 12 22z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  chat: svg('<path d="M3 5h18v12H9l-5 4v-4H3z"/>'),
  doc: svg('<path d="M5 2h9l5 5v15H5zM8.500 12h7M8.500 16h7"/>'),
  arrow: svg('<path d="M3 12h18M14 5l7 7-7 7"/>'),
  down: svg('<path d="M2 8l10 9 10-9"/>'),
  save: svg('<path d="M12 3v12M7 10l5 5 5-5M3 16v5h18v-5"/>'),
  out: svg('<path d="M10 4H4v16h16v-6M14 3h7v7M21 3L11 13"/>'),
  person: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/>'),
  play: svg('<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M10 8l5 3-5 3zM8 21h8"/>'),
  linkedin: '<svg class="icon solid-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M3 1h18a2 2 0 012 2v18a2 2 0 01-2 2H3a2 2 0 01-2-2V3a2 2 0 012-2zM4.700 9.200v10.300h3.200V9.200zM6.300 4.300a1.850 1.850 0 100 3.700 1.850 1.850 0 000-3.700zM10 9.200v10.300h3.200v-5.500c0-1.500.7-2.300 1.900-2.300s1.700.8 1.700 2.300v5.500H20v-6.200c0-2.900-1.500-4.400-3.700-4.400-1.500 0-2.500.7-3.100 1.700V9.200z"/></svg>',
  github: '<svg class="icon solid-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.360.09 2 .27c1.530-1.040 2.200-.82 2.200-.82.44 1.100.16 1.920.08 2.120.51.56.82 1.270.82 2.150 0 3.070-1.870 3.750-3.650 3.950.29.25.54.73.54 1.480 0 1.070-.01 1.930-.01 2.200 0 .21.15.46.55.38A8.010 8.010 0 0016 8c0-4.420-3.580-8-8-8z"/></svg>',
};
const MAIL = 'tanlakaleo@yahoo.com';
const LINKEDIN = 'https://www.linkedin.com/in/tanlakaleo/';

const SITE = 'https://ttanlaka.github.io/';
function page({ file, title, description, body, home = false, bare = false, lost = false }) {
  const header = bare ? '' : `
<header class="top">
  <a class="home${home ? '' : ' lit'}" href="index.html" aria-label="Home">${I.pulse}</a>
  <button class="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav">${I.menu}</button>
  <nav id="nav" aria-label="Main"><ul>
    <li><a href="index.html#about-me">About</a></li>
    <li><a href="projects.html">Projects</a></li>
    <li><a href="contact.html">Contact</a></li>
    <li><a href="resume.html">Resume</a></li>
  </ul></nav>
  <div class="social">
    <a href="https://cosmars.space" aria-label="COSMARS">${I.planet}</a>
    <a href="${LINKEDIN}" aria-label="LinkedIn">${I.linkedin}</a>
    <a href="https://github.com/ttanlaka" aria-label="GitHub">${I.github}</a>
    <a href="mailto:${MAIL}" aria-label="Email">${I.mail}</a>
  </div>
</header>`;
  fs.writeFileSync(path.join(__dirname, file), stamp(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#000000">
${lost ? '<base href="/">\n<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${home ? '' : file}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${home ? '' : file}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${SITE}assets/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Leo Tanlaka, Observability Engineer and Udemy Instructor">
<meta name="twitter:card" content="summary_large_image">`}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5'/%3E%3Cpath d='M2 13h5l3-8 4 14 3-6h5' fill='none' stroke='%231fd62c' stroke-width='2'/%3E%3C/svg%3E">
<link rel="stylesheet" href="styles.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<canvas id="rain" aria-hidden="true"></canvas>
<a class="skip" href="#main">Skip to content</a>
${header}
<main id="main">
${body}
</main>
<script src="app.js" onerror="document.documentElement.classList.remove('js')"></script>
</body>
</html>
`));
}

const more = (href, text = 'Read more') => `<a class="more" href="${href}">${text} ${I.arrow}</a>`;
function win({ id, dot = '', media, title, tags, text, status = '', actions = '', extra = '' }) {
  return `
    <article class="panel win ${dot} reveal" id="${id}">
      <header class="glow"><i></i><i></i><i></i><span>${id}</span></header>
      <div class="row">
        ${media}
        <div>
          <h3>${title}</h3>
          <p class="tags">${tags}</p>
          <p class="about">${text}</p>
          ${status ? `<p class="status">Status: ${status}</p>` : ''}
          ${actions ? `<div class="actions">${actions}</div>` : ''}
        </div>
      </div>${extra}
    </article>`;
}
const path4 = (...steps) => `<span class="chain signal">${steps.map((s) => `<span>${s}</span>`).join(' → ')}</span>`;
const film = (video, caption) => `<div class="media">${video}<p class="cap under">${caption}</p></div>`;
const flow = (...steps) => `<div class="media flow signal">${steps.map((s) => `<span>${s}</span>`).join('<b aria-hidden="true">↓</b>')}</div>`;
const states = (rows) => `<div class="media"><ul class="checks stagger">${rows.map(([a, b, s]) => `<li class="${s}"><strong>${a}</strong> ${b}</li>`).join('')}</ul></div>`;

/* ---------- Moving pictures ---------- */
const movie = (file, name, w, h) => `<button class="clip" type="button" aria-label="Pause or play the ${name}"><video src="assets/${file}.mp4" poster="assets/${file}.jpg" width="${w}" height="${h}" muted loop playsinline preload="none"></video></button>`;
const clip = movie('cosmars-loop', 'COSMARS clip', 960, 540);
const grafana = movie('cosmars-grafana', 'Grafana recording: the database stops, error budgets turn red, alerts fire, then the burn rate falls again', 1280, 720);
const traceClip = movie('demo-trace', 'recording of a real trace in Grafana', 1280, 720);

const gameClip = movie('demo-2048', 'recording of the 2048 game', 1280, 720);

/* ---------- Udemy course ---------- */
const COURSE = 'https://www.udemy.com/course/splunk-observability-cloud-synthetics-and-rum-basics/';
// Save a lesson as assets/udemy-preview.mp4 and it plays here. Until then the cover opens the free preview on Udemy.
const lesson = fs.existsSync(path.join(__dirname, 'assets/udemy-preview.mp4'))
  ? `<a class="lesson" href="assets/udemy-preview.mp4" data-lesson aria-label="Watch the practical lesson with sound, 1 minute"><video src="assets/udemy-action.mp4" poster="assets/udemy-action.jpg" width="1280" height="720" muted loop playsinline preload="none"></video><span class="btn solid">${I.play} Watch with sound</span></a>`
  : `<a class="lesson" href="${COURSE}" aria-label="Watch the free preview on Udemy"><img src="assets/udemy-course.jpg" width="1000" height="563" loading="lazy" alt="Cover of my Splunk Observability Cloud course"><span class="btn solid">${I.play} Watch free preview</span></a>`;
const previews = `<ul class="previews">${[['Introduction', '2:09'], ['Creating a Splunk RUM token', '3:00'], ['How to host a web app for Splunk Synthetics monitoring', '2:34'], ['Creating a Synthetics browser test', '2:31']].map(([t, m]) => `<li><span>${t}</span><span>${m}</span></li>`).join('')}</ul>`;

/* ---------- Projects ---------- */
const P = {};

P.otel = win({
  id: 'cosmars-monitoring',
  media: `<div class="media">${grafana}
          <p class="cap under">My real Grafana dashboard, sped up 60 times. I stop the test database, the alerts fire, then I start it again and they clear. <a href="assets/cosmars-dashboard.jpg">See the full dashboard</a></p><table class="mini">
          <tr><th>Journey</th><th>Good means</th><th>Target</th></tr>
          <tr><td>Pages</td><td>Loads within 2 seconds</td><td>99.5%</td></tr>
          <tr><td>Lesson voice</td><td>No server error</td><td>99%</td></tr>
          <tr><td>API</td><td>No server error</td><td>99.5%</td></tr></table>
          </div>`,
  title: 'Monitoring COSMARS with OpenTelemetry',
  tags: 'OpenTelemetry · Prometheus · Tempo · Grafana · SLO',
  text: 'My own live app as an observability project. Every server request becomes a trace, three service targets show whether users are being served well, and two burn rate alerts each link to a runbook. To test it I stopped the database, and the API alert fired after 2 minutes 52 seconds. IP addresses, cookies and full web addresses never leave the server.',
  status: 'runs on my own computer with test traffic. Production is the next step.',
  actions: more('#cosmars', 'See the app'),
});

P.outage = win({
  id: 'outage-lab',
  dot: 'amber',
  media: `<div class="media"><p class="cap">Click a part to break it or repair it</p>
          <div class="topo" id="topo">
            <button type="button" class="n lb" data-node="lb">Load balancer<b></b></button>
            <div class="n svc" data-svc="Web">Web service<b></b></div><div class="n svc" data-svc="API">API service<b></b></div>
            <button type="button" class="n" data-node="web-1">web-1<b></b></button><button type="button" class="n" data-node="web-2">web-2<b></b></button>
            <button type="button" class="n" data-node="api-1">api-1<b></b></button><button type="button" class="n" data-node="api-2">api-2<b></b></button>
          </div>
          <p class="cap duel"><span><b id="o-plain"></b> emails without dependencies</span><span><b id="o-smart"></b> with dependencies</span></p></div>`,
  title: 'Load Balancer Outage Lab',
  tags: 'PRTG · Dependencies · Alerting · JavaScript',
  text: 'Break a load balancer or its servers and see which emails go out. Without sensor dependencies, one fault can set off eleven alarms. With them, the team gets one message that names the cause. Inspired by my work on Citrix NetScaler monitoring in PRTG.',
  actions: `<button class="btn try" type="button" aria-expanded="false" aria-controls="lab-outage">Play ▸</button>`,
  extra: `
      <div class="lab" id="lab-outage">
        <div class="presets">
          <button class="btn" type="button" data-break="lb">Load balancer fails</button>
          <button class="btn" type="button" data-break="web-1">One server fails</button>
          <button class="btn" type="button" data-break="web-1 web-2">All web servers fail</button>
          <button class="btn" type="button" data-break="">Repair everything</button>
        </div>
        <div class="mails">
          <div><h4>Without dependencies</h4><ul id="o-plain-list"></ul></div>
          <div><h4>With dependencies</h4><ul id="o-smart-list"></ul></div>
        </div>
        <p>A simulation with eleven sensors. It assumes the monitoring server reaches the web and API servers only through the load balancer.</p>
      </div>`,
});

P.alerts = win({
  id: 'alert-tuning',
  media: `<div class="media">
          <figure class="chart" id="alert-chart"><figcaption>Response time in milliseconds, simulated data</figcaption></figure>
          <ul class="legend">
            <li><svg viewBox="0 0 18 12" aria-hidden="true"><rect width="18" height="12" fill="#3a403b"/></svg>Real incident</li>
            <li><svg viewBox="0 0 18 12" aria-hidden="true"><path d="M4 1h10L9 11z" fill="#fff"/></svg>Useful page</li>
            <li><svg viewBox="0 0 18 12" aria-hidden="true"><path d="M4 1h10L9 11z" fill="#000" stroke="#ff5c5c" stroke-width="1.6"/></svg>False or repeated page</li>
          </ul></div>`,
  title: 'Alert Tuning Lab',
  tags: 'Alert noise · Thresholds · Simulation · JavaScript',
  text: 'One simulated day with three real incidents and many harmless spikes. Tune the rule until it catches all three without paging anyone for nothing.',
  actions: `<button class="btn try" type="button" aria-expanded="false" aria-controls="lab-alerts">Try it ▸</button>`,
  extra: `
      <div class="lab" id="lab-alerts">
        <div class="presets">
          <button class="btn" type="button" id="p-noisy">Noisy rule</button>
          <button class="btn" type="button" id="p-tuned">Tuned rule</button>
          <button class="btn" type="button" id="p-day">Simulate another day</button>
        </div>
        <div class="controls">
          <div><label for="thr">Alert above <output id="thr-out"></output></label><input id="thr" type="range" min="250" max="800" step="10" value="340"></div>
          <div><label for="hold">Must last for <output id="hold-out"></output></label><input id="hold" type="range" min="1" max="30" step="1" value="1"></div>
          <div><label for="group">Group repeats within <output id="group-out"></output></label><input id="group" type="range" min="0" max="60" step="5" value="0"></div>
        </div>
        <dl class="stats">
          <div><dt>Pages sent</dt><dd id="a-pages"></dd></div>
          <div><dt>False or repeated</dt><dd id="a-false"></dd></div>
          <div><dt>Incidents caught</dt><dd id="a-caught"></dd></div>
          <div><dt>Average time to detect</dt><dd id="a-delay"></dd></div>
        </dl>
        <p class="verdict" id="verdict" aria-live="polite"></p>
      </div>`,
});

P.budget = win({
  id: 'error-budget',
  media: '<div class="media"><figure class="chart" id="budget-chart"><figcaption>Error budget left, % of the 30-day budget</figcaption></figure></div>',
  title: 'Error Budget Lab',
  tags: 'SLO · Burn rate · Alerting · JavaScript',
  text: 'An incident starts and a share of requests fails. See how fast it uses up a 30-day error budget, and which alert would reach the on-call engineer first.',
  actions: `<button class="btn try" type="button" aria-expanded="false" aria-controls="lab-budget">Try it ▸</button>`,
  extra: `
      <div class="lab" id="lab-budget">
        <div class="controls">
          <div><label for="slo">Availability target</label><select id="slo"><option value="99">99%</option><option value="99.5">99.5%</option><option value="99.9" selected>99.9%</option><option value="99.95">99.95%</option><option value="99.99">99.99%</option></select></div>
          <div><label for="err">Requests failing <output id="err-out"></output></label><input id="err" type="range" min="-2" max="2" step="0.05" value="0.3"></div>
          <div><label for="dur">Incident length <output id="dur-out"></output></label><input id="dur" type="range" min="0" max="1" step="0.01" value="0.62"></div>
        </div>
        <dl class="stats">
          <div><dt>Burn rate</dt><dd id="b-burn"></dd></div>
          <div><dt>Budget used</dt><dd id="b-used"></dd></div>
          <div><dt>Budget gone after</dt><dd id="b-gone"></dd></div>
          <div><dt>First alert after</dt><dd id="b-first"></dd></div>
        </dl>
        <div class="scroll"><table class="rules">
          <thead><tr><th>Alert rule</th><th>Windows</th><th>Action</th><th>Result</th></tr></thead>
          <tbody id="rules"></tbody>
        </table></div>
        <p>Assumes steady traffic, a constant failure rate and a full budget at the start. The rules are the multiwindow burn rate alerts from Google's SRE Workbook.</p>
      </div>`,
});

P.collector = win({
  id: 'otel-rollout',
  media: film(traceClip, 'A real trace from my own test setup, not from my employer: my app sends it through an OpenTelemetry Collector to Grafana Tempo. It shows ten calls to NASA waiting for each other.'),
  title: 'OpenTelemetry Collector Rollout',
  tags: 'OpenTelemetry · Splunk · Production servers',
  text: 'Collectors on production servers send telemetry to Splunk in one open standard, so teams work from the same data and the format is not tied to one vendor.' + path4('Servers', 'Collector', 'Splunk'),
  status: 'deployed',
});

P.prtg = win({
  id: 'prtg-platform',
  dot: 'amber',
  media: states([
    ['Platform upgrade', 'Completed, with backups and snapshots', 'done'],
    ['Standard email notifications', 'Implemented and tested', 'done'],
    ['Separate production and test monitoring', 'Designed', 'open'],
    ['Citrix NetScaler monitoring over SNMP', 'Partly in place', 'busy'],
    ['Automatic NetScaler outage emails', 'In progress', 'busy'],
  ]),
  title: 'PRTG Platform Engineering',
  tags: 'PRTG · SNMP · SMTP · Citrix ADC',
  text: 'I run PRTG day to day, from single sites to environments with thousands of devices. This work makes the platform easier to trust: up to date, clearly structured, and with alerts that arrive the same way every time.',
});

P.ai = win({
  id: 'ai-monitoring',
  dot: 'amber',
  media: flow('PRTG', 'REST API', 'MCP server', 'AI assistant'),
  title: 'AI-Assisted Infrastructure Monitoring',
  tags: 'PRTG · REST API · MCP · AI',
  text: 'Connecting PRTG to an AI platform through its REST API and the Model Context Protocol. The goal is to ask about the state of the infrastructure in plain language.',
  status: 'integration started',
});

P.insights = win({
  id: 'insights-for-prtg',
  media: film(movie('demo-insights', 'recording of Insights for PRTG: a year of failures plays on a map, then causes, services and disk forecast', 1280, 720), 'The app with made-up sample data: a year of failures on the map, then causes, services and the disk forecast.'),
  title: 'Insights for PRTG',
  tags: 'PRTG · React · TypeScript · Tailwind · PowerShell',
  text: 'PRTG tells you what is down. This open source Windows app shows the few causes behind most alarms, what the downtime cost, which disk fills up next and when PRTG saw nothing at all. Every error is explained in plain words, and a report for managers is one click away. It only reads from PRTG, and the data stays on your PC.',
  status: 'early version, tested with sample data and a simulated PRTG server. The live demo uses made-up data and already shows the next version.',
  actions: '<a class="btn" href="insights/">Try the live demo ▸</a><a class="btn" href="https://github.com/ttanlaka/insights-for-prtg/releases/latest">Download ▸</a><a class="btn" href="https://github.com/ttanlaka/insights-for-prtg">See the code ▸</a>',
});

P.noise = win({
  id: 'prtg-alert-noise',
  media: film(movie('demo-alert-noise', 'recording of a PRTG alert noise report', 1280, 720), 'A report from made-up sample data: 355 alarm emails could have been 43.'),
  title: 'PRTG Alert Noise',
  tags: 'PRTG · Alert noise · Dependencies · PowerShell',
  text: 'When a router fails, PRTG can send an alarm for every sensor behind it. This open source script reads the alarm history, replays it with better settings and lists which dependencies and waiting times would have stopped the unnecessary emails.',
  status: 'early version. It has run on one small PRTG server.',
  actions: '<a class="btn" href="https://github.com/ttanlaka/prtg-alert-noise">See the code ▸</a>',
});

P.course = win({
  id: 'udemy-course',
  media: `<div class="media">${lesson}<p class="cap">The practical part of lesson 2: creating a Splunk RUM token. Silent waits are sped up. Free lessons on Udemy:</p>${previews}</div>`,
  title: 'Splunk Observability Cloud: Synthetics and RUM Basics',
  tags: 'Udemy · Instructor · Splunk · Synthetics · RUM',
  text: 'My practical, hands-on Udemy course on synthetic monitoring and real user monitoring. It is based on the kinds of issues engineers meet in real projects, and teaches concepts you can apply directly in your own work.',
  actions: `<a class="btn" href="${COURSE}">View on Udemy ▸</a>`,
});

P.game = win({
  id: 'game-monitoring',
  media: `<div class="media">${gameClip}
          <p class="cap under">The game I monitor in my Udemy course, played here by a small script. 2048 was created by <a href="https://github.com/gabrielecirulli/2048">Gabriele Cirulli</a>; I host this copy and monitor it.</p><table class="mini words">
          <tr><th>Test</th><th>What it checks</th></tr>
          <tr><td>Browser test</td><td>Loads the game like a player and times every file</td></tr>
          <tr><td>HTTP test</td><td>Checks every 10 minutes that the page answers</td></tr></table>
          </div>`,
  title: 'Monitoring a Web Game with Splunk Synthetics',
  tags: 'Splunk Observability Cloud · Synthetics · Netlify',
  text: 'The hands-on project from my Udemy course. I host a 2048 game on Netlify and let Splunk visit it from Frankfurt, Zurich, Paris and Spain, so a slow or broken page shows up before a player complains. The course then reads the results together: uptime, run duration and the load time of each file.',
  actions: `<a class="btn" href="https://sage-beijinho-99399a.netlify.app/">Play the game ▸</a><a class="btn" href="${COURSE}">See the course ▸</a>`,
});

P.cosmars = win({
  id: 'cosmars',
  media: `<div class="media">${clip}</div>`,
  title: 'COSMARS',
  tags: 'Next.js · Three.js · Postgres · iOS',
  text: 'An interactive 3D solar system for the web and iPhone that I created and run. The planets sit where they are today, based on NASA JPL data. Follow Apollo 11, 12 and 15 to the Moon, or take short lessons in the Academy. Free, with no ads and no account needed.',
  actions: '<a class="btn" href="https://cosmars.space">Open it ▸</a><a class="btn" href="https://apps.apple.com/app/id6839838333">App Store ▸</a>',
});

/* ---------- Home ---------- */
const card = (tile, name, line) => `<button class="card" type="button"><span class="tile">${tile}</span><strong class="glow">${name}</strong><span class="when">${line}</span></button>`;
page({
  file: 'index.html', home: true,
  title: 'Leo Tanlaka, Observability Engineer',
  description: 'Observability engineer and Udemy instructor in Mainz, Germany. Splunk Observability Cloud, OpenTelemetry, ThousandEyes and PRTG, plus labs you can try.',
  body: `
  <section class="hero" id="about-me">
    <div class="panel">
      <img class="portrait reveal" src="assets/leo-tanlaka.jpg" width="716" height="716" alt="Portrait of Leo Tanlaka">
      <div>
        <p class="hi glow reveal">Hi, I'm</p>
        <h1 class="reveal">Leo Tanlaka</h1>
        <p class="role glow reveal"><span id="typed" data-roles="Observability Engineer|PRTG Engineer|Udemy Instructor">Observability Engineer · Udemy Instructor</span></p>
        <p class="pitch reveal">I set up monitoring from scratch, check that its data can be trusted and help teams run it properly in production. I look after PRTG every day, from single sites to environments with thousands of devices.</p>
        <p class="pitch reveal">I also work with Splunk Observability Cloud, OpenTelemetry, ThousandEyes, Datadog, Prometheus and Grafana, and I teach Splunk Synthetics and RUM on Udemy.</p>
        <ul class="facts reveal">
          <li>${I.school}MBA · Anhalt University of Applied Sciences · 2020</li>
          <li>${I.pin}Mainz, Germany</li>
          <li>${I.chat}English, German and French</li>
        </ul>
        <div class="actions reveal">
          <a class="btn solid" href="resume.html">Resume ${I.doc}</a>
          <a class="btn" href="projects.html">Projects ${I.arrow}</a>
        </div>
      </div>
    </div>
    <a class="down" href="#featured" aria-label="Scroll down">${I.down}</a>
  </section>

  <section class="projects" id="featured">
    <h2 class="reveal">Featured Project</h2>${P.otel}
  </section>

  <section class="roles" id="roles">
    <h2 class="reveal">Experience</h2>
    <div class="stage" id="stage">
      ${card('<img src="assets/logo-uffective.jpg" width="567" height="120" alt="">', 'Uffective', 'Data Engineer | Early 2022')}
      ${card('<img src="assets/logo-accenture.svg" width="117" height="30" alt="">', 'Accenture', 'Observability Engineer | 2022 to 2024')}
      ${card('<img src="assets/logo-grenke.svg" width="113" height="33" alt="">', 'Grenke AG', 'Observability Engineer | 2024 to today')}
      ${card('<img src="assets/logo-udemy.svg" width="213" height="80" alt="">', 'Udemy', 'Instructor | Splunk Observability Cloud')}
    </div>
  </section>

  <section class="split">
    <div class="reveal">
      <h2>My Latest Course</h2>
      ${lesson}
      <h3 class="course-name"><a href="${COURSE}">Splunk Observability Cloud: Synthetics and RUM Basics</a></h3>
      <p class="handle">Four of the nine lessons are free to watch:</p>
      ${previews}
      <p class="handle"><a class="more" href="${COURSE}">See the course on Udemy ${I.arrow}</a></p>
    </div>
    <div class="reveal">
      <h2>What I Work With</h2>
      <ul class="tools stagger">${['Splunk Observability Cloud', 'OpenTelemetry', 'Cisco ThousandEyes', 'PRTG', 'Splunk ITSI', 'Splunk Enterprise', 'Datadog', 'Prometheus', 'Grafana', 'Kubernetes', 'OpenShift', 'Azure', 'AWS', 'Terraform', 'Ansible'].map((t) => `<li class="pill">${t}</li>`).join('')}</ul>
      <h2 class="next">What I Build</h2>
      ${clip}
      <p class="handle">COSMARS, my 3D solar system for the web and iPhone.</p>
      <p class="handle"><a class="more" href="https://cosmars.space">Open the app ${I.arrow}</a></p>
    </div>
  </section>

  <section class="projects" id="projects">
    <h2 class="reveal">More Projects</h2>${P.insights}${P.collector}${P.outage}${P.alerts}
    <p class="center"><a class="btn" href="projects.html">See all projects ${I.arrow}</a></p>
  </section>

  <section class="contact" id="contact">
    <div class="panel reveal">
      <h2>Get in touch</h2>
      <p>Write to me in English, German or French.</p>
      <div class="actions">
        <a class="btn solid" href="mailto:${MAIL}">${I.mail} Email</a>
        <a class="btn" href="${LINKEDIN}">${I.linkedin} LinkedIn</a>
        <a class="btn" href="https://github.com/ttanlaka">${I.github} GitHub</a>
        <a class="btn" href="resume.html">${I.doc} Resume</a>
      </div>
    </div>
  </section>`.replaceAll('href="#cosmars"', 'href="projects.html#cosmars"'),
});

/* ---------- Projects page ---------- */
page({
  file: 'projects.html',
  title: 'Projects | Leo Tanlaka',
  description: 'Observability projects by Leo Tanlaka: OpenTelemetry, open source PRTG tools, alerting labs you can try, and the COSMARS app.',
  body: `
  <section class="intro"><h1>Projects</h1>
    <p>Monitoring work from my job, labs you can try in the browser, and things I build in my own time.</p>
    <p>Each one says how far it has got.</p></section>
  <section class="projects">${P.otel}${P.insights}${P.noise}${P.outage}${P.alerts}${P.budget}${P.collector}${P.course}${P.game}${P.prtg}${P.ai}${P.cosmars}
  </section>
  <section class="contact"><div class="panel reveal">
    <h2>How I work</h2>
    <p>An alarm is only useful if someone knows what to do with it. Every alert I build should reach the right person, say what is wrong and lead to a <span class="glow">fix that lasts</span>.</p>
    ${path4('Detect', 'Notify', 'Diagnose', 'Fix', 'Prevent')}
    <p>After an incident, the finding becomes permanent detection, so the same problem is caught earlier next time.</p>
  </div></section>`,
});

/* ---------- Contact card ---------- */
page({
  file: 'contact.html', bare: true,
  title: 'Leo Tanlaka · Contact',
  description: 'Contact Leo Tanlaka, observability engineer in Mainz, Germany.',
  body: `
  <section class="vcard panel reveal stagger">
    <img src="assets/leo-tanlaka.jpg" width="716" height="716" alt="Portrait of Leo Tanlaka">
    <h1>Leo Tanlaka</h1>
    <p class="job-line">Observability Engineer · Udemy Instructor</p>
    <p class="motto">Fewer alarms. Better ones.</p>
    <a class="btn solid" href="index.html">${I.person} About me</a>
    <div class="pair"><a class="btn" href="mailto:${MAIL}">${I.mail} Email me</a><a class="btn" href="resume.html">${I.doc} Resume</a></div>
    <h2>Connect with me</h2>
    <a class="link" href="${LINKEDIN}">${I.linkedin}<span>LinkedIn<small>linkedin.com/in/tanlakaleo</small></span></a>
    <a class="link" href="https://github.com/ttanlaka">${I.github}<span>GitHub<small>github.com/ttanlaka</small></span></a>
    <a class="link" href="https://cosmars.space">${I.planet}<span>COSMARS<small>cosmars.space</small></span></a>
    <p class="site"><a href="index.html">ttanlaka.github.io</a></p>
  </section>`,
});

/* ---------- Wrong or old address ---------- */
page({
  file: '404.html', lost: true,
  title: 'Page not found | Leo Tanlaka',
  description: 'This page does not exist.',
  body: `
  <section class="intro"><h1>404</h1><p>No signal here. This page was moved or never existed.</p>
    <div class="actions center"><a class="btn solid" href="index.html">Home ${I.arrow}</a><a class="btn" href="projects.html">Projects ${I.arrow}</a></div></section>`,
});

/* ---------- Resume ---------- */
const job = (when, title, org, items) => `
  <article class="panel win reveal">
    <header class="glow"><i></i><i></i><i></i><span>${when}</span></header>
    <div class="job"><h2>${title}</h2><p class="org">${org}</p>
      <ul>${items.map((t) => `<li>${t}</li>`).join('')}</ul></div>
  </article>`;
page({
  file: 'resume.html',
  title: 'Resume | Leo Tanlaka',
  description: 'Experience, certifications and skills of Leo Tanlaka, observability engineer and Udemy instructor in Mainz, Germany.',
  body: `
  <section class="intro"><h1><span class="screen">Resume</span><span class="paper">Leo Tanlaka</span></h1>
    <p class="paper">Observability Engineer · Udemy Instructor<br>Mainz, Germany · ${MAIL} · linkedin.com/in/tanlakaleo · ttanlaka.github.io</p>
    <div class="actions center"><a class="btn solid" href="assets/Leo-Tanlaka-Resume.pdf" download>Download PDF ${I.save}</a><a class="btn" href="assets/Leo-Tanlaka-Resume.pdf" target="_blank" rel="noopener">Open in new tab ${I.out}</a></div></section>
  <section class="resume">
  <p class="summary">Observability and monitoring engineer with production experience across web and cloud environments. I set up monitoring from scratch, validate data quality and help teams build monitoring that holds up in production.</p>
${job('2024-07 to today', 'Observability Engineer', 'Grenke AG, Baden-Baden', [
    'Run Splunk Observability Cloud for banking and leasing services: OpenTelemetry instrumentation, tracing, real user monitoring, synthetic checks and detectors.',
    'Rolled out OpenTelemetry collectors on production servers, sending telemetry to Splunk.',
    'Use Cisco ThousandEyes to show whether a slowdown sits with the user, the internet provider, a SaaS vendor or an internal service.',
    'Improved and maintain the whole PRTG environment: completed the platform upgrade, standardised email notifications and removed duplicate alarms.',
    'Started connecting PRTG to an AI platform through its REST API and the Model Context Protocol.',
    'Model services in Splunk ITSI so responders see business impact instead of isolated alarms.',
    'Act as escalation point in major incidents, then turn each finding into permanent detection.',
    'Train new colleagues and interns until they use the tools on their own.'])}
${job('Online course', 'Instructor', 'Udemy', [
    'Created the course "Splunk Observability Cloud: Synthetics and RUM Basics".',
    'Teach a practical, hands-on approach based on the kinds of issues engineers meet in real projects.'])}
${job('2022-06 to 2024-06', 'Observability Engineer', 'Accenture, Frankfurt', [
    'Built and ran observability for client production platforms on Splunk Observability Cloud, Splunk Enterprise and Splunk Cloud.',
    'Standardised instrumentation on OpenTelemetry across Kubernetes and OpenShift, so new services were observable from day one.',
    'Managed monitoring configuration as code, with validation and deployment through Azure Pipelines.',
    'Defined the SLIs, dashboards and alerts used in daily service reviews and incident triage.'])}
${job('2022-01 to 2022-06', 'Data Engineer', 'Uffective GmbH, Neuss', [
    'Built Tableau dashboards that replaced manual project reporting, and optimised the SQL and data models behind them.'])}
${job('Own project', 'Monitoring COSMARS with OpenTelemetry', 'cosmars.space', [
    'Added server tracing, three service level objectives, burn rate alerts and runbooks to my own live app. It runs locally with test traffic; production is the next step.'])}
  <article class="panel win reveal">
    <header class="glow"><i></i><i></i><i></i><span>Skills</span></header>
    <dl class="job kit">
      <div><dt>Certifications</dt><dd>Splunk Observability Cloud, Splunk Enterprise Certified Admin, Splunk IT Service Intelligence, Splunk Core Certified User, Datadog, Cribl, Site Reliability Engineer, Professional Scrum</dd></div>
      <div><dt>Core platforms</dt><dd>Splunk Observability Cloud, Splunk Cloud, Splunk Enterprise, Splunk ITSI, Cisco ThousandEyes, PRTG Network Monitor</dd></div>
      <div><dt>PRTG</dt><dd>Sensors, remote probes, failover cluster and the PRTG API, from single sites to environments with thousands of devices</dd></div>
      <div><dt>Telemetry</dt><dd>OpenTelemetry, logs, metrics, traces, APM, real user and synthetic monitoring, SPL, PromQL, SLO design</dd></div>
      <div><dt>Also used</dt><dd>Grafana, Prometheus, Elastic Stack, Datadog, Jaeger, Cribl</dd></div>
      <div><dt>Cloud and platform</dt><dd>Azure, AWS, Kubernetes, OpenShift, Docker, Linux, Terraform, Ansible, Argo CD, Azure DevOps</dd></div>
      <div><dt>Languages</dt><dd>English (native), German (fluent, C1), French (business fluent)</dd></div>
      <div><dt>Education</dt><dd>MBA, Anhalt University of Applied Sciences, 2020<br>BSc Sociology, University of Buea, Cameroon, 2013</dd></div>
    </dl>
  </article>
  </section>`,
});
console.log('Wrote index, projects, contact, resume and 404.');
