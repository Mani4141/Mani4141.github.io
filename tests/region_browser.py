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
    expect(page.locator("#regionTileCount")).to_have_text("4 terrain blocks inside")
    expect(page.locator(".region-art.question")).to_have_count(4)
    def outside():
        return page.locator("#regionGrid .region-cell").evaluate_all("""cells=>cells.filter(c=>!(+c.dataset.x>=11&&+c.dataset.x<=19&&+c.dataset.y>=5&&+c.dataset.y<=10)).map(c=>c.innerHTML)""")
    before=outside()
    page.locator("#regionNext").click()
    expect(page.locator(".region-art.question")).to_have_count(54)
    expect(page.locator("#regionChatLog")).to_contain_text("50 previously empty cells")
    assert outside()==before
    page.locator("#regionNext").click()
    expect(page.locator("#regionContext")).to_have_text("BOX 2")
    expect(page.locator("#regionChatLog")).to_contain_text("54 terrain blocks")
    expect(page.locator(".pewter-outline.previous")).to_have_count(1)
    page.locator("#regionNext").click()
    expect(page.locator("#regionChatLog")).to_contain_text("4 manual placements and 50 fill changes")
    expect(page.locator("#regionTrace")).to_contain_text("54 events")
    page.locator('[data-step="1"]').click()
    expect(page.locator(".region-art.question")).to_have_count(54)
    page.locator("#regionReset").click()
    expect(page.locator(".region-art.question")).to_have_count(4)
    page.locator('[data-step="3"]').click()
    expect(page.locator("#regionTrace")).to_contain_text("54 events")
    assert outside()==before
    # Decorative collectibles and enemies stand on terrain/platforms, not arbitrary cells.
    assert page.locator("#regionGrid .region-cell").evaluate_all("""cells=>cells.filter(c=>c.querySelector('.coin,.fruit,.slime,.ultra')).every(c=>{const next=cells[(+c.dataset.y+1)*28+(+c.dataset.x)];return next&&next.querySelector('.grass,.half,.stone')})""")
    for width in [390,768,1440]:
        page.set_viewport_size({"width":width,"height":844})
        for route in ["lab/regions.html","projects/pewter.html","index.html","lab/index.html","projects/index.html"]:
            page.goto(BASE+"/"+route)
            expect(page.locator("h1").first).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),(width,route)
    assert not errors,errors
    browser.close()
print("Guided Pewter: local sprites, snapshots, bounded fill, cross-box history, reset/jump consistency, supported decoration and responsive routes passed.")
