"""Validate deployed bytes and a real browser chess turn."""
import time,re
from playwright.sync_api import sync_playwright, expect
BASE="https://mani4141.github.io"
VERSION="chess-eval-r1"
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={"width":1440,"height":900})
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    for attempt in range(18):
        try:
            response=page.goto(f"{BASE}/lab/play-chess.html?build={VERSION}&attempt={attempt}",wait_until="load",timeout=15000)
            if response and response.ok and page.locator('meta[name="portfolio-chess-build"]').get_attribute("content",timeout=2000)==VERSION:break
        except Exception as e:
            print("Deployment not ready:",str(e)[:160])
        time.sleep(10)
    else:raise RuntimeError("Expected public release not observed")
    for path in ["assets/chess-play.js","assets/chess-play-worker.js","assets/native-engine.js"]:
        r=page.request.get(f"{BASE}/{path}?v={VERSION}")
        assert r.ok,(path,r.status)
        assert "html" not in r.headers.get("content-type",""),(path,r.headers)
        print(path,r.status,len(r.body()))
    expect(page.locator("#playStatus")).to_have_text("White to move",timeout=30000)
    expect(page.locator("#playLegal")).to_have_text("20")
    expect(page.locator("#playScore")).to_have_text("—")
    expect(page.locator("#playEvalWhite")).to_have_attribute("style", re.compile("width: 50%"))
    expect(page.locator("#playDepth")).to_have_value("5")
    expect(page.locator('#playDepth option[value="8"]')).to_have_count(1)
    page.locator("#playDepth").select_option("3")
    page.locator('[data-square="e2"]').click()
    expect(page.locator('[data-square="e4"]')).to_have_class(re.compile("target"))
    page.locator('[data-square="e4"]').click()
    expect(page.locator("#playHistory li")).to_contain_text("e2e4",timeout=30000)
    expect(page.locator("#playStatus")).to_contain_text("White to move",timeout=30000)
    expect(page.locator("#playScore")).not_to_have_text("—")
    assert page.locator("#playEvalWhite").evaluate("(e)=>parseFloat(e.style.width)") >= 0
    assert page.locator("#playEvalWhite").evaluate("(e)=>parseFloat(e.style.width)") <= 100
    page.locator("#newGame").click()
    expect(page.locator("#playStatus")).to_have_text("White to move")
    source=page.locator('[data-square="d2"]')
    target=page.locator('[data-square="d4"]')
    source.scroll_into_view_if_needed()
    a=source.bounding_box()
    b=target.bounding_box()
    page.mouse.move(a["x"]+a["width"]/2,a["y"]+a["height"]/2)
    page.mouse.down()
    page.mouse.move(b["x"]+b["width"]/2,b["y"]+b["height"]/2,steps=8)
    expect(page.locator(".chess-drag-piece")).to_have_count(1)
    expect(source.locator("img")).to_be_hidden()
    assert page.locator(".chess-drag-piece").evaluate("(e)=>getComputedStyle(e).opacity")=="1"
    assert source.evaluate("(e)=>getComputedStyle(e).boxShadow")=="none"
    page.mouse.up()
    expect(page.locator(".chess-drag-piece")).to_have_count(0)
    expect(page.locator("#playHistory li")).to_contain_text("d2d4",timeout=30000)
    expect(page.locator("#playStatus")).to_contain_text("White to move",timeout=30000)
    assert not errors,errors
    print("PUBLIC CHESS PASSED: live deployment, correct assets, click, drag, AI replies.")
    browser.close()
