import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = b.new_page(viewport={"width":320,"height":700})
    p.add_init_script("""window.mu={store:{get:async k=>localStorage[k],set:async(k,v)=>localStorage[k]=v},
    service:async(s,m,q)=>{
    if(s==='web' && m==='Jobs'){
      if(window.offline||q.role==='Offline')throw Error()
      const rows=['Platform','Data','Cloud'].map(title=>({company:'Example',location:q.location,title:title+' '+q.role,url:'https://example.org/'+title}))
      return {checked:new Date().toISOString(),boards:2,total:3,items:[...rows,rows[0],{company:'X',title:'Bad',url:'javascript:void(0)'}]}
    }
    return {items:[{title:'Golang team expands <script>',url:'https://example.org/a'},
    {title:'Golang team expands <script>',url:'https://example.org/b'},
    {title:'Golang funding',url:'javascript:void(0)'} ]}}}""")
    p.goto((Path(__file__).parent/'apps/radar/index.html').resolve().as_uri())
    def click(name):
        p.get_by_role('button',name=name,exact=True).first.click(timeout=3000)
    expect(p.locator('article')).to_have_count(3)
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    expect(p.locator('#status')).to_contain_text('2 boards checked')
    expect(p.locator('#status')).to_contain_text('Last successful scan:')
    link=p.locator('footer a').first
    expect(link).to_have_attribute('href','https://example.org/Platform')
    p.evaluate("() => {mu.openJob=async url=>{window.opened=url;return true}}")
    link.click()
    assert p.evaluate('window.opened')=='https://example.org/Platform'
    assert len(b.contexts[0].pages)==1
    p.evaluate("() => {mu.openJob=async()=>{throw Error('Expired')}}")
    link.click()
    expect(p.locator('details[open] input')).to_have_value('https://example.org/Platform')
    p.locator('#titles').fill('Product, CTO')
    p.locator('#places').fill('Remote, UK')
    click('Find roles')
    expect(p.locator('article').first).to_contain_text('Remote, UK')
    click('Save')
    click('Dismiss')
    expect(p.locator('article')).to_have_count(2)
    click('Restore dismissed')
    click('Signals')
    expect(p.locator('article')).to_have_count(1)
    assert not p.locator('article script').count()
    click('Save')
    p.reload()
    expect(p.locator('#titles')).to_have_value('Product, CTO')
    expect(p.locator('article')).to_have_count(3)
    p.evaluate('window.offline=true')
    click('Find roles')
    expect(p.locator('#status')).to_contain_text('Showing saved results')
    p.locator('#titles').fill('Offline')
    click('Find roles')
    expect(p.locator('#status')).to_contain_text('unavailable')
    expect(p.locator('article')).to_have_count(0)
    click('Saved')
    expect(p.locator('article')).to_have_count(2)
    click('Unsave')
    expect(p.locator('article')).to_have_count(1)
    b.close()
