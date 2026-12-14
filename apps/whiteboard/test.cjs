const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {distance,bounds}=vm.runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8')+';({distance,bounds})');
assert.equal(distance([5,3],[0,0],[10,0]),3);
assert.equal(distance([-5,0],[0,0],[10,0]),5);
assert.equal(distance([3,4],[0,0],[0,0]),5);
assert.equal(bounds([{kind:'Note',points:[[-40,20]],height:160}]).w,256);
