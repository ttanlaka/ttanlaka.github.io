// Runs the MCP server against made-up sensors. A scripted client stands in for the AI assistant.
// Run: node demo.mjs
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const SENSORS = [
  ['lb-01', 'HTTP health check', 5, 'Timeout after 60 s'],
  ['web-01', 'Pool member', 5, 'Member is down'],
  ['web-02', 'CPU load', 4, '91% is above the 85% warning limit'],
  ['db-01', 'Disk free', 4, '12% left on drive D'],
  ['probe-02', 'Ping', 7, 'Paused for maintenance'],
  ...['web-01', 'web-02', 'db-01', 'app-01', 'app-02', 'mail-01', 'dns-01'].flatMap((d) => [[d, 'Ping', 3, 'OK'], [d, 'Uptime', 3, 'OK']]),
].map(([device, sensor, status, message], i) => ({ objid: 2001 + i, device, sensor, status_raw: status, message }));

// The one PRTG address the server needs, with the same parameters
const api = createServer((req, res) => {
  const want = Number(new URL(req.url, 'http://x').searchParams.get('filter_status'));
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ sensors: SENSORS.filter((s) => s.status_raw === want) }));
}).listen(0, '127.0.0.1', async () => {
  const child = spawn(process.execPath, [fileURLToPath(new URL('./server.mjs', import.meta.url))], {
    env: { ...process.env, PRTG_URL: `http://127.0.0.1:${api.address().port}`, PRTG_TOKEN: 'demo' }, stdio: ['pipe', 'pipe', 'inherit'],
  });
  const waiting = new Map();
  createInterface({ input: child.stdout }).on('line', (l) => { const m = JSON.parse(l); waiting.get(m.id)(m.result); });
  let id = 0;
  const ask = (method, params) => new Promise((done) => { waiting.set(++id, done); child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n'); });
  const call = async (name, args) => JSON.parse((await ask('tools/call', { name, arguments: args })).content[0].text);

  const hello = await ask('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'demo', version: '1' } });
  child.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
  console.log(`connected to ${hello.serverInfo.name} ${hello.serverInfo.version}`);
  console.log('tools: ' + (await ask('tools/list')).tools.map((t) => t.name).join(', '));

  console.log('\n> count_by_status');
  console.log(Object.entries(await call('count_by_status', {})).map(([k, v]) => `${k} ${v}`).join('   '));
  for (const status of ['down', 'warning']) {
    console.log(`\n> list_sensors { status: "${status}" }`);
    for (const s of await call('list_sensors', { status })) console.log(`${s.device.padEnd(8)} ${s.sensor.padEnd(18)} ${s.message}`);
  }
  child.kill(); api.close();
});
