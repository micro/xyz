const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const page = fs.readFileSync(__dirname+'/index.html','utf8');
const source = page.split('<script>')[1].split('</script>')[0];
const data = new Map();
function load() {
  const element = () => ({
    selectedIndex:0, children:[], style:{}, setAttribute(){},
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
