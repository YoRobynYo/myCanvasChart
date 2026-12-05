import assert from 'node:assert/strict';
import test from 'node:test';
import { createIctBaseOverlay } from '../../src/ict-base/overlay.ts';

test('ICT Base is an independent disabled overlay with the expected name', () => {
  const overlay = createIctBaseOverlay();
  assert.equal(overlay.descriptor.id, 'ict-base-layer');
  assert.equal(overlay.descriptor.name, 'ICT Base');
  assert.equal(overlay.enabled, false);
});
