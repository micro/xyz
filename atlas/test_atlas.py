"""Run with CHROMIUM set to a Chromium executable, or use Playwright's browser."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).parent
mock = """
window.mu = {
 store:{get:async k=>localStorage[k],set:async(k,v)=>localStorage[k]=v},
 service:async(s,m,a)=>{
   window.last = {s,m,a}
   if(s==='places' && m==='Geocode'){
    if(a.address==='error')throw Error()
    return {text:'London Bridge <script> — 51.50805, -0.08767'}
   }
   if(s==='weather' && m==='Forecast')return {summary:'Now: 3°C, rain'}
   if(s==='transit' && m==='Nearby')return {text:'London Bridge Station — bus'}
   if(s==='routes' && m==='Directions'){
    if(a.mode==='drive') return {estimate:true,summary:'Estimate',shape:[{Lat:1,Lon:1},{Lat:2,Lon:2}]}
    if(a.mode==='transit') throw Error()
    return window.routeFixture||{summary:'28 min',instructions:['Head south'],shape:[{Lat:51.507,Lon:-0.088},{Lat:51.503,Lon:-0.114}]}
   }
   throw Error()
 }
}
"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in [(320, 640), (1280, 800)]:
        page = browser.new_page(viewport={"width":width,"height":height})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script(mock + """
        if(location.pathname==='/delayed')mu.store.get=k=>new Promise(resolve=>{
            window.finishRead=()=>resolve(localStorage[k])
        })""")
        if os.getenv('ATLAS_RESPONSE'):
            page.add_init_script('window.routeFixture='+Path(os.environ['ATLAS_RESPONSE']).read_text())
        page.route("**/maps/tiles/**", lambda route: route.fulfill(
            content_type="image/svg+xml", body='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>'))
        page.route("https://atlas.test/", lambda r:r.fulfill(path=root/'apps/map/index.html',content_type='text/html'))
        page.goto("https://atlas.test/")
        page.set_default_timeout(3000)
        def click(label):
            page.get_by_role('button',name=label,exact=True).click()
        def fits():
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth && document.querySelector('aside').scrollWidth<=document.querySelector('aside').clientWidth")
        fits()
        page.evaluate("""void (window.mu.locate=async()=>{throw Error('Location declined')})""")
        click('Locate')
        expect(page.locator('#status')).to_contain_text('blocked')
        expect(page.locator('#locate')).to_be_enabled()
        page.evaluate("void (window.mu.locate=async()=>({lat:51.5,lon:-0.1}))")
        click('Locate')
        expect(page.locator('h2')).to_have_text('My location')
        expect(page.locator('#detail')).to_contain_text('51.50000, -0.10000')
        page.reload()
        click('Zoom in')
        expect(page.locator('#tiles img').first).to_have_attribute("src",re.compile('/maps/tiles/world/13/'))
        page.locator('#map').click(position={"x":90,"y":110})
        expect(page.locator('h2')).to_have_text("Dropped pin")
        page.get_by_label("Place or address").fill('London Bridge')
        click('Search')
        expect(page.locator('h2')).to_contain_text('London Bridge')
        assert not page.locator('h2 script').count()
        click('Nearby stops')
        expect(page.locator('#info')).to_contain_text('Station')
        click('Weather')
        expect(page.locator('#info')).to_contain_text('rain')
        page.evaluate("mu.weather=async()=>({forecast:{Current:{TempC:0,Description:'Snow'}}})")
        click('Weather')
        expect(page.locator('#info')).to_contain_text('0°C')
        page.evaluate("mu.weather=async()=>({error:'Failed'})")
        click('Weather')
        expect(page.locator('#info')).to_contain_text('rain')
        click('Save')
        expect(page.locator('#save')).to_have_text('Remove')
        page.reload()
        click('Saved')
        page.locator('.saved').click()
        page.locator('#detail button.primary').click()
        page.locator('#from').fill('Waterloo')
        click('Reverse journey')
        click('Plan')
        expect(page.locator('#track polyline')).to_have_count(2)
        assert page.evaluate("last.a.from_lat===51.50805 && last.a.to==='Waterloo' && last.a.mode==='walk'")
        fits()
        for mode in ['cycle','drive','transit']:
            page.locator('select').select_option(mode)
            click('Plan')
            assert page.evaluate('last.a.mode') == mode
            expect(page.locator('#track polyline')).to_have_count(2 if mode=='cycle' else 0)
        expect(page.locator('#status')).to_contain_text('No route')
        click('Explore')
        click('Remove')
        click('Saved')
        expect(page.locator('.saved')).to_have_count(0)
        click('Explore')
        page.reload()
        click('Save')
        expect(page.locator('#save')).to_have_text('Remove')
        page.route("https://atlas.test/delayed", lambda r:r.fulfill(path=root/'apps/map/index.html',content_type='text/html'))
        page.goto("https://atlas.test/delayed")
        expect(page.locator('#save')).to_be_disabled()
        page.evaluate('finishRead()')
        expect(page.locator('#save')).to_have_text('Remove')
        click('Remove')
        expect(page.locator('#save')).to_have_text('Save')
        assert page.evaluate("JSON.parse(localStorage['atlas.places']).length") == 0
        page.route("**/maps/tiles/world/**", lambda r:r.abort())
        click('Zoom in')
        page.wait_for_function("Array.from(document.images).every(i=>i.src.includes('/road/')&&i.naturalWidth>0)")
        expect(page.locator('#gap')).to_be_hidden()
        page.evaluate("""window.count=0;mu.mapTile=async()=>{
            count++
            return new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>'],{type:'image/svg+xml'})
        }""")
        click('Zoom in')
        page.wait_for_function("count>0 && Array.from(document.images).every(i=>i.src.startsWith('blob:')&&i.naturalWidth>0)")
        expect(page.locator('#gap')).to_be_hidden()
        assert not errors, errors
        page.close()
        print('PASS', width)
    guest = browser.new_page()
    guest.add_init_script(mock + "mu.store.temporary=true;")
    guest.route("https://atlas.test/", lambda r:r.fulfill(path=root/'apps/map/index.html',content_type='text/html'))
    guest.route("**/maps/tiles/**", lambda r:r.abort())
    guest.goto("https://atlas.test/")
    expect(guest.locator('#save')).to_be_disabled()
    expect(guest.locator('#storage-note')).to_contain_text('Sign in')
    guest.get_by_role('button',name='Saved',exact=True).click()
    expect(guest.locator('#status')).to_contain_text('Sign in')
    print('PASS guest')
    browser.close()
