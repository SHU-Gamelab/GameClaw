import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

for (const [server, status] of Object.entries({
  bettergi: 'bgi_status', m7a: 'm7a_status', 'maa-bbb': 'maa_bbb_status', 'zzz-od': 'zzz_status'
})) {
  const entry = fileURLToPath(new URL('./tools/' + server + '-mcp/' + server + '-mcp.mjs', import.meta.url));
  const child = spawn(process.execPath, [entry], {stdio: ['pipe', 'pipe', 'inherit']});
  const lines = createInterface({input: child.stdout})[Symbol.asyncIterator]();
  const timer = setTimeout(() => child.kill(), 10000);
  function send(method, id, params = {}) {
    child.stdin.write(JSON.stringify({jsonrpc: '2.0', id, method, params}) + '\n');
  }
  async function response(id) {
    const {value} = await lines.next();
    assert.ok(value, server + ' stopped before replying');
    const msg = JSON.parse(value);
    assert.equal(msg.id, id);
    assert.ok(msg.result, JSON.stringify(msg.error));
    return msg.result;
  }
  try {
    send('initialize', 1, {protocolVersion:'2025-06-18', capabilities:{}, clientInfo:{name:'check',version:'1'}});
    assert.ok((await response(1)).serverInfo);
    send('notifications/initialized');
    send('tools/list', 2);
    const {tools} = await response(2);
    assert.ok(tools.some(t => t.name === status));
    console.log(server, tools.length, 'tools');
  } finally {
    clearTimeout(timer);
    child.stdin.end();
    child.kill();
  }
}
