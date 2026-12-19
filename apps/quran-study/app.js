'use strict'
const $=id=>document.getElementById(id),STORE_KEY='xyz:quran-study:v1',MAX_ITEMS=100
const store=window.mu?.store
let saved=[],current=null,readOnly=false,writes=Promise.resolve(),mutations=Promise.resolve(),searchID=0,readID=0
const clean=value=>String(value??'').replace(/\r/g,'').trim()
function pathFromURL(value){
 try{const u=new URL(value,'https://aslam.org');if(u.origin!=='https://aslam.org'||!/^\/quran\/\d+\/\d+$/.test(u.pathname))return'';return u.pathname}catch{return''}
}
function validPassage(item){return item&&typeof item.path==='string'&&/^\/quran\/\d+\/\d+$/.test(item.path)&&typeof item.title==='string'&&item.title.length<=240&&typeof item.reference==='string'&&item.reference.length<=240&&typeof item.arabic==='string'&&item.arabic.length<=20000&&typeof item.translation==='string'&&item.translation.length<=50000&&typeof item.commentary==='string'&&item.commentary.length<=100000&&typeof item.note==='string'&&item.note.length<=4000&&Number.isFinite(item.savedAt)}
const readValue=()=>store?store.get(STORE_KEY):localStorage.getItem(STORE_KEY)
function writeValue(value){const attempt=writes.then(()=>store?store.set(STORE_KEY,value):localStorage.setItem(STORE_KEY,value));writes=attempt.catch(()=>{});return attempt}
async function load(){
 try{const raw=await readValue(),parsed=raw?JSON.parse(raw):[];if(!Array.isArray(parsed)||!parsed.every(validPassage))throw Error();saved=parsed.slice(0,MAX_ITEMS)}
 catch{saved=[];readOnly=true;$('app-status').textContent='Your study list could not be loaded. Changes are paused so existing notes are not overwritten.'}
}
async function persist(next,target=$('reader-status')){if(readOnly){target.textContent='Changes are paused because your study list could not be loaded. Reload to try again.';return false}try{target.textContent='Saving…';await writeValue(JSON.stringify(next));saved=next;renderSaved();return true}catch{target.textContent='Could not save this change. Your previous study list is unchanged.';return false}}
function mutate(makeNext,target,onSuccess){const operation=mutations.then(async()=>{const next=makeNext(saved);if(!next)return false;if(!await persist(next,target))return false;if(onSuccess)onSuccess(next);return true});mutations=operation.catch(()=>{});return operation}
function service(method,args){if(typeof window.mu?.service!=='function')throw Error('Open Quran Study on Mu to search the configured Islamic knowledge service.');return window.mu.service('islam',method,args)}
function passageFrom(response,path,title=''){
 const resource=response?.resource;if(response?.kind!=='quran'||!resource||typeof resource!=='object')throw Error('The source did not return a Quran passage.')
 const canonical=pathFromURL(response.url||path);if(!canonical||canonical!==path)throw Error('The source returned a different reference.')
 const chapter=Number(resource.Chapter),verse=Number(resource.Verse),chapterName=clean(resource.ChapterName),translation=clean(resource.Text),arabic=clean(resource.Arabic),commentary=clean(resource.Commentary)
 if(!Number.isInteger(chapter)||!Number.isInteger(verse)||!arabic||!translation)throw Error('The Quran passage is missing required source fields.')
 return{path,title:clean(title)||`${chapterName||'Quran'} ${chapter}:${verse}`,reference:`${chapterName||'Quran'} · ${chapter}:${verse}`,arabic,translation,commentary,note:'',savedAt:Date.now()}
}
function showPassage(item){
 readID++;const existing=saved.find(x=>x.path===item.path),display={...item,note:existing?.note??item.note};current=display;$('reader').hidden=false;$('reader-title').textContent=display.title;$('reference').textContent=display.reference;$('arabic').textContent=display.arabic;$('translation').textContent=display.translation;$('commentary').textContent=display.commentary;$('commentary-section').hidden=!display.commentary
 const link=$('source');link.href='https://aslam.org'+display.path;$('note').value=display.note||''
 $('save').hidden=!!existing;$('note-section').hidden=!existing;$('reader-status').textContent='';$('app-status').textContent='';$('reader-title').focus()
}
function renderSaved(){
 const q=clean($('saved-search').value).toLowerCase(),list=saved.filter(x=>!q||[x.title,x.reference,x.translation,x.commentary,x.note].some(v=>v.toLowerCase().includes(q)))
 $('saved').replaceChildren();$('saved-empty').hidden=!!list.length;$('saved-empty').textContent=saved.length?'No saved passage matches this search.':'No passages saved yet.'
 for(const item of list){const button=document.createElement('button'),meta=document.createElement('span');button.className='item';button.type='button';button.textContent=item.title;meta.textContent=item.note?'Private note saved':item.reference;button.append(meta);button.onclick=()=>showPassage(item);$('saved').append(button)}
}
function renderResults(results){
 $('results').replaceChildren()
 for(const result of results){const path=pathFromURL(result?.url),title=clean(result?.title),content=clean(result?.content);if(result?.kind!=='quran'||!path||!title||!content)continue;const box=document.createElement('div'),button=document.createElement('button'),summary=document.createElement('p');box.className='result';button.type='button';button.textContent=title;summary.textContent=content;button.onclick=()=>openSource(path,title);box.append(button,summary);$('results').append(box)}
 if(!$('results').children.length)$('search-status').textContent='No Quran passages matched that search.'
}
async function openSource(path,title){
 const id=++readID;$('app-status').textContent='Loading passage…'
 try{const response=await service('Read',{path});if(id!==readID)return;showPassage(passageFrom(response,path,title))}
 catch(error){if(id===readID)$('app-status').textContent=error?.message||'The passage could not be loaded.'}
}
$('search-form').onsubmit=async event=>{event.preventDefault();const query=clean($('query').value);if(!query)return;const id=++searchID;$('search-status').textContent='Searching published sources…';$('results').replaceChildren();try{const response=await service('Search',{query,collection:'quran',limit:20});if(id!==searchID)return;const results=Array.isArray(response?.results)?response.results:[];renderResults(results);if($('results').children.length)$('search-status').textContent=`${$('results').children.length} Quran passage${$('results').children.length===1?'':'s'} found.`}catch(error){if(id===searchID)$('search-status').textContent=error?.message||'Search is unavailable.'}}
$('saved-search').oninput=renderSaved
$('save').onclick=()=>{if(!current)return;const item={...current,note:'',savedAt:Date.now()},path=item.path;mutate(latest=>{const existing=latest.some(x=>x.path===path);if(!existing&&latest.length>=MAX_ITEMS){$('reader-status').textContent='Your study list is full. Remove a passage before saving another.';return null}return[item,...latest.filter(x=>x.path!==path)]},$('reader-status'),()=>{if(current?.path===path){current=item;$('save').hidden=true;$('note-section').hidden=false;$('note').value=item.note;$('reader-status').textContent=store?'Saved privately to Micro.':'Saved privately on this device.'}})}
$('save-note').onclick=()=>{if(!current)return;const note=clean($('note').value),path=current.path;mutate(latest=>latest.some(item=>item.path===path)?latest.map(item=>item.path===path?{...item,note}:item):null,$('reader-status'),next=>{if(current?.path===path){current={...current,note:next.find(item=>item.path===path).note};$('reader-status').textContent='Private note saved.'}})}
$('remove').onclick=()=>{if(!current||!confirm(`Remove “${current.title}” from your study list?`))return;const path=current.path;mutate(latest=>latest.some(item=>item.path===path)?latest.filter(item=>item.path!==path):null,$('reader-status'),()=>{if(current?.path===path){$('note-section').hidden=true;$('save').hidden=false;$('reader-status').textContent='Removed from your study list.'}})}
;(async()=>{await load();renderSaved();document.querySelector('main').inert=false})()
