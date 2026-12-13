"""Optional real-browser checks. Run with:
uv run --with playwright python tests/browser_test.py

Uses the installed Google Chrome; no Playwright browser download is required.
Screenshots are written outside the repository, under /tmp/opencode.
"""

import functools
from pathlib import Path
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent.parent
OUTPUT = Path("/tmp/opencode")
OUTPUT.mkdir(parents=True, exist_ok=True)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def expect(condition, message):
    if not condition:
        raise AssertionError(message)
    print(f"  ✓ {message}")


def no_overflow(page, label):
    expect(
        page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"),
        f"{label}: no horizontal overflow",
    )


def main():
    # Serve beneath a project subpath, like username.github.io/repository/.
    handler = functools.partial(QuietHandler, directory=str(ROOT.parent))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    url = f"http://127.0.0.1:{server.server_port}/{ROOT.name}"
    errors = []
    external = []
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=shutil.which("google-chrome"),
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage"],
        )
        context = browser.new_context(viewport={"width": 1440, "height": 1100}, reduced_motion="reduce")
        context.on("page", lambda page: page.on("pageerror", lambda err: errors.append(str(err))))
        context.on("request", lambda req: external.append(req.url) if not req.url.startswith(url) else None)
        page = context.new_page()
        page.goto(url)
        expect(page.locator("[data-era]").count() == 5, "master router renders five eras")
        no_overflow(page, "desktop home")
        page.screenshot(path=str(OUTPUT / "chronoatlas-desktop.png"), full_page=True)

        # First era: a candid wide result, backtracking, restart, saved progress.
        page.click('[data-era="first"]')
        expect("Later if" not in page.locator(".question-header").inner_text(), "early windows do not refer to modern-only tell labels")
        page.locator("[data-window]").nth(1).click()
        expect("More clues needed" in page.inner_text("main"), "wide early window is not presented as exact")
        page.click('[data-action="back"]')
        expect(page.locator("[data-window]").count() == 3, "previous question restores its choices")
        page.reload()
        expect(page.locator("[data-window]").count() == 3, "progress survives reload")
        page.click('[data-action="restart"]')
        expect(page.locator("[data-era]").count() == 5, "start over resets the trail")

        page.click('[data-era="first"]')
        page.click('[data-view="atlas"]')
        page.click('.brand')
        expect(page.locator('[data-era]').count() == 5, "logo returns from the atlas to a fresh guide")
        page.click('[data-era="first"]')
        page.click('[data-view="guide"]')
        expect(page.locator('[data-era]').count() == 5, "Date a map navigation restarts the guide")

        # Full multi-tier path with independent cross-checks.
        page.click('[data-era="modern"]')
        page.click('[data-chapter="contemporary"]')
        expect(page.locator("[data-group]").count() > 1, "large chapters use landmark subtrees")
        expect(page.locator(".group-option .choice-tells").count() == 5, "every landmark block has visual routing tells")
        cold_war = page.locator('[data-group="2"]')
        expect("A divided Germany alone does NOT" in cold_war.inner_text(), "landmarks explain why a familiar border can persist into a later block")
        expect(cold_war.evaluate("el => { const title = el.querySelector('.group-content > strong').getBoundingClientRect(); const tells = el.querySelector('.choice-tells').getBoundingClientRect(); return tells.y > title.bottom && Math.abs(tells.x - title.x) < 1; }"), "landmark tells align below the title, not in an implicit grid column")
        no_overflow(page, "desktop landmark tells")
        page.screenshot(path=str(OUTPUT / "chronoatlas-landmark-tells.png"), full_page=True)
        cold_war.click()
        early = page.locator('[data-window="w-contemporary-ce1949"]')
        expect("Vietnam NOT yet divided at the 17th parallel" in early.inner_text(), "early Cold War card has an explicit negative tell")
        expect("Germany remains divided" in early.inner_text(), "later comparison does not mistake divided Germany for a cutoff")
        expect("North and South Vietnam separated near the 17th parallel" in page.locator('[data-window="w-contemporary-ce1954"]').inner_text(), "next card supplies the contrasting positive tell")
        no_overflow(page, "desktop window tells")
        page.screenshot(path=str(OUTPUT / "chronoatlas-window-tells.png"), full_page=True)
        page.locator('.choice-navigation [data-group="3"]').click()
        expect(page.locator('[data-window="w-contemporary-ce1975"]').count() == 1, "later comparison crosses a landmark boundary")
        page.reload()
        expect(page.locator('[data-window="w-contemporary-ce1975"]').count() == 1, "comparison choice survives reload")
        page.click('[data-action="back"]')
        expect(page.locator('[data-window="w-contemporary-ce1949"]').count() == 1, "backtracking restores the block before comparison")
        page.locator('.choice-navigation [data-group="1"]').click()
        expect(page.locator('[data-window="w-contemporary-ce1945"]').count() == 1, "earlier comparison crosses a landmark boundary")
        page.click('[data-action="back"]')
        page.click('[data-action="back"]')
        latest = page.locator('[data-group]').last
        latest.click()
        windows = page.evaluate("ChronoData.windows")
        target = next(w for w in windows if w["start"] == 1994)
        # 1994 may be in the penultimate group, so select it through the atlas below.
        page.click('[data-action="restart"]')
        page.click('[data-view="atlas"]')
        page.fill("#atlas-search", "Hong Kong")
        expect(page.locator(".atlas-card").count() > 0, "atlas searches clue text")
        page.select_option("#era-filter", "modern")
        page.select_option("#region-filter", "China")
        page.check("#precision-filter")
        expect(page.locator(".atlas-card").count() > 0, "atlas combines search, era, region, precision")
        page.fill("#atlas-search", "no-such-empire")
        expect(page.locator(".empty-state").count() == 1, "atlas has a clear no-results state")
        page.click('[data-action="clear-filters"]')
        expect(page.locator(".atlas-card").count() == len(windows), "clear filters restores every window")
        page.fill("#atlas-search", "Hong Kong")
        page.click(f'[data-open="{target["id"]}"]')
        expect(page.locator("[data-answer]").count() == 3, "matching window opens a three-way cross-check")
        expect(page.evaluate("document.activeElement.id") == "question-title", "new question receives keyboard focus")
        page.click('[data-answer="after"]')
        # Next question is Macau in 1999; keep the earlier side.
        page.click('[data-answer="before"]')
        expect("1997–1999 CE" in page.inner_text(".result-heading"), "two independent answers produce the expected intersection")
        expect("Within target" in page.inner_text("main"), "result reports precision status")
        page.screenshot(path=str(OUTPUT / "chronoatlas-result.png"), full_page=True)
        no_overflow(page, "desktop result")
        share = page.locator('[data-action="copy"]').get_attribute("data-url")
        shared = context.new_page()
        shared.goto(share)
        expect("1997–1999 CE" in shared.inner_text(".result-heading"), "share URL restores candidate and answers")
        expect(shared.locator(".evidence-list li").count() == len(target["clues"]) + 2, "shared result preserves the evidence trail")
        shared.click('[data-action="restart"]')
        shared.reload()
        expect(shared.locator('[data-era]').count() == 5, "restart from a shared result survives reload")
        page.evaluate("Object.defineProperty(navigator, 'clipboard', {value: undefined, configurable: true})")
        page.click('[data-action="copy"]')
        expect(page.locator('#share-fallback input').input_value() == share, "clipboard fallback provides the shareable link")

        # Optional map aid: local, on-demand, and independent of dating state.
        map_requests = []
        page.on("request", lambda req: map_requests.append(req.url) if "/assets/maps/rome-" in req.url else None)
        page.goto(f"{url}/#result/w-rome-ce395")
        panel = page.locator(".visual-aid")
        expect(panel.count() == 1, "Rome result offers one optional comparison panel")
        expect(panel.get_attribute("open") is None, "visual aid starts collapsed")
        expect(not map_requests, "collapsed panel requests no maps")
        before_aid = page.evaluate("localStorage.getItem('chronoatlas-v1')")
        before_link = page.locator('[data-action="copy"]').get_attribute("data-url")
        panel.locator("summary").focus()
        page.keyboard.press("Enter")
        page.wait_for_function("document.querySelector('.visual-snapshot:not([hidden]) img').naturalWidth > 0")
        expect(len(map_requests) == 1 and "rome-200.svg" in map_requests[0], "opening panel loads only the selected local SVG")
        expect(panel.locator('[data-visual-year="200"]').get_attribute("aria-pressed") == "true", "initial year is explicitly selected")
        for year in [400, 500]:
            panel.locator(f'[data-visual-year="{year}"]').focus()
            page.keyboard.press("Enter")
            page.wait_for_function("document.querySelector('.visual-snapshot:not([hidden]) img').naturalWidth > 0")
            expect(panel.locator(f'[data-snapshot="{year}"]').is_visible(), f"keyboard selects {year} CE map")
        expect(panel.locator(".visual-snapshot:visible").count() == 1, "only one reference snapshot is visible")
        expect(page.evaluate("localStorage.getItem('chronoatlas-v1')") == before_aid, "map comparisons do not alter saved dating answers")
        expect(page.locator('[data-action="copy"]').get_attribute("data-url") == before_link, "map comparisons do not alter result or share link")
        no_overflow(page, "desktop Roman map aid")
        panel.screenshot(path=str(OUTPUT / "chronoatlas-rome-map.png"))
        for width in [320, 375, 768, 1024]:
            page.set_viewport_size({"width": width, "height": 900})
            no_overflow(page, f"{width}px Roman map aid")
            expect(panel.locator('[data-snapshot="500"] img').is_visible(), f"{width}px map remains visible")
            if width == 375:
                panel.screenshot(path=str(OUTPUT / "chronoatlas-rome-mobile.png"))
        page.set_viewport_size({"width": 1440, "height": 1100})
        page.click('[data-action="back"]')
        expect(page.locator('.visual-aid').count() == 0, "unrelated guide routes do not acquire map panels")
        page.click('[data-era="medieval"]')
        page.click('[data-chapter="rome"]')
        expect(page.locator('.visual-aid').count() == 1, "Rome landmark choices offer the pilot")
        page.click('[data-group="0"]')
        expect(page.locator('.visual-aid').count() == 1, "Rome window choices keep a single map panel")
        page.goto(f"{url}/#atlas")
        page.fill('#atlas-search', 'Rome')
        expect(page.locator('.visual-aid').count() == 1, "Rome atlas search offers comparison without duplicating it per card")
        page.fill('#atlas-search', 'no-such-empire')
        expect(page.locator('.visual-aid').count() == 0, "atlas removes aid when no Rome windows match")

        # Every window must be reachable and skip paths must terminate.
        all_ids = [w["id"] for w in windows]
        for window_id in all_ids:
            page.goto(f"{url}/#result/{window_id}")
            if page.locator('[data-action="continue"]').count():
                page.click('[data-action="continue"]')
                steps = 0
                while page.locator('[data-answer="skip"]').count():
                    page.click('[data-answer="skip"]')
                    steps += 1
                    if steps > 20:
                        raise AssertionError(f"Non-terminating window {window_id}")
            expect_result = page.locator(".result-heading").count() == 1
            if not expect_result:
                raise AssertionError(f"Missing result for {window_id}")
        expect(True, f"all {len(windows)} windows render; every skip path terminates")

        # User-provided fragments and searches must not inject markup.
        page.goto(f"{url}/#result/not-a-window")
        expect(page.locator("main").inner_text() != "", "invalid shared fragment leaves a usable page")
        page.goto(f"{url}/#atlas")
        page.fill("#atlas-search", '<img src=x onerror="throw 123">')
        expect(page.locator("#atlas-results img").count() == 0, "search text is escaped")

        # Device and keyboard checks.
        for width in [320, 375, 768, 1024]:
            page.set_viewport_size({"width": width, "height": 900})
            page.goto(f"{url}/#guide")
            if page.locator('[data-action="restart"]').count():
                page.locator('[data-action="restart"]').first.click()
            no_overflow(page, f"{width}px guide")
            if width == 375:
                page.screenshot(path=str(OUTPUT / "chronoatlas-mobile.png"), full_page=True)
            page.click('[data-era="modern"]')
            page.click('[data-chapter="contemporary"]')
            no_overflow(page, f"{width}px landmark tells")
            page.click('[data-group="2"]')
            no_overflow(page, f"{width}px window tells and comparison navigation")
            expect(page.locator('[data-window="w-contemporary-ce1949"] .later-tell').is_visible(), f"{width}px later tell stays visible")
            if width == 375:
                page.screenshot(path=str(OUTPUT / "chronoatlas-mobile-tells.png"), full_page=True)
            page.goto(f"{url}/#atlas")
            no_overflow(page, f"{width}px atlas")
            page.goto(f"{url}/#about")
            no_overflow(page, f"{width}px field notes")
            page.goto(share)
            no_overflow(page, f"{width}px result")
        page.goto(url)
        page.keyboard.press("Tab")
        expect(page.evaluate("document.activeElement.className") == "skip-link", "skip link is first keyboard stop")
        expect(page.locator('[aria-current="page"]').count() == 1, "navigation marks the current page")

        file_page = context.new_page()
        file_page.goto(ROOT.joinpath("index.html").as_uri())
        file_page.click('[data-era="first"]')
        file_page.click('[data-window]:first-child')
        expect(file_page.locator('.result-heading').count() == 1, "guide works when index.html is opened directly")
        file_page.goto(ROOT.joinpath("index.html").as_uri() + "#result/w-rome-ce395")
        file_page.locator('.visual-aid summary').click()
        file_page.wait_for_function("document.querySelector('.visual-snapshot:not([hidden]) img').naturalWidth > 0")
        expect(file_page.locator('.visual-snapshot:visible img').get_attribute('src').endswith('rome-200.svg'), "map SVG works directly from file without fetch")

        # Storage-blocked environments should still be fully functional.
        no_storage = browser.new_context(viewport={"width": 375, "height": 800})
        no_storage.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });")
        offline_page = no_storage.new_page()
        offline_page.on("pageerror", lambda err: errors.append(str(err)))
        offline_page.goto(url)
        expect(offline_page.locator('[data-era]').count() == 5, "blocked local storage does not break the guide")
        offline_page.click('[data-era="first"]')
        offline_page.click('[data-window]:first-child')
        expect(offline_page.locator('.result-heading').count() == 1, "guide completes without persistent storage")

        external = [u for u in external if not u.startswith("file://")]
        expect(not external, f"no third-party network requests ({len(external)} observed)")
        expect(not errors, f"no browser JavaScript errors ({len(errors)} observed)")
        browser.close()
    server.shutdown()
    print(f"Screenshots: {OUTPUT}/chronoatlas-{{desktop,mobile,result}}.png")


if __name__ == "__main__":
    main()
