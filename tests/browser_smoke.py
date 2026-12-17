"""Chromium smoke and interaction tests. Run against python -m http.server 8000."""
import os
import re
from playwright.sync_api import sync_playwright, expect

BASE = os.getenv("PORTFOLIO_URL", "http://127.0.0.1:8000").rstrip("/")
PAGES = ["index.html", "projects/index.html", "projects/autojob.html",
         "projects/chess.html", "projects/knock.html", "projects/ctf.html",
         "lab/index.html", "lab/chess.html", "lab/play-chess.html", "notes/index.html", "notes/bitboards.html",
         "notes/answer-routing.html", "notes/logging-boundaries.html",
         "journey/index.html", "resume.html"]

def run():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        errors = []
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.on("pageerror", lambda err: errors.append(str(err)))
        for route in PAGES:
            response = page.goto(f"{BASE}/{route}", wait_until="load")
            assert response and response.ok, route
            expect(page.locator("h1").first).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), route
            assert page.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(247, 243, 234)", route
        print("Desktop routes and cream palette passed")
        page.goto(f"{BASE}/index.html")
        expect(page.locator("#searchCount")).to_have_text("0 / 4 leaves")
        for _ in range(4):
            page.locator("#searchNext").click()
        expect(page.locator("#searchCount")).to_have_text("3 / 4 leaves")
        expect(page.locator('[data-node="d"]')).to_have_class("tree-node pruned")
        expect(page.locator("#searchNext")).to_be_disabled()
        page.locator("#searchReset").click()
        expect(page.locator("#searchCount")).to_have_text("0 / 4 leaves")
        page.locator('[data-filter="research"]').click()
        expect(page.locator(".feature:visible")).to_have_count(1)
        page.locator('[data-filter="all"]').click()
        expect(page.locator(".feature:visible")).to_have_count(4)
        page.get_by_role("link", name="Explore Chess AI Engine").click()
        expect(page.locator("h1")).to_have_text("Chess AI Engine")
        page.get_by_role("link", name="Bitboard explorer").click()
        expect(page.locator("#tab-bit")).to_have_attribute("aria-selected", "true")
        expect(page.locator("#bitboard button")).to_have_count(64)
        page.locator('[data-bits="fill"]').click()
        expect(page.locator("#hex")).to_have_text("0xFFFFFFFFFFFFFFFF")
        expect(page.locator("#pop")).to_have_text("64 / 64")
        page.locator('[data-bits="clear"]').click()
        expect(page.locator("#hex")).to_have_text("0x0000000000000000")
        page.locator('[data-bit="63"]').click()
        expect(page.locator("#hex")).to_have_text("0x8000000000000000")
        page.goto(f"{BASE}/lab/index.html?experiment=path")
        expect(page.locator("#tab-path")).to_have_attribute("aria-selected", "true")
        expect(page.locator("#pathgrid button")).to_have_count(135)
        page.locator("#clearPath").click()
        for algo in ["astar", "bfs", "dijkstra"]:
            page.locator("#algorithm").select_option(algo)
            page.locator("#runPath").click()
            expect(page.locator("#pathstats")).to_contain_text("Route: 16 steps")
        page.locator("#tab-connect").click()
        expect(page.locator("#c4 button")).to_have_count(42)
        assert page.locator("#c4").bounding_box()["width"] > 100
        expect(page.locator("#c4status")).to_have_text("Your turn. You are yellow.")
        page.locator("#c4 button").nth(3).click()
        expect(page.locator("#c4 .p1")).to_have_count(1)
        expect(page.locator("#c4 .p2")).to_have_count(1)
        page.locator("#c4reset").click()
        expect(page.locator("#c4 .p1, #c4 .p2")).to_have_count(0)
        page.locator("#tab-signal").click()
        page.locator("#interval").fill("8")
        expect(page.locator("#intervalValue")).to_have_text("8 s")
        page.locator("#noise").fill("65")
        expect(page.locator("#noiseValue")).to_have_text("65%")
        page.locator("#tab-route").click()
        for value, expected in [("known", "Deterministic rule"), ("retrieval", "Knowledge retrieval"),
                                ("generation", "Contextual drafting"), ("review", "Human review")]:
            page.locator("#routeQuestion").select_option(value)
            expect(page.locator("#routeType")).to_contain_text(expected)
        page.locator("#tab-route").focus()
        page.keyboard.press("Home")
        expect(page.locator("#tab-bit")).to_have_attribute("aria-selected", "true")
        page.goto(f"{BASE}/lab/chess.html")
        expect(page.locator("#analyzeChess")).to_be_enabled(timeout=20000)
        page.locator("#chessDepth").select_option("2")
        page.locator("#analyzeChess").click()
        expect(page.locator("#chessStatus")).to_have_text("Analysis complete.", timeout=30000)
        expect(page.locator("#chessMoves")).to_have_text("20")
        expect(page.locator("#chessCandidate")).not_to_have_text("—")
        expect(page.locator("#sideResults .side-result")).to_have_count(2)
        expect(page.locator(".analysis-square.chosen")).to_have_count(2)
        page.locator("#chessPosition").select_option("empty")
        page.locator('[data-piece="K"]').click()
        page.locator('#chessBoard [data-square="a1"]').click()
        page.locator('[data-piece="k"]').click()
        page.locator('#chessBoard [data-square="h8"]').click()
        page.locator('[data-piece="Q"]').click()
        page.locator('#chessBoard [data-square="a2"]').click()
        page.locator("#analyzeChess").click()
        expect(page.locator("#chessStatus")).to_have_text("Analysis complete.",timeout=30000)
        expect(page.locator("#favorText")).to_contain_text("White favored")
        page.locator("#fenInput").fill("7k/6Q1/6K1/8/8/8/8/8 b - - 0 1")
        page.locator("#loadFen").click()
        page.locator("#analyzeChess").click()
        expect(page.locator("#chessStatus")).to_have_text("Analysis complete.",timeout=30000)
        expect(page.locator("#chessScore")).to_have_text("White wins")
        expect(page.locator("#sideResults")).to_contain_text("cannot legally move next")
        print("Editable board, FEN, both sides, evaluation and terminal analysis passed")
        page.goto(f"{BASE}/lab/play-chess.html")
        expect(page.locator("#playStatus")).to_have_text("White to move", timeout=20000)
        expect(page.locator("#playLegal")).to_have_text("20")
        expect(page.locator("#playScore")).to_have_text("—")
        expect(page.locator("#playEvalWhite")).to_have_attribute("style", re.compile("width: 50%"))
        expect(page.locator("#playDepth")).to_have_value("5")
        expect(page.locator('#playDepth option[value="8"]')).to_have_count(1)
        page.locator("#playDepth").select_option("3")
        assert page.locator("#playBoard").bounding_box()["width"] >= 500
        expect(page.locator("#playBoard img:visible")).to_have_count(32)
        page.wait_for_function("Array.from(document.querySelectorAll('#playBoard img:not([hidden])')).every(e => e.complete && e.naturalWidth > 0)")
        assert page.locator('[data-square="a1"]').evaluate("(e)=>getComputedStyle(e).backgroundColor") != page.locator('[data-square="h1"]').evaluate("(e)=>getComputedStyle(e).backgroundColor")
        page.locator('[data-square="e2"]').click()
        expect(page.locator('[data-square="e4"]')).to_have_class(re.compile("target"))
        page.locator('[data-square="e5"]').click()
        expect(page.locator("#playHistory li")).to_have_count(0)
        page.locator('[data-square="e4"]').click()
        expect(page.locator("#playHistory li")).to_contain_text("e2e4", timeout=30000)
        expect(page.locator("#playStatus")).to_have_text(re.compile("White to move"), timeout=30000)
        expect(page.locator("#playNodes")).not_to_have_text("—")
        expect(page.locator("#playScore")).not_to_have_text("—")
        assert page.locator("#playEvalWhite").evaluate("(e)=>parseFloat(e.style.width)") >= 0
        assert page.locator("#playEvalWhite").evaluate("(e)=>parseFloat(e.style.width)") <= 100
        page.locator("#undoChess").click()
        expect(page.locator("#playHistory li")).to_have_count(0)
        expect(page.locator("#playScore")).to_have_text("—")
        expect(page.locator("#playEvalWhite")).to_have_attribute("style", re.compile("width: 50%"))
        expect(page.locator("#playLegal")).to_have_text("20")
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
        expect(page.locator("#playHistory li")).to_contain_text("d2d4", timeout=30000)
        expect(page.locator("#playStatus")).to_have_text(re.compile("White to move"), timeout=30000)
        print("Playable chess worker, legal highlights, AI reply and undo passed")
        print("Hero, filters, original WebAssembly Connect Four and chess analysis, and remaining experiments passed")
        for width in [390, 768, 820]:
            page.set_viewport_size({"width": width, "height": 844})
            for route in ["index.html", "projects/index.html", "projects/chess.html",
                          "lab/index.html?experiment=connect", "lab/play-chess.html", "notes/index.html", "journey/index.html"]:
                page.goto(f"{BASE}/{route}")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), (width, route)
            page.goto(f"{BASE}/index.html")
            if width <= 820:
                page.locator("#menu").click()
                expect(page.locator("#navlinks")).to_be_visible()
                page.locator("#navlinks").get_by_role("link", name="Lab", exact=True).click()
                expect(page.locator("h1")).to_have_text("The laboratory.")
        print("Mobile/tablet routes and navigation passed")
        assert page.request.get(f"{BASE}/resume.pdf").ok
        assert not errors, errors
        nojs = browser.new_page(java_script_enabled=False)
        nojs.goto(f"{BASE}/projects/chess.html")
        expect(nojs.locator("h1")).to_have_text("Chess AI Engine")
        expect(nojs.get_by_role("heading", name="Engineering decisions")).to_be_visible()
        browser.close()
        print("Résumé, no-JS content and runtime error checks passed")

if __name__ == "__main__":
    run()
