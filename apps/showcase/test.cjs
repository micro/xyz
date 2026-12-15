const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {ranked,appSlug}=vm.runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8')+';({ranked,appSlug})',{URL});
const origin='https://micro.mu';
for(const name of ['my-app','/apps/my-app',origin+'/apps/my-app?from=share'])assert.equal(appSlug(name,origin),'my-app');
for(const name of ['../admin','http://other.example/apps/abc','javascript:alert(1)','https://name@other.example/','/apps/abc/edit'])assert.throws(()=>appSlug(name,origin));
const entries=[{slug:'first',submitted:1,votes:5},{slug:'next',submitted:2,votes:0}];
assert.equal(ranked(entries,false)[0].slug,'first');
assert.equal(ranked(entries,true)[0].slug,'next');
entries[1].votes=5;
assert.equal(ranked(entries,false)[0].slug,'next');

const lighthouse='https://leonardaustin.com/labs/lighthouse/';
assert.equal(appSlug(lighthouse,origin),lighthouse);
