const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const nodes={reply:{removeAttribute(k){delete this[k]}}},calls=[];
const document={getElementById:id=>nodes[id]??={},querySelectorAll:()=>[]};
function service(name,method,args){
 assert.equal(name,'mail');
 if(method==='Unread')return inbox.unread(args.id);
 assert.equal(method,'MarkRead');
 assert.deepEqual(JSON.parse(JSON.stringify(args)),{ids:['b']});
 return inbox.markRead(args.ids[0]);
}
const inbox={
 unread:async (id="")=>{calls.push(id);if(calls.length===4)return {count:0};return {count:2,next:'b',message:{id:id||'a',subject:'<script>',body:'Private'}}},
 markRead:async id=>{calls.push('read '+id);return {count:0}}
};
vm.runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8'),{document,window:{mu:{service}}});
(async()=>{
 assert.deepEqual(calls,[]);
 await nodes.open.onclick();
 assert.equal(nodes.subject.textContent,'<script>');
 await nodes.skip.onclick();
 assert.equal(nodes.reply.href,'/mail?id=b');
 await nodes.mark.onclick();
 assert.deepEqual(calls,['','b','read b','']);
 assert.equal(nodes.body.textContent,'');
 assert(nodes.mark.hidden);
})().catch(e=>{console.error(e);process.exitCode=1});
