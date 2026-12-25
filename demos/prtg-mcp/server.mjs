// A small MCP server that lets an AI assistant read sensors from PRTG. Read only, no dependencies.
// Run: PRTG_URL=https://prtg.example.com PRTG_TOKEN=... node server.mjs
import { createInterface } from 'node:readline';

const { PRTG_URL, PRTG_TOKEN = '' } = process.env;
if (!PRTG_URL) { console.error('Set PRTG_URL and PRTG_TOKEN first.'); process.exit(1); }

// PRTG status numbers, as used by filter_status
const STATUS = { up: 3, warning: 4, down: 5, paused: 7 };

async function table(params) {
  const q = new URLSearchParams({ content: 'sensors', output: 'json', columns: 'objid,device,sensor,status,lastvalue,message', count: '50', ...params, apitoken: PRTG_TOKEN });
  const res = await fetch(`${PRTG_URL}/api/table.json?${q}`, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`PRTG answered ${res.status}`);
  return (await res.json()).sensors;
}

const TOOLS = {
  list_sensors: {
    description: 'List PRTG sensors with a given status.',
    inputSchema: { type: 'object', properties: { status: { type: 'string', enum: Object.keys(STATUS) } }, required: ['status'] },
    run: ({ status }) => {
      if (!Object.hasOwn(STATUS, status)) throw new Error('Unknown status');
      return table({ filter_status: STATUS[status] });
    },
  },
  count_by_status: {
    description: 'Count PRTG sensors by status.',
    inputSchema: { type: 'object', properties: {} },
    run: async () => Object.fromEntries(await Promise.all(Object.entries(STATUS).map(async ([name, id]) => [name, (await table({ filter_status: id, count: '50000' })).length]))),
  },
};

const send = (msg) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n');

createInterface({ input: process.stdin }).on('line', async (line) => {
  let msg;
  try { msg = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: 'Parse error' } }); }
  const { id, method, params } = msg;
  if (id === undefined) return; // notifications need no answer
  if (method === 'initialize') return send({ id, result: { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'prtg-mcp', version: '0.1.0' } } });
  if (method === 'ping') return send({ id, result: {} });
  if (method === 'tools/list') return send({ id, result: { tools: Object.entries(TOOLS).map(([name, { run, ...t }]) => ({ name, ...t })) } });
  if (method === 'tools/call') {
    const tool = Object.hasOwn(TOOLS, params?.name) && TOOLS[params.name];
    if (!tool) return send({ id, error: { code: -32602, message: 'Unknown tool' } });
    try {
      send({ id, result: { content: [{ type: 'text', text: JSON.stringify(await tool.run(params.arguments ?? {})) }] } });
    } catch (e) {
      send({ id, result: { isError: true, content: [{ type: 'text', text: e.message }] } });
    }
    return;
  }
  send({ id, error: { code: -32601, message: 'Unknown method' } });
});
