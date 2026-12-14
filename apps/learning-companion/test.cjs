const {load,assert}=require('../../shared/app-test.cjs');const a=load(__dirname);const bonds=a.modes.find(b=>b.dataset.mode==='bonds');bonds.onclick();for(const [age,total] of [['3',5],['6',10],['9',20]]){a.get('age').value=age;a.get('age').onchange();assert.match(a.get('task').textContent,new RegExp('make '+total));const counters=a.get('options').children[0];assert.equal(counters.children.length,total);const known=counters.children.filter(c=>c.className.includes('filled')).length;const correct=a.get('options').children.find(b=>b.textContent===total-known);correct.onclick();assert.match(a.get('result').textContent,/made the whole/)}console.log('PASS: number bonds use 5, 10 and 20 with matching counters and answers');

require('node:test')('coaching uses reviewed learning requests and ignores stale hints',async()=>{
 let prompt;
 const lab=load(__dirname,{mu:{learn:async(q,age)=>{prompt=q;assert.equal(age,6);return {answer:'Use counters.'}}}});
 const get=lab.get;
 await get('hint').onclick();
 assert.ok(prompt.includes(get('task').textContent));
 assert.equal(get('coaching').textContent,'Use counters.');
 const pending=get('practice').onclick();
 get('next').onclick();
 await pending;
 assert.equal(get('coaching').textContent,'');
});
