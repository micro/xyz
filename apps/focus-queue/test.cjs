const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const api=vm.runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8')+';({tick,planItems,normaliseState})');
const s={end:9000,sessions:0,mode:0};
assert(!api.tick(s,7001));
assert.equal(s.left,2);
assert(api.tick(s,10000));
assert(!api.tick(s,12000));
assert.equal(s.sessions,1);
s.mode=1;s.end=15000;
assert(api.tick(s,15000));
assert.equal(s.sessions,1);

const now=new Date(2026,11,20,8);
const todayAt=hour=>new Date(2026,11,20,hour).toISOString();
const tomorrow=new Date(2026,11,21,9).toISOString();
const items=api.planItems({
 items:[
  {id:'late',title:'Afternoon review',when:todayAt(15)},
  {id:'early',title:'School run',when:todayAt(9)},
  {id:'tomorrow',title:'Tomorrow',when:tomorrow}
 ],
 external:[
  {url:'calendar://external-1',title:'Shared lunch',start:todayAt(12),source:'Family'},
  {url:'calendar://external-1',title:'Shared lunch later',start:todayAt(13),source:'Family'},
  {url:'calendar://external-2',title:'Later',start:tomorrow,source:'Family'}
 ]
},{items:[
 {id:'open',title:'Send report',status:'todo',due:todayAt(17)},
 {id:'blocked',title:'Book appointment',status:'blocked'},
 {id:'done',title:'Already done',status:'done'},
 {id:'failed',title:'Failed task',status:'failed'},
 {id:'archived',title:'Archived task',status:'todo',archived:true}
]},now);
assert.deepEqual(Array.from(items,item=>item.name),['School run','Shared lunch','Shared lunch later','Afternoon review','Send report','Book appointment']);
assert.notEqual(items[1].id,items[2].id);
assert.match(items[1].id,/external\|Family\|calendar:\/\/external-1\|/);
assert.equal(items[4].meta,'Due today');
assert.equal(items[5].meta,'blocked');

const old={minutes:[30,6,20],mode:1,end:0,left:360,sessions:4,tasks:[{name:'Existing manual task',done:false}]};
assert.deepEqual(JSON.parse(JSON.stringify(api.normaliseState(old))),old);
const adopted=api.normaliseState({tasks:[{name:'Calendar item',done:false,source:{kind:'event',id:'event-1'}}]});
assert.deepEqual(JSON.parse(JSON.stringify(adopted.tasks[0].source)),{kind:'event',id:'event-1'});
