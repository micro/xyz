'use strict'
const $=id=>document.getElementById(id),STORE_KEY='xyz:read-later:v1',PREF_KEY='xyz:read-later:prefs',MAX_ITEMS=100
const store=window.mu?.store
let items=[],active='',summaryReady=false,storageBlocked=false,writes=Promise.resolve(),mutations=Promise.resolve()
const clean=s=>String(s||'').replace(/\r/g,'').trim()
function safeURL(value){if(!value)return true;try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password}catch{return false}}
function normalizeSavedURL(item){if(!item||typeof item.url!=='string'||!item.url)return item;try{const url=new URL(item.url);if(url.protocol==='https:'&&(url.username||url.password)){url.username='';url.password='';return {...item,url:url.href}}}catch{}return item}
function validItem(x){return x&&typeof x.id==='string'&&typeof x.title==='string'&&x.title.length<=240&&typeof x.text==='string'&&x.text.length<=120000&&typeof x.url==='string'&&safeURL(x.url)&&typeof x.note==='string'&&x.note.length<=4000&&typeof x.created==='number'}
const readValue=key=>store?store.get(key):localStorage.getItem(key)
function writeValue(key,value){const attempt=writes.then(()=>store?store.set(key,value):localStorage.setItem(key,value));writes=attempt.catch(()=>{});return attempt}
async function load(){
 try{const raw=JSON.parse(await readValue(STORE_KEY)||'[]');if(!Array.isArray(raw))throw Error();const parsed=raw.map(normalizeSavedURL);if(!parsed.every(validItem))throw Error();items=parsed.slice(0,MAX_ITEMS)}
 catch{items=[];storageBlocked=true;$('add-status').textContent='Saved reading could not be loaded. New changes are paused so existing data is not overwritten. Reload to try again.';$('save-form').querySelector('button[type=submit]').disabled=true}
 try{const p=JSON.parse(await readValue(PREF_KEY)||'{}');if(['17','19','22'].includes(p.size))$('font-size').value=p.size;if(['1.5','1.7','2'].includes(p.line))$('line-height').value=p.line}catch{}
 applyReadingPrefs()
}
async function persist(next,status){
 const target=status||$('add-status');if(storageBlocked){target.textContent='Changes are paused because saved reading could not be loaded. Reload to try again.';return false}
 try{target.textContent='Saving…';await writeValue(STORE_KEY,JSON.stringify(next));return true}
 catch{target.textContent='Could not save this change. Your previous reading list is unchanged.';return false}
}
function mutate(makeNext,status,onSuccess){
 const operation=mutations.then(async()=>{const next=makeNext(items);if(!next)return false;if(!await persist(next,status))return false;items=next;if(onSuccess)onSuccess(next);return true})
 mutations=operation.catch(()=>{});return operation
}
function id(){return(Date.now().toString(36)+Math.random().toString(36).slice(2,8)).slice(0,24)}
function host(url){try{return new URL(url).hostname.replace(/^www\./,'')}catch{return'Pasted text'}}
function selected(){return items.find(x=>x.id===active)}
function renderList(){
 const q=clean($('search').value).toLowerCase(),list=items.filter(x=>!q||[x.title,x.url,x.note,x.text].some(v=>v.toLowerCase().includes(q)))
 $('items').replaceChildren();$('empty').hidden=!!list.length;$('empty').textContent=items.length?'No saved reading matches this search.':'Nothing saved yet. Add a source above.'
 for(const item of list){const b=document.createElement('button');b.className='item';b.type='button';const strong=document.createElement('strong'),meta=document.createElement('span');strong.textContent=item.title;meta.textContent=host(item.url)+' · '+new Date(item.created).toLocaleDateString();b.append(strong,meta);b.onclick=()=>open(item.id);$('items').append(b)}
}
function open(itemId){
 const item=items.find(x=>x.id===itemId);if(!item)return
 active=item.id;$('reader').hidden=false;$('read-title').textContent=item.title;$('read-text').textContent=item.text;$('note').value=item.note;$('summary').textContent=item.summary||'';$('reader-status').textContent=''
 const link=$('read-source');link.hidden=!item.url;link.textContent=item.url;link.href=item.url||'#';$('preview-label').hidden=item.kind!=='headline';$('fetch-full').hidden=item.kind!=='headline';$('read-title').focus()
}
function applyReadingPrefs(){const size=$('font-size').value,line=$('line-height').value;$('reader').style.setProperty('--read-size',size+'px');$('reader').style.setProperty('--read-line',line);if(!storageBlocked)writeValue(PREF_KEY,JSON.stringify({size,line})).catch(()=>{})}
function articleText(html){
 const doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('script,style,nav,footer,header,aside,form,noscript,svg').forEach(x=>x.remove())
 const root=doc.querySelector('article,main,[role=main]')||doc.body,title=clean(doc.querySelector('h1')?.textContent||doc.title),blocks=[...(root?.querySelectorAll('p,h2,h3,h4,li,blockquote,pre')||[])].map(x=>clean(x.textContent)).filter(Boolean)
 const text=blocks.length?blocks.join('\n\n'):clean(root?.textContent||'')
 return{title:title.slice(0,240),text:text.replace(/\n[ \t]+/g,'\n').replace(/\n{3,}/g,'\n\n').slice(0,120000)}
}
$('save-form').onsubmit=async e=>{e.preventDefault();const title=clean($('title').value).slice(0,240),text=clean($('text').value).slice(0,120000),url=clean($('url').value);if(!title||!text)return;if(url&&!safeURL(url)){$('add-status').textContent='Use an https:// source link without credentials, or leave it empty.';return}const item={id:id(),title,url,text,note:'',summary:'',created:Date.now()},submitted={title:$('title').value,text:$('text').value,url:$('url').value},activeAtSubmit=active;await mutate(current=>[item,...current].slice(0,MAX_ITEMS),$('add-status'),()=>{renderList();if($('title').value===submitted.title&&$('text').value===submitted.text&&$('url').value===submitted.url)e.target.reset();$('add-status').textContent=store?'Saved privately to Micro.':'Saved privately on this device.';if(active===activeAtSubmit)open(item.id)})}
$('search').oninput=renderList
$('save-note').onclick=async()=>{const item=selected();if(!item)return;const note=clean($('note').value),itemId=item.id;await mutate(current=>current.some(x=>x.id===itemId)?current.map(x=>x.id===itemId?{...x,note}:x):null,$('reader-status'),()=>{renderList();$('reader-status').textContent='Note saved.'})}
$('remove').onclick=async()=>{const item=selected();if(!item||!confirm('Remove “'+item.title+'” from your reading list?'))return;const itemId=item.id;await mutate(current=>current.some(x=>x.id===itemId)?current.filter(x=>x.id!==itemId):null,$('reader-status'),()=>{active='';$('reader').hidden=true;renderList()})}
$('font-size').onchange=$('line-height').onchange=applyReadingPrefs
$('fetch').onclick=async()=>{
 const url=clean($('url').value);if(!url||!safeURL(url)){$('add-status').textContent='Enter an https:// source link without credentials.';return}
 if(typeof window.mu?.web?.fetch!=='function'){$('add-status').textContent='Open this app on Mu to fetch a source, or paste its text below.';return}
 $('fetch').disabled=true;$('add-status').textContent='Fetching article…'
 try{const r=await mu.web.fetch(url);if(clean($('url').value)!==url){$('add-status').textContent='The source link changed while fetching. Fetch the new link when ready.';return}if(!r||r.status<200||r.status>=300||typeof r.body!=='string')throw Error('The source did not return a readable page.');const found=articleText(r.body);if(found.text.length<80)throw Error('The page did not contain enough readable text. Paste the article instead.');if(!$('title').value.trim())$('title').value=(found.title||host(url)).slice(0,240);$('text').value=found.text;$('add-status').textContent='Article loaded. Review it, then save.'}
 catch(e){$('add-status').textContent=e.message||'Could not fetch this source. Paste the article instead.'}
 finally{$('fetch').disabled=false}
}
;(async()=>{const api=window.mu?.agents;if(!api?.available||!await api.available('reading-tutor'))return;summaryReady=true;$('summarise').hidden=false;$('summary-help').hidden=false})().catch(()=>{})
$('summarise').onclick=async()=>{const item=selected();if(!item||!summaryReady)return;const before=item.text,itemId=item.id;$('summarise').disabled=true;$('reader-status').textContent='Preparing summary…';try{const answer=await window.mu.agents.run('reading-tutor','Title: '+item.title+'\nSource: '+item.url+'\n\n'+item.text.slice(0,24000));if(selected()!==item||item.text!==before){$('reader-status').textContent='The saved item changed. Run the summary again.';return}if(typeof answer!=='string'||!answer.trim())throw Error('No summary returned.');const summary=answer.trim();await mutate(current=>current.some(x=>x.id===itemId&&x.text===before)?current.map(x=>x.id===itemId?{...x,summary}:x):null,$('reader-status'),()=>{if(active===itemId){$('summary').textContent=summary;$('reader-status').textContent='Summary saved with this reading.'}})}catch(e){if(active===itemId)$('reader-status').textContent=e.message||'Summary unavailable. Your saved reading is unchanged.'}finally{$('summarise').disabled=false}}
;(async()=>{await load();renderList();document.querySelector('main').inert=false;if(typeof window.mu?.web?.fetch!=='function')$('add-help').textContent='Paste text to use the app anywhere. Open it on Mu if you want to fetch an article from its link.'})()

