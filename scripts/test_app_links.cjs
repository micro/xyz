// Run against a disposable local Mu with the six creator apps published.
// Only the Showcase listings are stubbed. Navigation uses the live sandbox.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=new URL(process.argv[2]);
assert(['localhost','127.0.0.1','[::1]'].includes(url.hostname));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const page=await browser.newPage({baseURL:url.origin,viewport:{width:390,height:844}});
  page.setDefaultTimeout(6000);
  const frame=page.frameLocator('#app-frame');
  const click=name=>frame.getByRole('button',{name,exact:true}).click();
  await page.goto('/apps/community');
  await click('Requests');
  await page.waitForURL('**/apps/requests');
  await click('Creators');
  await page.waitForURL('**/apps/creators');
  await page.route('**/sdk/service',route=>route.fulfill({json:{week:'test',items:[
   {name:'Example',slug:'example-app',votes:5},
   {name:'External',slug:'https://example.org/',votes:1}
  ]}}));
  for(const slug of ['showcase','leaderboard']){
   await page.goto('/apps/'+slug);
   await click('Feedback');
   await page.waitForURL('**/apps/feedback?mu.app=example-app');
   await frame.getByText('Feedback for example-app',{exact:false}).first().waitFor();
   assert.equal(await frame.locator('#slug').inputValue(),'example-app');
   await click('Show all');
   assert.equal(await frame.locator('#slug').inputValue(),'');
  }
  await page.route('**/apps/-/resolve?slug=requests',route=>route.fulfill({body:'null',contentType:'application/json'}));
  await Promise.all([page.waitForResponse(r=>r.url().endsWith('resolve?slug=requests')),page.goto('/apps/community')]);
  await frame.locator('#refresh').click();
  assert.equal(await frame.getByRole('button',{name:'Requests',exact:true}).count(),0);
 }finally{await browser.close()}
})();
