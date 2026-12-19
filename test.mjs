import test from 'node:test';
import assert from 'node:assert/strict';
import { frameTide } from './frame-tide.mjs';

function fixture() {
  let now = 0, ratio = 2;
  const changes = [];
  const controller = frameTide({
    getPixelRatio: () => ratio,
    setPixelRatio(value) { changes.push(ratio = value); }
  }, { min: 1 });
  controller.tick(now);
  function run(n, dt) {
    for (let i = 0; i < n; i++) controller.tick(now += dt);
    return ratio;
  }
  return { run, changes, controller };
}

test('ignores isolated stalls and background gaps', () => {
  const {run, changes} = fixture();
  run(20, 16); run(1, 180); run(50, 16); run(1, 2000);
  assert.deepEqual(changes, []);
});
test('limits resize frequency and recovers gradually', () => {
  const {run, changes} = fixture();
  assert.equal(run(30, 32), 1.6);
  assert.equal(changes.length, 1);
  assert.equal(run(300, 32), 1);
  assert.equal(run(100, 16), 1);
  assert.equal(run(2200, 16), 2);
  assert.ok(changes.every(x => x >= 1 && x <= 2));
});
test('restore clears timing and returns to maximum', () => {
  const {controller, run} = fixture();
  run(40, 40);
  controller.restore();
  assert.equal(run(10, 40), 2);
});
test('rejects invalid settings', () => {
  assert.throws(() => frameTide({}, {min: 2, max: 1}), RangeError);
});
