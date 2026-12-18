// Exercise real browser interaction with a fixture-only workflow and save API.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path')
const url='file://'+path.join(__dirname,'../apps/meeting-notes/index.html')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const width of [350,1280]){
   const p=await browser.newPage({viewport:{width,height:850}})
   p.setDefaultTimeout(5000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   // No Mu, no model: save notes as a real local download.
   await p.goto(url)
   await p.getByLabel('Meeting',{exact:true}).fill('Planning')
   await p.getByLabel('Notes',{exact:true}).fill('Ada agreed to send the report.')
   assert.equal(await p.getByRole('button',{name:'Prepare follow-up'}).count(),0)
   const [download]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Save meeting notes'}).click()])
   assert.equal(download.suggestedFilename(),'meeting-notes.txt')
   assert.match(require('node:fs').readFileSync(await download.path(),'utf8'),/Ada agreed/)
   await p.addInitScript(()=>{
    window.calls=[];window.saved=[];window.fail=false;window.delay=false
    window.mu={
     agent:()=>{throw Error('Unexpected extra model request')},
     workflows:{available:async slug=>slug==='meeting-follow-up',run:async(slug,input)=>{
      calls.push({slug,input})
      if(fail)throw Error('Workflow unavailable')
      if(delay)await new Promise(r=>window.finish=r)
      return 'Actions: Ada — send the report. Deadline not agreed.'
     }},
     saveFile:async(name,blob)=>{saved.push({name,text:await blob.text()});return true}
    }
   })
   await p.reload()
   const action=p.getByRole('button',{name:'Prepare follow-up'})
   await action.waitFor()
   assert(await action.isDisabled())
   assert.equal(await p.evaluate(()=>calls.length),0)
   await p.getByLabel('Notes',{exact:true}).fill('Ada agreed to send the report.')
   await p.getByLabel('Actions',{exact:true}).fill('No due date agreed')
   await action.click()
   const draft=p.getByLabel('Follow-up draft',{exact:true})
   await draft.waitFor({state:'visible'})
   assert.match(await draft.inputValue(),/Deadline not agreed/)
   assert.equal(await p.evaluate(()=>calls.length),1)
   assert.equal(await p.evaluate(()=>calls[0].slug),'meeting-follow-up')
   assert.match(await p.evaluate(()=>calls[0].input),/No due date agreed/)
   await draft.fill('Reviewed draft: Ada to send report; due date still open.')
   await p.getByRole('button',{name:'Save follow-up draft'}).click()
   await p.waitForFunction(()=>saved.length===1)
   assert.deepEqual(await p.evaluate(()=>saved[0]),{name:'meeting-follow-up.txt',text:'Reviewed draft: Ada to send report; due date still open.'})
   // Editing input invalidates any stale in-flight draft; no accidental write.
   await p.evaluate(()=>{delay=true})
   await action.click()
   await p.waitForFunction(()=>typeof finish==='function')
   await p.getByLabel('Notes',{exact:true}).fill('Updated notes')
   await p.evaluate(()=>finish())
   await p.getByText('Notes changed. Run again to prepare a draft from the latest notes.').waitFor()
   assert(await draft.isHidden())
   await p.evaluate(()=>{delay=false;fail=true})
   await action.click()
   await p.getByText('Workflow unavailable',{exact:true}).waitFor()
   assert.equal(await p.getByLabel('Notes',{exact:true}).inputValue(),'Updated notes')
   await p.getByRole('button',{name:'Save meeting notes'}).click()
   await p.waitForFunction(()=>saved.length===2)
   assert.match(await p.evaluate(()=>saved[1].text),/Updated notes/)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   assert.deepEqual(errors,[])
   await p.close()
  }
  console.log('PASS: Meeting Notes standalone export, one explicit workflow, editable draft export, failure and stale input at phone/desktop widths')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
