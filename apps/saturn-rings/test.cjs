const assert = require('node:assert/strict');
const lab = require('../../shared/labs/test.cjs')(__dirname);
assert.equal(lab.metric(0),'0%');
assert.equal(lab.metric(-30),'50%');
assert.equal(lab.metric(30),'50%');
assert.ok(lab.speed(0,5)>lab.speed(0,1));
