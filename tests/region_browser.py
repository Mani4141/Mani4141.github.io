from playwright.sync_api import sync_playwright, expect
BASE="http://127.0.0.1:8000"
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":1440,"height":900})
    errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(BASE+"/lab/regions.html")
    expect(page.locator("html")).to_have_class("pewter-sprites",timeout=15000)
    assert "tileset.png" in page.locator(".region-art.coin").first.evaluate("(e)=>getComputedStyle(e).backgroundImage")
    expect(page.locator("#regionGrid .region-cell")).to_have_count(448)
    assert page.locator("#regionGrid button").count()==0
    def outside():
        return page.locator("#regionGrid .region-cell").evaluate_all("""cells=>cells.filter(c=>!(+c.dataset.x>=11&&+c.dataset.x<=19&&+c.dataset.y>=5&&+c.dataset.y<=10)).map(c=>c.innerHTML)""")
    def inside():
        return page.locator("#regionGrid .region-cell").evaluate_all("""cells=>cells.filter(c=>+c.dataset.x>=11&&+c.dataset.x<=19&&+c.dataset.y>=5&&+c.dataset.y<=10).flatMap(c=>[...c.querySelectorAll('.region-art')].map(a=>a.className.split(' ')[1])).sort()""")
    def support():
        return page.locator("#regionGrid .region-cell").evaluate_all("""cells=>cells.filter(c=>c.querySelector('.coin,.fruit,.slime,.ultra')).every(c=>{const next=cells[(+c.dataset.y+1)*28+(+c.dataset.x)];return !c.querySelector('.grass,.half,.stone,.question')&&next&&next.querySelector('.grass,.half,.stone')})""")
    expect(page.locator("#regionTileCount")).to_have_text("5 platform tiles, 0 coins, 0 apples, 0 enemies")
    assert inside()==["half"]*5
    before=outside()
    assert support()
    page.locator("#regionNext").click()
    expected=sorted(["half"]*10+["coin"]*3+["fruit"]*2+["slime","ultra"])
    assert inside()==expected
    expect(page.locator("#regionChatLog")).to_contain_text("two platforms, 3 coins, 2 apples and 2 slime enemies")
    expect(page.locator("#regionTrace")).to_contain_text("12 changes")
    assert outside()==before and support()
    page.locator("#regionNext").click()
    expect(page.locator("#regionContext")).to_have_text("BOX 2")
    expect(page.locator("#regionChatLog")).to_contain_text("10 platform tiles, 3 coins, 2 apples, 2 enemies")
    expect(page.locator(".pewter-outline.previous")).to_have_count(1)
    page.locator("#regionNext").click()
    expect(page.locator("#regionChatLog")).to_contain_text("5 manual platform placements and 12 chat-driven changes")
    expect(page.locator("#regionTrace")).to_contain_text("17 events")
    page.locator('[data-step="1"]').click()
    assert inside()==expected and support()
    page.locator("#regionReset").click()
    assert inside()==["half"]*5
    page.locator('[data-step="3"]').click()
    expect(page.locator("#regionTrace")).to_contain_text("17 events")
    assert inside()==expected and outside()==before and support()
    for width in [390,768,1440]:
        page.set_viewport_size({"width":width,"height":844})
        for route in ["lab/regions.html","projects/pewter.html","index.html","lab/index.html","projects/index.html"]:
            page.goto(BASE+"/"+route)
            expect(page.locator("h1").first).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),(width,route)
    assert not errors,errors
    browser.close()
print("Guided Pewter: local sprites, multi-layer snapshots, bounded platform and object placement, supported objects, cross-box history, replay consistency and responsive routes passed.")
