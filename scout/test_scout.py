import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = b.new_page(viewport={"width":320,"height":700})
    p.add_init_script("""window.mu={store:{get:async k=>localStorage[k],set:async(k,v)=>localStorage[k]=v},
    service:async()=>({items:[{title:'Golang team expands <script>',url:'https://example.org/a'},
    {title:'Golang team expands <script>',url:'https://example.org/b'},
    {title:'Golang funding',url:'javascript:void(0)'}]})}""")
    p.goto((Path(__file__).parent/'apps/radar/index.html').resolve().as_uri())
    def click(name):
        p.get_by_role('button',name=name,exact=True).first.click(timeout=3000)
    expect(p.locator('article')).to_have_count(3)
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    click('Save')
    click('Dismiss')
    expect(p.locator('article')).to_have_count(2)
    click('Restore dismissed')
    click('Signals')
    expect(p.locator('article')).to_have_count(1)
    assert not p.locator('article script').count()
    click('Save')
    p.reload()
    click('Saved')
    expect(p.locator('article')).to_have_count(2)
    click('Unsave')
    expect(p.locator('article')).to_have_count(1)
    b.close()
