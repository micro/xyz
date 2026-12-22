const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const nodes={};
class Element{
 constructor(){this.children=[];this.listeners={};this.value='';this.hidden=false;this.textContent='';}
 addEventListener(name,fn){this.listeners[name]=fn} setAttribute(){} focus(){this.focused=true}
 replaceChildren(){this.children=[]} append(...v){this.children.push(...v)} appendChild(child){this.children.push(child)}
 set innerHTML(value){this.children=[]}
}
for(const match of html.matchAll(/\bid="([^"]+)"/g))nodes[match[1]]=new Element();
const data={};
const context={window:{},document:{getElementById:id=>nodes[id]||null,createElement:tag=>Object.assign(new Element(),{tag})},localStorage:{getItem:k=>data[k]||null,setItem:(k,v)=>{data[k]=v}}};
vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
assert.equal(nodes['clear-wrap'].hidden,true);
assert.equal(nodes.empty.hidden,false);
nodes['new-item'].value='Milk';nodes['add-form'].listeners.submit({preventDefault(){}});
assert.equal(nodes.list.children.length,1);
assert.equal(JSON.parse(data['xyz:lists']).lists[0].items[0].text,'Milk');
assert.equal(nodes.empty.hidden,true);
assert.equal(nodes.list.children[0].children[0].tag,'button');
nodes.list.children[0].children[0].listeners.click();
assert.equal(nodes.list.children[0].children[0].focused,true);
assert.equal(nodes['clear-wrap'].hidden,false);
nodes.clear.listeners.click();assert.equal(nodes.list.children.length,0);
assert.equal(nodes.empty.hidden,false);
console.log('PASS Shopping List: empty, add, check, clear and persistence');
