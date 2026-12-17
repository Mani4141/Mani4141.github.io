from playwright.sync_api import sync_playwright,expect
from pathlib import Path
BASE="http://127.0.0.1:8000"
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={"width":1440,"height":900},accept_downloads=True)
    errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(BASE+"/lab/logger.html")
    expect(page.locator("#logTotal")).to_have_text("7",timeout=20000)
    page.locator("#logClear").click()
    expect(page.locator("#logTotal")).to_have_text("0")
    page.locator("#logBurst").click()
    expect(page.locator("#logTotal")).to_have_text("500")
    expect(page.locator("#logRetained")).to_have_text("100 / 100")
    expect(page.locator("#logEvicted")).to_have_text("400")
    page.locator("#logPause").click();page.locator('[data-log-level="2"]').click()
    expect(page.locator("#logTotal")).to_have_text("500")
    page.locator("#logPause").click();expect(page.locator("#logTotal")).to_have_text("501")
    page.locator("#logFilterChannel").fill("game")
    page.locator("#logSeverity").select_option("3")
    expect(page.locator("#logRows tr")).to_have_count(1)
    expect(page.locator("#logRows")).to_contain_text("Player made a move")
    with page.expect_download() as dl:page.locator("#logDownload").click()
    assert "Player made a move" in Path(dl.value.path()).read_text()
    page.locator("#logSearch").fill("NO MATCH")
    expect(page.locator("#logVisible")).to_have_text("0")
    for width in [390,768,1440]:
        page.set_viewport_size({"width":width,"height":844})
        for route in ["lab/logger.html","projects/logger.html","index.html","lab/index.html","projects/index.html"]:
            page.goto(BASE+"/"+route)
            expect(page.locator("h1").first).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),(width,route)
    assert not errors,errors
    browser.close()
print("Logger browser: retention, pause/resume, filters, download and responsive routes passed.")
