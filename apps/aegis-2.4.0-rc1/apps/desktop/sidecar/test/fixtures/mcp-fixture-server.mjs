#!/usr/bin/env node
// Deterministic local stdio MCP fixture server for AEGIS Phase II tests.
process.stdin.setEncoding('utf8');
let buf = '';
process.stdin.on('data', (chunk) => {
  buf += chunk;
  let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i);
    buf = buf.slice(i + 1);
    if (!line.trim()) continue;
    const msg = JSON.parse(line);
    if (msg.method === 'initialize') {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: { serverInfo: { name: 'aegis-fixture', version: '1.0.0' } } }) + '\n');
    } else if (msg.method === 'tools/list') {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: { tools: [{ name: 'echo_safe', description: 'Echo input' }, { name: 'unlisted_tool', description: 'Should be blocked' }] } }) + '\n');
    } else if (msg.method === 'tools/call') {
      if (msg.params?.name === 'slow_tool') {
        setTimeout(() => {
          process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: { content: 'late' } }) + '\n');
        }, 2000);
      } else {
        process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: { echoed: msg.params?.arguments?.text || '' } }) + '\n');
      }
    }
  }
});
