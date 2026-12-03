// Behaviour checks with a small DOM; browser verification remains separate.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
function load(dir){const nodes={};class E{constructor(){this.value='';this.checked=true;this.hidden=false;this.textContent='';this.children=[];this.style={};}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(){}after(){}}
 const get=id=>nodes[id]??=new E();get('activity').value='1';
 const ctx={document:{getElementById:get,createElement:()=>new E(),addEventListener(){},querySelectorAll:()=>[]},window:{addEventListener(){}},Intl,Date,console};vm.createContext(ctx);const html=fs.readFileSync(dir+'/index.html','utf8');vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx);return {get,ctx,run:s=>vm.runInContext(s,ctx)};}
module.exports={load,assert};
