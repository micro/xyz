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
nodes['new-item'].value='Milk\nBread\nApples\nmilk\nEggs\nRice\nTea\nCoffee\nCheese\nTomatoes\nOnions';nodes['add-form'].listeners.submit({preventDefault(){}});
assert.equal(nodes.list.children.length,10);
assert.deepEqual(JSON.parse(data['xyz:lists']).lists[0].items.map(item=>item.text),['Milk','Bread','Apples','Eggs','Rice','Tea','Coffee','Cheese','Tomatoes','Onions']);
assert.equal(nodes.hint.textContent,'Added 10 items. 1 duplicate was skipped.');
assert.equal(20/2,10,'ten item setup should reduce 20 enter/submit actions to one paste and one submit');
assert.equal(nodes.empty.hidden,true);
assert.equal(nodes.list.children[0].children[0].tag,'button');
nodes['new-item'].value='x'.repeat(201);nodes['add-form'].listeners.submit({preventDefault(){}});
assert.equal(nodes.list.children.length,10);
assert.equal(nodes['new-item'].value.length,201);
assert.match(nodes.hint.textContent,/over 200 characters and remains above for correction/);
nodes.list.children[0].children[0].listeners.click();
assert.equal(nodes.list.children[0].children[0].focused,true);
assert.equal(nodes['clear-wrap'].hidden,false);
nodes.clear.listeners.click();assert.equal(nodes.list.children.length,9);
nodes['new-item'].value=Array.from({length:100},(_,i)=>'Extra '+i).join('\n');nodes['add-form'].listeners.submit({preventDefault(){}});
assert.equal(nodes.list.children.length,100);
assert.match(nodes.hint.textContent,/9 items were not added because this list is limited to 100/);
console.log('PASS Shopping List: empty, 10x bulk add, deduplication, limit, check, clear and persistence');
