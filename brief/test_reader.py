"""Run with python test_reader.py after installing Playwright and Chromium."""
import json
import os
from tempfile import TemporaryDirectory
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import build, root

issue = json.loads((root/"edition.json").read_text())
fixture = {"news":{"items":[
    {"title":"Bad link","url":"javascript:alert(1)","category":"Tech"},
    {"title":"Other","url":"https://example.org/uk","category":"UK"},
    {"title":"<b>Test</b>","url":"https://example.org/a","category":"Tech"},
    {"title":"Repeat","url":"https://example.org/a?utm_source=feed","category":"Tech"}
]}, "markets":{"items":[]}}
if os.getenv("BRIEF_FIXTURE"):
    fixture = json.loads(Path(os.environ["BRIEF_FIXTURE"]).read_text())
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    path = Path(tmp)/"brief.html"
    path.write_text(build(issue))
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page()
    errors = []
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.add_init_script("""
    window.mu={store:{get:k=>localStorage[k],set:(k,v)=>localStorage[k]=v},
      service:async name=>(%s)[name]}
    """ % json.dumps(fixture))
    page.goto(path.as_uri())
    for width in (320,390,768,1440):
        page.set_viewport_size({"width":width,"height":860})
        assert page.evaluate("document.body.scrollWidth<=innerWidth")
    page.get_by_text("＋ Save").first.click()
    page.get_by_role("button",name="Tech",exact=True).click()
    page.reload()
    assert page.locator("nav [aria-pressed=true]").inner_text()=="Tech"
    if not os.getenv("BRIEF_FIXTURE"):
        assert page.locator("article").count()==4
        assert page.locator("h3").last.inner_text()=="<b>Test</b>"
    page.click("#saved")
    assert page.locator("article").count()==1
    page.get_by_text("Saved ✓").click()
    assert page.locator("article").count()==0
    page.click("#edition")
    page.evaluate("()=>{mu.service=async()=>{throw Error()}}")
    page.get_by_text("Refresh headlines and markets").click()
    assert page.locator("article").count()==3
    page.evaluate("localStorage.reading='corrupt'")
    page.reload()
    assert page.locator("footer button").first.is_disabled()
    assert not errors, errors
    browser.close()
print("Reader passed")
