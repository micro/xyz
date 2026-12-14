const assert = require('node:assert/strict');
const lab = require('../../shared/labs/test.cjs')(__dirname);
assert.equal(lab.metric(10,2),'2.01 s');
assert.equal(lab.metric(10,0),'4.94 s');
assert.ok(lab.speed(10,0)<lab.speed(10,1));
assert.equal(lab.speed(16,2)*2,lab.speed(4,2));
