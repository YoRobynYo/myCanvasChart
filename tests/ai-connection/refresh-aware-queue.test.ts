import assert from 'node:assert/strict';
import test from 'node:test';
import { RefreshAwareQueue } from '../../src/ai-setup-rebuild/refresh-aware-queue.ts';

const tick = () => new Promise<void>((resolve) => setImmediate(resolve));

test('lookups submitted during chart refresh wait, then run in submission order', async () => {
  const seen: { question: string; reply: string }[] = [];
  const queue = new RefreshAwareQueue(async (item: { question: string; reply: string }) => {
    seen.push(item);
  });
  queue.setPaused(true);

  queue.submit({ question: 'first question', reply: 'first reply' });
  queue.submit({ question: 'second question', reply: 'second reply' });
  await tick();
  assert.deepEqual(seen, []);

  queue.setPaused(false);
  await tick();
  assert.deepEqual(seen, [
    { question: 'first question', reply: 'first reply' },
    { question: 'second question', reply: 'second reply' },
  ]);
});

test('lookup requests execute serially when an earlier request is still running', async () => {
  const started: string[] = [];
  let releaseFirst!: () => void;
  const firstRequest = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });
  const queue = new RefreshAwareQueue(async (question: string) => {
    started.push(question);
    if (question === 'first') await firstRequest;
  });

  queue.submit('first');
  queue.submit('second');
  await tick();
  assert.deepEqual(started, ['first']);

  releaseFirst();
  await tick();
  assert.deepEqual(started, ['first', 'second']);
});
