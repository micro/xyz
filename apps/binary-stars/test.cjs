const assert = require('node:assert/strict');
const lab = require('../../shared/labs/test.cjs')(__dirname);
assert.equal(lab.metric(3,10),'183 days');
assert.ok(lab.speed(1,20)<lab.speed(1,10));
assert.ok(lab.speed(2,10)>lab.speed(1,10));
