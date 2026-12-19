const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const here = __dirname;
const canonical = path.join(here, '..', 'learning-companion');
assert.equal(
  fs.readFileSync(path.join(here, 'index.html'), 'utf8'),
  fs.readFileSync(path.join(canonical, 'index.html'), 'utf8'),
  'the historical URL must use the maintained Learning Companion code'
);
const metadata = JSON.parse(fs.readFileSync(path.join(here, 'app.json'), 'utf8'));
assert.equal(metadata.superseded_by, 'learning-companion');
console.log('PASS: assistant preserves its URL on the canonical Learning Companion');
