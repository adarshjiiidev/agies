import test from 'node:test';
import assert from 'node:assert/strict';
import { SecondBrainAdapter, containsSecret } from '../second_brain.mjs';
import { ConversationEngine } from '../conversation.mjs';

test('SecondBrainAdapter blocks secrets and integrates remember/search/correct/forget', async () => {
  assert.equal(containsSecret('sk-1234567890abcdef1234'), true);
  assert.equal(containsSecret('I prefer dark mode and Rust'), false);

  const calls = [];
  const store = new Map();
  let seq = 0;
  const mockHttp = async (method, urlPath, body) => {
    calls.push({ method, urlPath, body });
    if (method === 'POST' && urlPath === '/api/v1/memory') {
      const id = `mem-${++seq}`;
      const rec = { id, ...body };
      store.set(id, rec);
      return rec;
    }
    if (method === 'GET' && urlPath.startsWith('/api/v1/memory?')) {
      return { memories: Array.from(store.values()) };
    }
    if (method === 'POST' && urlPath.includes('/review')) {
      const id = urlPath.split('/')[4];
      const rec = store.get(id);
      rec.content = body.corrected_content;
      return rec;
    }
    if (method === 'DELETE' && urlPath.startsWith('/api/v1/memory/')) {
      const id = urlPath.split('/')[4];
      store.delete(id);
      return { ok: true, deleted: id };
    }
    if (method === 'GET' && urlPath === '/api/v1/projects') {
      return { projects: [{ id: 'aegis', name: 'AEGIS' }] };
    }
    return {};
  };

  const sb = new SecondBrainAdapter(mockHttp);
  await assert.rejects(() => sb.remember({ content: 'api_key=supersecret12345' }), /blocked_secret_in_memory/);

  const eng = new ConversationEngine(sb);
  const saved = await eng.process({ text: 'Remember this preference: concise TypeScript answers' });
  assert.equal(saved.action, 'memory_saved');

  const recalled = await eng.process({ text: 'What do you remember about me?' });
  assert.ok(recalled.reply.includes('concise TypeScript answers'));

  await sb.correct('mem-1', 'concise TypeScript and Rust answers');
  const afterCorrect = await eng.process({ text: 'What do you remember about me?' });
  assert.ok(afterCorrect.reply.includes('Rust answers'));

  const proj = await eng.process({ text: 'What projects do we have?' });
  assert.ok(proj.reply.includes('AEGIS'));

  const forgotten = await eng.process({ text: 'Forget mem-1' });
  assert.ok(forgotten.reply.includes('Deleted memory mem-1'));
  assert.equal(store.size, 0);
});
