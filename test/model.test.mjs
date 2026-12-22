import test from 'node:test';
import assert from 'node:assert/strict';
import { hormoneLevel, simulate } from '../site/js/model.js';

test('constant level is flat at 0.8', () => {
  for (let h = 0; h < 48; h++) assert.equal(hormoneLevel('constant', h), 0.8);
});
test('pulse spikes then fades within ~3h', () => {
  assert.ok(hormoneLevel('pulse', 1) > 0.7);
  assert.ok(hormoneLevel('pulse', 4) < 0.15);
  assert.ok(hormoneLevel('pulse', 12) < 0.05);
  assert.ok(hormoneLevel('pulse', 25) > 0.7);
});
test('simulate returns hourly samples for 7 days', () => {
  assert.equal(simulate('pulse', 7).length, 169);
});
test('pulse builds bone, constant loses bone', () => {
  assert.ok(simulate('pulse', 7).at(-1).bone > 1.05);
  assert.ok(simulate('constant', 7).at(-1).bone < 0.95);
});
