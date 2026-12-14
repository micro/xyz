const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('</script>')[0];
function setup(){const elements={},timers=new Map(),writes=[];let next=0;function element(){return{value:'',style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(k,f){this[k]=f},appendChild(){},focus(){}}}const context={document:{getElementById:id=>elements[id]||(elements[id]=element()),createElement:element},window:{innerWidth:390},confirm:()=>true,setTimeout:f=>{timers.set(++next,f);return next},clearTimeout:id=>timers.delete(id),mu:{store:{get:()=>new Promise(()=>{}),set:async(k,v)=>writes.push(JSON.parse(v))}}};context.window.mu=context.mu;vm.createContext(context);vm.runInContext(source,context);context.window.mu=context.mu;context.notesReady=true;context.notes=[{id:'a',title:'First',content:'old',updated:1},{id:'b',title:'Second',content:'unchanged',updated:2}];context.selectNote('a');return{c:context,e:elements,timers,writes}}
test('switching notes before debounce preserves both title and content',async()=>{const s=setup();s.e.titleInput.value='Edited title';s.e.titleInput.input();s.e.contentInput.value='Edited content';s.e.contentInput.input();s.c.selectNote('b');await s.c.saveQueue;assert.equal(s.c.autoSaveTimer,null);assert.equal(s.writes.at(-1).find(n=>n.id==='a').content,'Edited content');assert.equal(s.writes[0].find(n=>n.id==='a').title,'Edited title');s.c.selectNote('a');assert.equal(s.e.contentInput.value,'Edited content');assert.equal(s.c.notes.find(n=>n.id==='b').content,'unchanged')});
test('creating a note flushes pending edits without copying them to the new note',async()=>{const s=setup();s.e.contentInput.value='Keep me';s.e.contentInput.input();s.c.createNewNote();await s.c.saveQueue;assert.equal(s.writes[0].find(n=>n.id==='a').content,'Keep me');assert.equal(s.e.contentInput.value,'');assert.equal(s.c.notes.find(n=>n.id===s.c.currentNoteId).content,'')});
test('overlapping saves are written in order',async()=>{const s=setup();let finish;const pending=[];s.c.mu.store.set=(k,v)=>{pending.push(JSON.parse(v));return new Promise(r=>finish=r)};s.e.contentInput.value='first';s.c.saveCurrentNote();await Promise.resolve();s.e.contentInput.value='second';s.c.saveCurrentNote();assert.equal(pending.length,1);finish();await new Promise(setImmediate);assert.equal(pending.length,2);assert.equal(pending[1].find(n=>n.id==='a').content,'second');finish();await s.c.saveQueue});
test('review current note only, append once and ignore stale responses',async()=>{
 const {c,e}=setup();
 c.mu.ai=async text=>{assert.equal(text,'old');return 'Draft'};
 await e.summarise.onclick();
 assert.equal(e.contentInput.value,'old');
 assert.equal(e.noteResult.textContent,'Draft');
 const add=e.appendResult.onclick;add();add();
 assert.equal(e.contentInput.value,'old\n\nSummary\nDraft');
 c.mu.ai=async()=> 'Stale actions';
 const pending=e.actions.onclick();
 c.selectNote('b');await pending;
 assert.equal(e.noteResult.textContent,'');
 assert.equal(e.appendResult.hidden,true);
 assert.equal(e.contentInput.value,'unchanged');
});
test('permission failure preserves text',async()=>{
 const {c,e}=setup(); c.mu.ai=async()=>{throw Error()};
 await e.actions.onclick();
 assert.equal(e.contentInput.value,'old');
 assert.equal(e.appendResult.hidden,true);
});
