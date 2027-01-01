"""Check Reel with local service fixtures and no live playback."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page()
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("""
        window.mu = {
            store: { get: async key => localStorage[key], set: async (key,v) => localStorage[key]=v },
            media: { play: async (id, options) => window.played={id, ...options} },
            service: async () => ({items:[]})
        }
    """)
    page.goto((Path(__file__).parent/"apps/player/index.html").resolve().as_uri())
    expect(page.locator(".art").first).to_be_visible()
    for width in (320, 390, 768, 1440):
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
    title = page.locator("article h3").first.inner_text()
    page.locator(".art").first.click()
    played = page.evaluate("window.played")
    assert played["title"] == title and played["id"] and played["audio"] is False
    page.get_by_text("＋ Save", exact=True).first.click()
    expect(page.get_by_text("Saved ✓", exact=True)).to_be_visible()
    page.reload()
    page.locator("#saved").click()
    expect(page.locator("article h3")).to_have_text(title)
    page.get_by_text("Saved ✓", exact=True).click()
    expect(page.locator("article")).to_have_count(0)
    page.evaluate("""() => {mu.service=async()=>({items:[
      {id:'aaaaaaaaaaa',title:'Old item',published:'2026-12-15T10:00:00Z',channel:'A'},
      {id:'bbbbbbbbbbb',title:'Newest item',published:'2027-01-01T10:00:00Z',channel:'B'}
    ]})}""")
    page.locator('#home').click()
    page.get_by_role('button',name='Refresh').click()
    expect(page.locator('article h3').first).to_have_text('Newest item')
    for width in (320, 360, 390, 412, 768, 1440):
        page.set_viewport_size({"width": width, "height": 800})
        assert page.locator("main nav").evaluate("""nav => {
            const box = nav.getBoundingClientRect()
            return document.documentElement.scrollWidth <= innerWidth &&
                box.top - nav.previousElementSibling.getBoundingClientRect().bottom >= 12 &&
                nav.nextElementSibling.getBoundingClientRect().top - box.bottom >= 16
        }"""), width
    expect(page.locator('h2').last).to_contain_text('Archive')
    page.evaluate("""() => {mu.service=async()=>{throw Error('Offline')}}""")
    page.get_by_role('button',name='Refresh').click()
    expect(page.locator('article h3').first).to_have_text(title)
    expect(page.locator('main')).to_contain_text('Video feed unavailable')
    page.get_by_role('button',name='Tech',exact=True).click()
    expect(page.locator('article h3').first).to_have_text(title)
    assert not errors, errors
    browser.close()
