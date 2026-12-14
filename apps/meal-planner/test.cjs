const {load,assert}=require('../../shared/app-test.cjs');const a=load(__dirname);const meal=a.get('days').children[0].children[0];meal.value='Rice';meal.oninput();a.get('ingredients').value='Tomatoes\nRice\nrice';a.get('add').onclick();assert.equal(a.get('checklist').children.length,2);let b=load(__dirname,{store:a.store});assert.equal(b.get('days').children[0].children[0].value,'Rice');const check=b.get('checklist').children[0].children[0];check.checked=true;check.onchange();b.get('clear').onclick();assert.equal(load(__dirname,{store:a.store}).get('checklist').children.length,1);b.get('reset').onclick();assert.equal(load(__dirname,{store:a.store}).get('checklist').children.length,0);console.log('PASS: meal plan, ingredient deduplication, reload and clear');
const {tick}=require('../../shared/app-test.cjs');
(async()=>{
 const payload={meals:['Rice','Soup','','','','',''],ingredients:['Rice','Onions']};let prompt='',resolve;
 const c=load(__dirname,{mu:{agent:p=>{prompt=p;return new Promise(r=>resolve=r)}}});
 c.get('days').children[0].children[0].value='Existing';c.get('days').children[0].children[0].oninput();
 c.get('help-request').value='Two dinners under £20';const before=c.store.get('xyz:meals');
 const pending=c.get('help-form').onsubmit({preventDefault(){}});assert.equal(c.get('ask-micro').disabled,true);assert.equal(c.store.get('xyz:meals'),before);assert.match(prompt,/Existing/);
 resolve('```json\n'+JSON.stringify(payload)+'\n```');await pending;
 assert.equal(c.store.get('xyz:meals'),before);assert.equal(c.get('suggestion').hidden,false);
 c.get('use-plan').onclick();assert.equal(JSON.parse(c.store.get('xyz:meals')).meals[0],'Rice');assert.equal(c.get('suggestion').hidden,true);
 const d=load(__dirname,{mu:{agent:async()=>JSON.stringify({meals:['bad'],ingredients:[]})}});d.get('help-request').value='Dinner';await d.get('help-form').onsubmit({preventDefault(){}});assert.equal(d.get('suggestion').hidden,true);assert.match(d.get('help-status').textContent,/usable plan/);assert.equal(d.store.size,0);
 d.context.window.mu.agent=async()=>{throw Error('Permission denied')};await d.get('help-form').onsubmit({preventDefault(){}});assert.match(d.get('help-status').textContent,/Permission denied/);assert.equal(d.get('ask-micro').disabled,false);
 const e=load(__dirname);e.get('help-request').value='Dinner';await e.get('help-form').onsubmit({preventDefault(){}});assert.match(e.get('help-status').textContent,/Open this app on Mu/);
 console.log('PASS: Micro drafts require explicit apply; malformed results and permission failures preserve the plan');
})().catch(e=>{console.error(e);process.exitCode=1});
