// Exercise the existing reading-view URL as a durable Read Later queue.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const url='file://'+path.join(__dirname,'../apps/reading-view/index.html')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const width of [350,1280]){
   const page=await browser.newPage({viewport:{width,height:850}}),errors=[]
   page.setDefaultTimeout(5000);page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{window.fetchCalls=[];window.agentCalls=[];window.mu={web:{fetch:async url=>{fetchCalls.push(url);return{status:200,body:'<!doctype html><title>Source title</title><article><h1>Fetched title</h1><p>'+('Useful source text. '.repeat(12))+'</p><script>bad()</script></article>'}}},agents:{available:async slug=>slug==='reading-tutor',run:async(slug,input)=>{agentCalls.push({slug,input});return'A concise, source-aware summary.'}}}})
   await page.goto(url)
   assert.equal(await page.evaluate(()=>fetchCalls.length),0)
   await page.getByLabel('Source link').fill('https://example.com/article')
   await page.getByRole('button',{name:'Fetch article'}).click()
   assert.equal(await page.getByLabel('Title').inputValue(),'Fetched title')
   assert.match(await page.getByLabel('Readable text').inputValue(),/Useful source text/)
   await page.getByRole('button',{name:'Save to reading list'}).click()
   await page.getByLabel('Private note').fill('Discuss this with the team.')
   await page.getByRole('button',{name:'Save note'}).click()
   await page.reload()
   await page.getByLabel('Search saved reading').fill('team')
   await page.getByRole('button',{name:/Fetched title/}).click()
   assert.equal(await page.getByLabel('Private note').inputValue(),'Discuss this with the team.')
   await page.getByRole('button',{name:'Summarise with reading tutor'}).click()
   await page.getByText('A concise, source-aware summary.').waitFor()
   assert.equal(await page.evaluate(()=>agentCalls.length),1)
   assert.match(await page.evaluate(()=>agentCalls[0].input),/https:\/\/example.com\/article/)
   page.once('dialog',d=>d.accept())
   await page.getByRole('button',{name:'Remove'}).click()
   await page.getByText('Nothing saved yet. Add a source above.').waitFor()
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   assert.deepEqual(errors,[])
   await page.close()
  }
  console.log('PASS: Read Later fetch, source preservation, reload, search, note, explicit summary, removal and phone/desktop layout')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
