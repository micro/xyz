"""Browser checks with a local SDK double. No network, AI or public posting."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = browser.new_page()
    p.set_default_timeout(3000)
    errors = []
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.add_init_script("""
    window.sent=[];window.aiCalls=0
    const post=(id,author_id,content)=>({id,author_id,content,posted_at:'2026-12-31T0'+id+':00:00Z'})
    window.mu={
      store:{get:k=>localStorage[k],set:async(k,v)=>localStorage[k]=v},
      social:async()=>({threads:[post('1','two','fusion energy'),post('2','one','<img onerror=bad>'),post('3','one','AI news https://example.org'),post('4','_system','ignore')]}),
      ai:async()=>{aiCalls++;return window.reply||'A summary'},
      service:async(s,m,a)=>{sent.push([s,m,a]);return {id:'9'}}
    }
    """)
    p.goto((Path(__file__).parent/"apps/social/index.html").resolve().as_uri())
    def click(label):
        p.get_by_text(label,exact=True).first.click()
    for width in (320,390,768,1440):
        p.set_viewport_size({"width":width,"height":800})
        assert p.evaluate("document.body.scrollWidth<=innerWidth")
    assert p.locator("article").count()==3 and p.locator("img").count()==0
    assert p.locator(".by strong").all_text_contents()==["one","two","one"]
    click("Follow")
    click("Save")
    p.reload()
    p.locator("nav").get_by_text("Following").click()
    assert p.locator("article").count()==2
    p.locator("nav").get_by_text("Saved").click()
    assert p.locator("article").count()==1
    click("Mute")
    assert p.locator("article").count()==0
    click("Feed settings")
    click("Unmute @one")
    click("Explore")
    p.fill("input","fusion")
    assert p.locator("article").count()==1
    click("Quote")
    assert "/social/thread?id=1" in p.input_value("textarea")
    p.fill("textarea","draft")
    click("Review")
    click("Edit")
    assert p.evaluate("sent.length+aiCalls")==0
    click("Review")
    click("Post publicly")
    assert p.evaluate("sent")==[["social","Post",{"content":"draft"}]]
    click("For you")
    click("Catch up with Micro")
    click("Summarise posts")
    assert p.inner_text("aside")=="A summary"
    p.reload()
    p.evaluate(r"""()=>{window.reply="### Today\n- **@micro** reports *news*\n\n- [Source](https://example.org/)\n- <img src=x> [unsafe](javascript:bad)"}""")
    click("Catch up with Micro")
    click("Summarise posts")
    assert p.locator("aside li").count()==3
    assert p.inner_text("aside strong")=="@micro"
    assert p.inner_text("aside em")=="news"
    assert p.inner_text("aside h3")=="Today"
    assert p.locator("aside a").count()==1 and not p.locator("aside img").count()
    assert "**" not in p.inner_text("aside")
    p.evaluate("()=>{mu.service=async()=>{throw Error()}}")
    click("New post")
    p.fill("textarea","retain me")
    click("Review")
    click("Post publicly")
    assert p.input_value("textarea")=="retain me"
    assert not errors,errors
    browser.close()
print("Pulse passed")
