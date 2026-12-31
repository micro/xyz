"""Exercise Circles and Town with local SDK doubles. No live writes or AI calls."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = browser.new_page()
    p.set_default_timeout(2600)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("""
      window.sent=[];window.allowed=true;window.fail=false
      window.mu={
        store:{get:async k=>localStorage[k],set:async(k,v)=>localStorage[k]=v},
        social:async()=>({threads:[
          {id:'1',author_id:'a',content:'[York] Meet <img> at noon'},
          {id:'2',author_id:'b',content:'Yorkshire walking'}]}),
        service:async(s,m,a)=>{
          if(s==='groups'&&m==='List')return {groups:allowed?[{id:'a'.repeat(32),name:'Family <all>'},{id:'b'.repeat(32),name:'Book club'}]:[]}
          if(s==='news')return {items:[{title:'York buses',url:'https://example.org'},{title:'York attack',url:'javascript:alert(1)'}]}
          if(s==='places')return {text:a.query+' around '+a.near}
          if(s==='social'&&m==='Post'){if(fail)throw Error();sent.push(a.content);return {id:'5'}}
          throw Error()
        }
      }
    """)
    def click(s):
        p.get_by_text(s,exact=True).first.click()
    def open_app(path):
        p.goto((Path(__file__).parent/path).resolve().as_uri())
    def screen():
        for w in (320,390,768,1440):
            p.set_viewport_size({"width":w,"height":800})
            assert p.evaluate("document.body.scrollWidth<=innerWidth")
    open_app("circles/apps/community/index.html")
    click("Load my groups")
    screen()
    assert p.locator("article").count()==2
    click("Pin")
    p.reload()
    click("Load my groups")
    p.locator("nav").get_by_text("Pinned").click()
    assert p.locator("article").count()==1
    assert p.get_by_text("Chat",exact=True).get_attribute("href")=="/chat?id=group_"+"b"*32
    click("Plan together")
    click("Meet up")
    assert "meet" in p.input_value("textarea")
    p.evaluate("allowed=false")
    click("Refresh")
    assert not p.locator("article").count()
    open_app("town/apps/local/index.html")
    p.fill("#place","York")
    click("Explore")
    screen()
    assert p.locator("article").count()==1 and not p.locator("img").count()
    click("Pin town")
    p.reload()
    click("News")
    assert p.locator("article").count()==1
    click("Places")
    click("Parks")
    click("Search")
    assert p.inner_text("#places")=="Parks around York"
    click("Post")
    p.fill("textarea","Meet up?")
    click("Review notice")
    assert p.evaluate("sent")==[]
    p.evaluate("fail=true")
    click("Post publicly")
    assert p.input_value("textarea")=="Meet up?"
    p.evaluate("fail=false")
    click("Review notice")
    click("Post publicly")
    assert p.evaluate("sent")==["[York] Meet up?"]
    assert not errors, errors
    browser.close()
print("Circles and Town passed")
