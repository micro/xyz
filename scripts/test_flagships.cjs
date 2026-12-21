const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const url=slug=>'file://'+path.join(__dirname,'../apps',slug,'index.html');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  for(const width of [320,1440]){
   for(const slug of ['day-planner','travel-planner','local-guide','reading-view']){
    const page=await browser.newPage({viewport:{width,height:width===320?360:900}}),errors=[];
    page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
     window.calls=[];window.failSave=false;window.failLoad=false;
     const now=new Date();now.setHours(23,0,0,0);
     window.mu={store:{get:async k=>{if(failLoad)throw Error('read failed');return localStorage.getItem(k)},set:async(k,v)=>{if(failSave)throw Error('save failed');localStorage.setItem(k,v)}},
      service:async(s,m,args)=>{calls.push({s,m,args});
       if(s==='events')return {items:[{title:'Team meeting',when:now.toISOString()}],external:[]};
       if(s==='tasks')return {items:[{title:'Renew library books',status:'todo'},{title:'Old task',status:'done'}]};
       if(s==='weather')return {summary:'London\nNow: 12°C, Cloudy.'};
       if(s==='flights')return {flights:[{flight:{iata:'BA123'},flight_status:'scheduled',flight_date:'2026-12-21',departure:{airport:'Heathrow',scheduled:'2026-12-21T10:00:00Z'},arrival:{airport:'Edinburgh'}}]};
       if(s==='routes')return {text:'Estimated time: 20 minutes'};
       if(s==='places')return {text:'Places for parks:\n- Riverside Park — High Street (1 km away) · open now'};
       if(s==='news')return {items:[{title:'Local science story',url:'https://example.com/story',description:'A short preview.'},{title:'Unsafe link',url:'javascript:alert(1)'}]};
       throw Error('Unexpected integration '+s+'.'+m);
      },web:{fetch:async()=>({status:200,body:'<article><h1>Story</h1><p>'+('Full article text. '.repeat(20))+'</p></article>'})}}
    });
    await page.goto(url(slug));await page.waitForFunction(()=>!document.querySelector('main').inert);
    assert.equal(await page.evaluate(()=>calls.length),0,slug+' called a service without an explicit action');
    const fill=(id,value)=>page.locator('#'+id).fill(value);
    const click=id=>page.locator('#'+id).click();
    const has=async(id,value)=>{await page.waitForFunction(({id,value})=>document.getElementById(id)?.textContent.includes(value),{id,value},{polling:100})};
    if(slug==='day-planner'){
     await fill('title','School pickup');await fill('time','15:00');await page.locator('#add button').click();await has('plan','School pickup');
     await page.locator('#plan input').check();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('xyz:day-planner:v1'))[0].done);
     await click('calendar');await has('events','Team meeting');await click('tasks');await has('task-list','Renew library books');
     await page.getByRole('button',{name:'Add to day'}).click();await has('plan','Renew library books');
     await fill('place','London');await click('weather');await has('weather-result','12°C');
     await page.evaluate(()=>{failSave=true});await fill('title','Unsaved item');await page.locator('#add button').click();await has('storage-status','Could not save');assert(!await page.locator('#plan').textContent().then(s=>s.includes('Unsaved item')));
     await page.reload();await page.waitForFunction(()=>!document.querySelector("main")?.inert,null,{polling:100});await has('plan','School pickup');assert(await page.locator('#plan input').nth(0).isChecked());
    }else if(slug==='travel-planner'){
     await fill('trip-title','Scotland');await fill('destination','Edinburgh');await fill('start','2026-12-21');await fill('end','2026-12-23');await page.locator('#trip-form button.primary').click();await page.waitForFunction(()=>document.getElementById('trips').value!=='');
     await fill('stop-title','Museum');await fill('stop-date','2026-12-22');await page.locator('#add-stop button').click();await has('itinerary','Museum');
     await fill('pack-title','Passport');await page.locator('#add-pack button').click();await has('packing','Passport');await page.locator('#packing input').check();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('xyz:travel-planner:v1'))[0].packing[0].done);
     await fill('flight','BA123');await click('flight-button');await has('flight-result','Heathrow');
     await fill('from','London');await fill('to','Edinburgh');await click('route-button');await has('route-result','20 minutes');
     await click('weather-button');await has('weather-result','12°C');
     await page.reload();await page.waitForFunction(()=>!document.querySelector("main")?.inert,null,{polling:100});await has('itinerary','Museum');await has('packing','Passport');assert(await page.locator('#packing input').isChecked());
    }else if(slug==='local-guide'){
     await fill('near','London');await fill('query','parks');await click('search-button');await has('results','Riverside Park');
     await page.locator('#results button').click();await has('shortlist','Riverside Park');
     await page.getByRole('button',{name:'Route',exact:true}).click();assert.match(await page.locator('#to').inputValue(),/Riverside Park, High Street/);
     await fill('from','London');await click('route-button');await has('route-result','20 minutes');
     await fill('place','London');await click('weather-button');await has('weather-result','12°C');
     await page.reload();await page.waitForFunction(()=>!document.querySelector("main")?.inert,null,{polling:100});await has('shortlist','Riverside Park');
    }else{
     await click('load-news');await has('headlines','Local science story');assert(!await page.locator('#headlines').textContent().then(s=>s.includes('Unsafe link')));
     await page.getByRole('button',{name:'Save headline'}).click();await has('items','Local science story');
     await page.getByRole('button',{name:/Local science story/}).click();assert(await page.locator('#preview-label').isVisible());await click('fetch-full');await has('read-text','Full article text.');assert(!(await page.locator('#preview-label').isVisible()));
     await page.reload();await page.waitForFunction(()=>!document.querySelector("main")?.inert,null,{polling:100});await has('items','Local science story');await page.getByRole('button',{name:/Local science story/}).click();await has('read-text','Full article text.');
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug+' overflows at '+width);
    assert.deepEqual(errors,[],slug);await page.close();
   }
  }
  console.log('PASS: four flagship flows, persistence, explicit service access, failed saves, 320px and desktop layouts');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
