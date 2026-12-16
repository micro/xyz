// One availability check per destination per page, even on a long list.
const destinations=new Map();
async function optionalApp(parent,slug,label,params={}){
 const apps=window.mu?.apps;
 if(!apps?.resolve||!apps.open)return;
 try{
  if(!destinations.has(slug))destinations.set(slug,apps.resolve(slug));
  if(!await destinations.get(slug))return;
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.onclick=async()=>{
   try{
    if(!await apps.open(slug,params))button.remove();
   }catch{
    document.getElementById('status').textContent='Could not open '+label+'. Please try again.';
   }
  };
  parent.append(button);
 }catch{
  destinations.delete(slug);
 }
}