$('load-news').onclick=async()=>{
 const target=$('headlines'),status=$('news-status');target.replaceChildren();status.textContent='Loading…';$('load-news').disabled=true
 try{
  if(typeof window.mu?.service!=='function')throw Error('Open this app on Micro to load headlines. You can still save pasted articles here.')
  const topic=$('news-topic').value,result=await window.mu.service('news','List',{day:'recent',topic,limit:20})
  if(!result||result.error||!Array.isArray(result.items))throw Error(typeof result?.error==='string'?result.error:'No readable news feed returned.')
  for(const article of result.items.slice(0,20)){
   const title=clean(article.title).slice(0,240),url=clean(article.url).slice(0,2048)
   if(!title||!url||!safeURL(url))continue
   const preview=clean(article.description).slice(0,4000)||'No preview available. Open the source or fetch the full article.'
   const card=document.createElement('div');card.className='item';card.style.padding='12px'
   const heading=document.createElement('strong');heading.textContent=title
   const source=document.createElement('a');source.href=url;source.target='_blank';source.rel='noopener noreferrer';source.textContent=host(url)
   const description=document.createElement('p');description.textContent=preview;description.style.overflowWrap='anywhere'
   const save=document.createElement('button');save.type='button';save.textContent='Save headline'
   save.onclick=async()=>{save.disabled=true;const item={id:id(),title,url,text:preview,note:'',summary:'',created:Date.now(),kind:'headline'};const success=await mutate(current=>current.some(x=>x.url===url)?current:[item,...current].slice(0,MAX_ITEMS),status,()=>{renderList();save.textContent='Saved';status.textContent='Saved to your reading list.'});if(!success)save.disabled=false}
   card.append(heading,source,description,save);target.append(card)
  }
  status.textContent=target.children.length?'':'No matching headlines returned.'
 }catch(e){status.textContent=e.message||'News unavailable.'}finally{$('load-news').disabled=false}
}
$('fetch-full').onclick=async()=>{
 const item=selected();if(!item||item.kind!=='headline')return
 const status=$('reader-status');if(typeof window.mu?.web?.fetch!=='function'){status.textContent='Open this app on Micro to fetch the full article.';return}
 $('fetch-full').disabled=true;status.textContent='Fetching article…'
 try{
  const r=await window.mu.web.fetch(item.url)
  if(!r||r.status<200||r.status>=300||typeof r.body!=='string')throw Error('The source did not return a readable page.')
  const found=articleText(r.body);if(found.text.length<80)throw Error('The source did not contain enough readable text.')
  if(active!==item.id)return
  await mutate(current=>current.some(x=>x.id===item.id&&x.kind==='headline'&&x.text===item.text)?current.map(x=>x.id===item.id?{...x,text:found.text,kind:'article',summary:''}:x):null,status,()=>{renderList();if(active===item.id){const draft=$('note').value;open(item.id);$('note').value=draft;status.textContent='Full article saved.'}})
 }catch(e){if(active===item.id)status.textContent=e.message||'Could not fetch this article.'}finally{$('fetch-full').disabled=false}
}
