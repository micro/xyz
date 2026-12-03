const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
function load(slug){const nodes={},events={},players=[];class E{constructor(){this.value='';this.children=[];this.textContent=''}append(e){this.children.push(e)}replaceChildren(){this.children=[]}setAttribute(){}after(){}}
 const get=id=>nodes[id]??=new E();get('topic').value=slug==='arabic-basics'?'Greetings and conversation':'All topics';get('subtopic').value='All subjects';
 class Audio{constructor(src){this.src=src;this.readyState=1;players.push(this)}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
 const ctx={Audio,Blob,Response,DecompressionStream,Uint8Array,atob,console,document:{getElementById:get,createElement:()=>new E(),querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f},window:{addEventListener:(n,f)=>events[n]=f}};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],ctx);return{get,events,players,run:s=>vm.runInContext(s,ctx)};
}
(async()=>{const f=load('fact-cards');for(let i=0;i<100&&f.run('cards.length')===0;i++)await new Promise(r=>setTimeout(r,10));assert.equal(f.run('cards.length'),4000);
for(const cat of ['Animals','Earth','Space','World history']){f.get('topic').value=cat;f.get('topic').onchange();assert.equal(f.run('deck.length'),1000);assert.equal(f.run('new Set(deck).size'),1000)}
f.get('topic').value='All topics';f.get('topic').onchange();f.get('subtopic').value='Starter facts';f.get('subtopic').onchange();assert.equal(f.run('deck.length'),16);
f.get('reveal').onclick();assert.equal(f.get('answer').hidden,false);f.get('again').onclick();f.get('review').onclick();assert.equal(f.run('deck.length'),1);f.get('known').onclick();assert.equal(f.run('deck.length'),0);assert(f.get('hear').disabled);f.get('next').onclick();f.get('review').onclick();f.get('subtopic').value='All subjects';f.get('search').value='zzzzzz';f.get('search').oninput();assert.equal(f.run('deck.length'),0);f.get('search').value='';f.get('search').oninput();assert.equal(f.run('deck.length'),4000);

console.log('PASS: '+"fact-cards");
})().catch(e=>{console.error(e);process.exitCode=1});
