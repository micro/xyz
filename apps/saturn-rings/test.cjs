const assert = require('node:assert/strict');
const lab = require('../../shared/labs/test.cjs')(__dirname);
assert.equal(lab.metric(0),'0%');
assert.equal(lab.metric(-30),'50%');
assert.equal(lab.metric(30),'50%');
assert.ok(lab.speed(0,5)>lab.speed(0,1));
for (const yaw of [0, Math.PI/2, Math.PI]) {
  const scene = require('../../shared/labs/test.cjs')(__dirname, {
    yaw, phase:0, a:24, sin:Math.sin, cos:Math.cos, sqrt:Math.sqrt
  });
  let side = -1;
  scene.draw(points => {
    for (const [x,,z] of points) {
      assert.ok(side*(x*Math.sin(yaw)+z*Math.cos(yaw)) >= -1e-10);
    }
  }, (_,radius) => { if (radius === 1) side = 1; });
  assert.equal(side,1);
}
