const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const page = fs.readFileSync(__dirname+'/index.html','utf8');
const source = page.split('<script>')[1].split('</script>')[0];
const data = new Map();
function load() {
  const element = () => ({
    selectedIndex:0, children:[], style:{setProperty(){}}, attributes:{},
    setAttribute(key,value){this.attributes[key]=value},
    setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0,width:360,height:240}},
    append(child){this.children.push(child)}, replaceChildren(){this.children=[]},
    getContext(){return new Proxy({},{get:()=>()=>{}})}
  });
  const nodes = {};
  const context = vm.createContext({
    window:{}, document:{getElementById:id=>nodes[id]??=element(),querySelector:element,createElement:element},
    localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},
    cancelAnimationFrame(){}, matchMedia:()=>({matches:true})
  });
  vm.runInContext(source,context);
  return code=>vm.runInContext(code,context);
}
let run=load();
run('snapshot();play(40,40);play(400,40);save()');
const first=run('state.drawing');
assert.equal(first[1850],'1');
run('player.selectedIndex=1;player.onchange()');
assert.equal(run('state.drawing.includes("1")'),false);
run('play(28,28);save();player.selectedIndex=0;player.onchange()');
assert.equal(run('state.drawing'),first);
run('tools.children.at(-1).onclick();tools.children.at(-2).onclick()');
assert.equal(run('state.drawing'),first);
run('state.mode=1;start();for(let i=0;i<96;i++){ink=+picture[i];play(i%12*60+30,Math.floor(i/12)*60+30)}');
assert.equal(run('state.paint===picture'),true);
run('state.mode=2;start();play(250,250)');
assert.equal(run('sparks.length'),36);
run('state.mode=3;start();play(90,70);save()');
run=load();
assert.equal(run('state.score'),1);
assert.equal(run('state.mode'),3);
assert.equal(run('state.drawing'),first);
assert.equal(run('state.paint===picture'),true);
console.log('PASS: drawing, undo, colours, fireworks, balloons and player saves');

// Tap the actual controls and measure the stroke on a phone-sized canvas.
data.clear();
const draw=load();
draw("el('modes').children[0].onclick()");
draw("const sizes=tools.children.find(t=>t.className==='sizes').children");
for(const [index,width] of [3,7,15,3].entries()){
  const choice=index%3;
  draw('sizes['+choice+'].onclick()');
  assert.equal(draw("sizes.filter(b=>b.attributes['aria-pressed']==='true').length"),1);
  assert.equal(draw("sizes["+choice+"].attributes['aria-pressed']"),'true');
  draw("canvas.onpointerdown({pointerId:1,clientX:40,clientY:120});canvas.onpointermove({pointerId:1,clientX:320,clientY:120});canvas.onpointerup({pointerId:1})");
  assert.equal(draw("state.drawing.split('').filter((pixel,i)=>i%180===90 && pixel!=='0').length"),width);
  draw("tools.children.at(-2).onclick()");
}
console.log('PASS: Thin, Medium, Thick and back to Thin draw 3, 7, 15 and 3 pixels across');
