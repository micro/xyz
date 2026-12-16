function appSlug(value,origin){
 const name=value.trim();
 const valid=/^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;
 if(valid.test(name))return name;
 try{
  const url=new URL(name,origin);
  if(/^https:\/\//i.test(name)&&url.origin!==origin&&!url.username&&!url.password&&!url.port&&url.hostname.includes('.')&&!/^[0-9.]+$/.test(url.hostname))return url.href;
  const slug=url.pathname.match(/^\/apps\/([^/]+)\/?$/)?.[1];
  if(url.origin===origin&&slug&&valid.test(slug))return slug;
 }catch{}
 throw Error('Enter a Micro app slug or a public HTTPS link.');
}
function ranked(items,newest){
 return [...items].sort((a,b)=>(newest?0:b.votes-a.votes)||b.submitted-a.submitted||a.slug.localeCompare(b.slug));
}
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id);
 const votes=new Set();
 let newest=false,busy=false,items=[],week='';
 function element(tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
 }
 function render(){
  $('top').setAttribute('aria-pressed',String(!newest));
  $('new').setAttribute('aria-pressed',String(newest));
  $('empty').hidden=items.length>0;
  $('list').hidden=!items.length;
  $('list').replaceChildren();
  ranked(items,newest).forEach((app,index)=>{
   const row=document.createElement('li'),details=document.createElement('div');
   const link=element('a',app.name+' ↗');
   const external=app.slug.startsWith('https://');
   link.href=external?app.slug:'/apps/'+encodeURIComponent(app.slug);
   link.target='_blank';link.rel='noopener noreferrer';
   details.append(link);
   if(!external)optionalApp(details,'feedback','Feedback',{app:app.slug});
   if(external)details.append(element('small','External · '+new URL(app.slug).hostname));
   else if(app.description)details.append(element('p',app.description));
   if(app.author)details.append(element('small','By '+app.author));
   const voted=votes.has(app.slug);
   const button=document.createElement('button');
   button.setAttribute('aria-label',(voted?'Remove vote for ':'Upvote ')+app.name+', '+app.votes+' votes');
   button.setAttribute('aria-pressed',String(voted));
   button.append(element('span',voted?'✓':'▲'),element('span',app.votes));
   button.onclick=()=>request('Upvote',{slug:app.slug,remove:voted});
   row.append(element('span',index+1),button,details);
   $('list').append(row);
  });
 }
 function toggle(show){
  $('entry').hidden=!show;
  $('submit').setAttribute('aria-expanded',String(show));
  $('feedback').textContent='';if(show)$('slug').focus();
 }
 async function request(method,args={}){
  if(busy)return;
  busy=true;
  const hostSubmit=method==='Submit'&&typeof window.mu.submitShowcase==='function';
  const status=method==='Submit'&&!hostSubmit?$('feedback'):$('status');
  status.textContent=method==='Showcase'?'Loading…':'Waiting for Micro…';
  document.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{
   const result=hostSubmit?await window.mu.submitShowcase():await window.mu.service('apps',method,args);
   if(!result.week)throw Error('Showcase is unavailable on this server.');
   if(week!==result.week)votes.clear();
   week=result.week;
   items=result.items||[];
   if(method==='Submit'&&!hostSubmit){toggle(false);$('slug').value=''}
   if(method==='Upvote'){
    if(args.remove)votes.delete(args.slug);else votes.add(args.slug);
   }
   render();
   $('status').textContent=method==='Submit'?'Your app is in this week’s showcase.':method==='Upvote'?(args.remove?'Vote removed.':'Upvoted.'):'';
  }catch(err){
   status.textContent=err.message==='Submission cancelled'?'':(err.message||'Unable to reach Showcase. Please try again.').replace(/^Error: /,'');
  }finally{
   busy=false;
   document.querySelectorAll('button').forEach(b=>b.disabled=false);
  }
 }
 if(!window.mu?.service){
  $('status').textContent='Open Showcase on Micro to browse, submit and vote.';
  document.querySelectorAll('button').forEach(b=>b.disabled=true);
 }else{
  if(typeof window.mu.submitShowcase==='function'){
   $('submit').removeAttribute('aria-expanded');
   $('submit').removeAttribute('aria-controls');
   $('submit').onclick=()=>request('Submit');
  }else{
   $('submit').onclick=()=>toggle($('entry').hidden);
  }
  $('entry').onsubmit=e=>{
   e.preventDefault();
   try{request('Submit',{slug:appSlug($('slug').value,location.origin)})}
   catch(err){$('feedback').textContent=err.message}
  };
  $('new').onclick=()=>{newest=true;render()};
  $('top').onclick=()=>{newest=false;render()};
  $('refresh').onclick=()=>request('Showcase');
  optionalApp(document.querySelector('nav'),'leaderboard','Leaderboard');
  request('Showcase');
 }
}
