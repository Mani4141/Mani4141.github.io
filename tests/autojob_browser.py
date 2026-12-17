from playwright.sync_api import sync_playwright, expect
BASE="http://127.0.0.1:8000"
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":1440,"height":900})
    errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(BASE+"/lab/autojob.html")
    expect(page.locator("#ajContent tbody tr")).to_have_count(4)
    expect(page.locator("#ajContent")).to_contain_text("75%")
    expect(page.locator("#ajContent")).to_contain_text("Experience requirement")
    expect(page.locator("#ajContent")).to_contain_text("Explicit eligibility restriction")
    page.locator("#ajNext").click()
    for route in ["Approved fact","Deterministic rule","Retrieve + draft","Human review"]:
        expect(page.locator("#ajContent")).to_contain_text(route)
    page.locator("#ajNext").click()
    expect(page.locator(".aj-evidence-selected")).to_contain_text("E01")
    expect(page.locator(".aj-draft")).to_contain_text("integration tests")
    page.locator("#ajNext").click()
    expect(page.locator(".aj-review")).to_contain_text("3 of 4 fields prepared and verified")
    expect(page.locator("#ajSideState")).to_contain_text("not submitted")
    page.locator("#ajReset").click()
    expect(page.locator("#ajContent")).to_contain_text("Discovery queue")
    page.locator('[data-aj-step="3"]').click()
    expect(page.locator("#ajTrace")).to_contain_text("review required")
    for width in [390,768,1440]:
        page.set_viewport_size({"width":width,"height":844})
        for route in ["lab/autojob.html","projects/autojob.html","index.html","lab/index.html","notes/answer-routing.html"]:
            page.goto(BASE+"/"+route)
            expect(page.locator("h1").first).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),(width,route)
        page.goto(BASE+"/lab/autojob.html")
        for n in range(4):
            page.locator(f'[data-aj-step="{n}"]').click()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),(width,n)
    assert not errors,errors
    browser.close()
print("AutoJob guided example: screening, coverage, routes, evidence, readback, review gate, replay and responsive layout passed.")
