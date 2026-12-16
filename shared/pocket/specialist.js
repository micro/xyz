// Discovery sends no form data. Only an explicit action requests a run.
;(async()=>{
 const kind='__KIND__',slug='__SPECIALIST__',api=window.mu?.[kind]
 if(!api?.available||!await api.available(slug))return
 const readInput=()=>Array.from($('fields').querySelectorAll('textarea,input:not([type=file]),select')).map(x=>x.parentElement.firstChild.textContent+'\n'+x.value).join('\n\n')
 const label=slug.split('-').join(' ')
 const note=el('p',$('buttons'),'Optional · Send the fields above to the '+label+' '+(kind==='agents'?'agent':'workflow')+'. May use credits.')
 const result=el('pre',note.parentElement)
 result.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;flex-basis:100%'
 const action=el('button',$('buttons'),'Run '+label)
 action.onclick=async()=>{
  const input=readInput()
  action.disabled=true
  result.textContent='Working…'
  try{
   const answer=await api.run(slug,input)
   result.textContent=readInput()===input?answer:'Input changed. Run again to update the result.'
  }catch(e){result.textContent=e.message||'Unable to run specialist.'}
  finally{action.disabled=false}
 }
 $('fields').addEventListener('input',()=>result.textContent='')
})().catch(()=>{})
