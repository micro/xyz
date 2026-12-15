function messageLink(id){
 return '/mail?id='+encodeURIComponent(id);
}
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id);
 const mu=window.mu;
 let item=null,next='',busy=false;
 function show(page){
  item=page.message;
  next=page.next||'';
  $('count').textContent=page.count+' unread';
  $('open').hidden=!!item;
  $('open').textContent='Check again';
  $('mark').hidden=$('reply').hidden=$('body').hidden=!item;
  $('skip').hidden=!next;
  $('subject').textContent=item?(item.subject||'No subject'):'All caught up';
  $('sender').textContent=item?item.from+' · '+new Date(item.created).toLocaleString():'No unread messages in your Micro inbox.';
  $('body').textContent=item?.body||'';
  if(item)$('reply').href=messageLink(item.id);
  else $('reply').removeAttribute('href');
 }
 async function review(mark=false){
  if(busy)return;
  busy=true;
  const buttons=document.querySelectorAll('button');
  buttons.forEach(b=>b.disabled=true);
  $('status').textContent='Waiting for Micro…';
  try{
   if(mark){await mu.service('mail','MarkRead',{ids:[item.id]});show({count:"…"});$("subject").textContent="Marked read";$("sender").textContent="Check again to continue."}
   const page=await mu.service('mail','Unread',{id:next});
   show(page);
   $('status').textContent=mark?'Marked read.':'';
  }catch(error){
   $('status').textContent=String(error.message||'Unable to connect to Micro. Please try again.');
  }finally{
   busy=false;
   buttons.forEach(b=>b.disabled=false);
  }
 }
 if(!mu?.service){
  $('compose').hidden=$('open').hidden=true;
  $('subject').textContent='Open in Micro';
  $('sender').textContent='Inbox Zero needs a signed-in Micro workspace with mail access enabled.';
 }else{
  $('open').onclick=$('skip').onclick=()=>review();
  $('mark').onclick=()=>review(true);
 }
}
