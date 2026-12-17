from pathlib import Path
from playwright.sync_api import sync_playwright,expect
out=Path("/tmp/portfolio-preview");out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width,height,label in [(1440,1000,"desktop"),(390,844,"mobile")]:
        page=browser.new_page(viewport={"width":width,"height":height},device_scale_factor=1)
        for route,name in [("index.html","home"),("lab/play-chess.html","chess"),("lab/index.html?experiment=connect","connect"),("projects/chess.html","case-study")]:
            page.goto("http://127.0.0.1:8000/"+route)
            if name=="chess":
                expect(page.locator("#playStatus")).to_have_text("White to move",timeout=20000)
                page.locator('[data-square="e2"]').click()
                page.wait_for_function("Array.from(document.querySelectorAll('#playBoard img:not([hidden])')).every(e => e.complete && e.naturalWidth > 0)")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),(label,name)
            page.screenshot(path=str(out/f"{label}-{name}.png"),full_page=True,animations="disabled")
        page.close()
    browser.close()
print("Desktop and mobile screenshots captured")
