"""Run with Playwright and Chromium. WAVE_FIXTURE optionally supplies Video.List data."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from build import root, build

data = json.loads((root/"edition.json").read_text())
fixture = {"Tech": [{"id":"abcdefghijk","title":"<b>One</b>","channel":"Test"}]*2}
if os.getenv("WAVE_FIXTURE"):
    fixture = json.loads(Path(os.environ["WAVE_FIXTURE"]).read_text())
with sync_playwright() as pw, TemporaryDirectory() as temp:
    path = Path(temp)/"wave.html"
    path.write_text(build(data))
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = browser.new_page()
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("""
      window.access=0
      window.mu={store:{get:k=>localStorage[k],set:(k,v)=>localStorage[k]=v},
        service:async(s,m,a)=>({items:(%s)[a.category]}),
        media:{play:(id,o)=>window.called={id,...o},recent:async()=>{access++;throw Error()}}}
    """ % json.dumps(fixture))
    p.goto(path.as_uri())
    for w in (320,390,768,1440):
        p.set_viewport_size({"width":w,"height":800})
        assert p.evaluate("document.body.scrollWidth<=innerWidth")
    p.click("section button")
    played = p.evaluate("called")
    assert played["audio"] and [v["id"] for v in played["queue"]]==[v["id"] for v in data["tracks"]]
    p.locator(".play").nth(1).click()
    assert len(p.evaluate("called.queue"))==2
    for i in (0,1):
        p.locator(".buttons button").nth(i).click()
    p.click("#queue")
    p.get_by_text("Move up").click()
    p.reload()
    p.click("#queue")
    p.click(".primary")
    assert p.evaluate("called.id")==data["tracks"][1]["id"]
    p.get_by_text("Remove from queue").first.click()
    assert p.locator("article").count()==1
    p.click("#recent")
    assert p.evaluate("access")==0
    p.get_by_text("Load recent videos").click()
    assert "unavailable" in p.inner_text("#notice")
    p.click("#radio")
    p.get_by_text("Technology",exact=True).click()
    assert 1<=p.locator("article").count()<=5
    if not os.getenv("WAVE_FIXTURE"):
        assert p.locator("h3").inner_text()=="<b>One</b>"
    p.evaluate("localStorage.lineup='corrupt'")
    p.reload()
    assert p.locator(".buttons button").first.is_disabled()
    assert p.locator(".play").first.is_enabled()
    assert not errors,errors
    browser.close()
print("Wave passed")
