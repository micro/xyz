const {load,assert,tick}=require('../../shared/app-test.cjs');(async()=>{const a=load(__dirname);await tick();a.get('name').value='Listening';a.get('create').onsubmit({preventDefault(){}});await tick();assert.equal(a.run('playlists.length'),1);a.run("results([{id:'abcdefghijk',title:'A video'}])");a.get('results').children[0].children[2].children[2].onclick();await tick();const b=load(__dirname,{store:a.store});await tick();assert.equal(b.run('current().videos[0].title'),'A video');await b.run('play(current().videos[0],true)');assert.match(b.get('status').textContent,/Mu/);b.get('delete').onclick();await tick();assert.equal(b.run('playlists.length'),0);console.log('PASS: playlist creation, add, persistence, unavailable playback and deletion')})().catch(e=>{console.error(e);process.exitCode=1});

function loadWithEntities(store, mu){
 const app=load(__dirname,{store,mu});
 const createElement=app.context.document.createElement;
 const entities=new Map([['&amp;','&'],['&lt;','<'],['&quot;','"'],['&#39;',"'"]]);
 // Model the textarea's single-token decoding in the lightweight DOM.
 app.context.document.createElement=tag=>tag==='textarea'
  ?{value:'',set innerHTML(entity){this.value=entities.get(entity)??entity}}
  :createElement(tag);
 return app;
}

async function testEntityBoundaries(){
 const store=new Map([['playlists',JSON.stringify([{id:'legacy',name:'Listening',videos:[
  {id:'0123456789a',title:'&quot;Legacy&quot; &amp;lt;',channel:'Alex&#39;s'}
 ]}])]]);
 let played;
 const mu={
  store:{get:async key=>store.get(key),set:async(key,value)=>store.set(key,value)},
  service:async()=>({items:[{id:'abcdefghijk',title:'How &amp;lt; works',channel:'Alex&#39;s &amp;amp; Co'}]}),
  media:{
   recent:async()=>({videos:[{id:'lmnopqrstuv',title:'&quot;Recent&quot; &amp;lt;'}]}),
   play:async(id,options)=>{played={id,options:JSON.parse(JSON.stringify(options))}}
  }
 };
 const app=loadWithEntities(store,mu);
 await tick();
 assert.equal(app.run('current().videos[0].title'),'"Legacy" &lt;');
 app.get('query').value='How';
 await app.get('search').onsubmit({preventDefault(){},target:app.get('search')});
 const result=()=>app.get('results').children[0];
 assert.equal(result().children[1].children[0].textContent,'How &lt; works');
 result().children[2].children[2].onclick();
 await tick();
 await app.get('recent').onclick();
 assert.equal(result().children[1].children[0].textContent,'"Recent" &lt;');
 result().children[2].children[2].onclick();
 await tick();

 const reloaded=loadWithEntities(store,mu);
 await tick();
 const titles=['"Legacy" &lt;','How &lt; works','"Recent" &lt;'];
 const saved=reloaded.get('saved').children;
 assert.deepEqual(saved.map(row=>row.children[1].children[0].textContent),titles);
 assert.equal(saved[0].children[1].children[1].textContent,"Alex's");
 assert.equal(saved[1].children[1].children[1].textContent,"Alex's &amp; Co");
 await saved[1].children[2].children[1].onclick();
 assert.deepEqual(played,{
  id:'abcdefghijk',
  options:{audio:true,title:titles[1],queue:['0123456789a','abcdefghijk','lmnopqrstuv'].map((id,i)=>({id,title:titles[i]}))}
 });
 console.log('PASS: legacy, search and recent titles decode once and survive add, reload and playback');
}
testEntityBoundaries().catch(e=>{console.error(e);process.exitCode=1});
