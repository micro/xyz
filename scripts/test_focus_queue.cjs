// Exercise explicit read-only daily planning, local adoption and failure states.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path')
const url='file://'+path.join(__dirname,'../apps/focus-queue/index.html')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const width of [350,1280]){
   let stored=JSON.stringify({minutes:[25,5,15],mode:0,end:0,left:1500,sessions:0,tasks:[{name:'Existing manual task',done:false}]}),writes=0
   const page=await browser.newPage({viewport:{width,height:900}})
   page.setDefaultTimeout(8000)
   const errors=[]
   page.on('pageerror',error=>errors.push(error.message))
   await page.exposeFunction('getTestStore',()=>stored)
   await page.exposeFunction('setTestStore',value=>{stored=value;writes++})
   await page.exposeFunction('getTestStoreWrites',()=>writes)
   await page.addInitScript(()=>{
    const now=new Date(),at=hour=>new Date(now.getFullYear(),now.getMonth(),now.getDate(),hour).toISOString()
    const tomorrow=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,9).toISOString()
    window.calls=[];window.mode='ok'
    window.mu={
     store:{get:async()=>window.getTestStore(),set:async(_key,value)=>window.setTestStore(value)},
     service:async(name,method,args)=>{
      calls.push({name,method,args})
      if(mode==='denied')throw Error('Permission denied')
      if(mode==='empty')return name==='events'?{items:[],external:[]}:{items:[]}
      if(name==='events')return {
       items:[{id:'event-today',title:'School run',when:at(9)},{id:'event-tomorrow',title:'Tomorrow meeting',when:tomorrow}],
       external:[{url:'calendar://shared-lunch',title:'Shared lunch',start:at(12),source:'Family'}]
      }
      if(name==='tasks')return {items:[
       {id:'task-open',title:'Send report',status:'todo',due:at(17)},
       {id:'task-blocked',title:'Book appointment',status:'blocked'},
       {id:'task-done',title:'Already done',status:'done'}
      ]}
      throw Error('Unexpected service')
     }
    }
   })
   await page.goto(url)
   assert.equal(await page.evaluate(()=>calls.length),0)
   await page.getByRole('button',{name:'Load today'}).click()
   await page.getByText('Review this local proposal. Nothing is added until you choose Add selected to queue.').waitFor()
   assert.deepEqual(await page.evaluate(()=>calls),[
    {name:'events',method:'List',args:{offset:0,limit:100}},
    {name:'tasks',method:'List',args:{offset:0,limit:100}}
   ])
   const proposal=page.locator('#proposal-list')
   for(const label of ['School run','Shared lunch','Send report','Book appointment'])assert.equal(await proposal.getByText(label,{exact:true}).count(),1)
   for(const label of ['Tomorrow meeting','Already done'])assert.equal(await proposal.getByText(label,{exact:true}).count(),0)
   await proposal.locator('label').filter({hasText:'Book appointment'}).getByRole('checkbox').uncheck()
   await page.getByRole('button',{name:'Reset'}).click()
   await page.waitForFunction(async()=>await window.getTestStoreWrites()>=1)
   assert.equal(await proposal.locator('label').filter({hasText:'Book appointment'}).getByRole('checkbox').evaluate(input=>input.checked),false)
   const writesBeforeAdoption=writes
   await page.getByRole('button',{name:'Add selected to queue'}).click()
   await page.getByText('3 selected items added to your private queue. Events and Tasks were not changed.').waitFor()
   await page.waitForFunction(async expected=>await window.getTestStoreWrites()>expected,writesBeforeAdoption)
   const saved=JSON.parse(stored)
   assert.deepEqual(saved.tasks.map(task=>task.name),['Existing manual task','School run','Shared lunch','Send report'])
   assert.deepEqual(saved.tasks.slice(1).map(task=>task.source),[
    {kind:'event',id:'event-today'},
    {kind:'event',id:saved.tasks[2].source.id},
    {kind:'task',id:'task-open'}
   ])
   assert.match(saved.tasks[2].source.id,/external\|Family\|calendar:\/\/shared-lunch\|/)
   await page.reload()
   await page.locator('main:not([inert])').waitFor()
   await page.locator('ul').getByText('School run',{exact:true}).waitFor()
   assert(JSON.parse(stored).tasks?.some(task=>task.name==='School run'))
   assert.equal(await page.locator('ul').getByText('Existing manual task',{exact:true}).count(),1)
   assert.equal(await page.locator('ul').getByText('School run',{exact:true}).count(),1)
   await page.getByRole('button',{name:'Load today'}).click()
   await page.getByText('Already in queue',{exact:true}).first().waitFor()
   assert.equal(await proposal.locator('input:disabled').count(),3)
   const before=stored
   await page.evaluate(()=>{mode='denied'})
   await page.getByRole('button',{name:'Load today'}).click()
   await page.getByText('Read-only Events and Tasks access was not approved. Your existing queue is unchanged.').waitFor()
   assert.equal(stored,before)
   await page.evaluate(()=>{mode='empty'})
   await page.getByRole('button',{name:'Load today'}).click()
   await page.getByText('Nothing scheduled or open was found for today. Events and Tasks were not changed.').waitFor()
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   assert.deepEqual(errors,[])
   await page.close()
  }
  const standalone=await browser.newPage({viewport:{width:350,height:850}})
  await standalone.goto(url)
  await standalone.getByRole('button',{name:'Load today'}).click()
  await standalone.getByText('Connect Focus Queue to a signed-in Micro workspace to load Events and Tasks. Your manual queue still works here.').waitFor()
  await standalone.getByLabel('New task').fill('Works without Micro')
  await standalone.getByRole('button',{name:'Add'}).click()
  assert.equal(await standalone.locator('ul').getByText('Works without Micro',{exact:true}).count(),1)
  await standalone.close()
  console.log('PASS: Focus Queue explicit read-only load, review/adopt, stable sources, persistence, denial/empty/standalone and phone/desktop layouts')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
