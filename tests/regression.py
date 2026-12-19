"""Run with python tests/regression.py after installing Playwright and Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_subject(page, base, subject, count):
    page.goto(base + subject + ".html")
    assert page.evaluate("QUESTIONS.length") == count
    for screen in ["learn", "games", "exam"]:
        page.click(f'nav [data-go="{screen}"]')
        page.wait_for_url(base + subject + ".html#" + screen)
    page.click('[data-act="fullexam"]')
    page.wait_for_url(base + subject + ".html#quiz")
    for index in range(count):
        assert page.evaluate("ctx.i") == index
        page.evaluate("Promise.all([...document.images].map(i => i.decode()))")
        zone = page.evaluate("ctx.list[ctx.i].spot?.zone")
        if zone:
            box = page.locator('[data-act="spot"] img').first
            box.scroll_into_view_if_needed()
            rect = box.bounding_box()
            page.mouse.click(rect["x"] + rect["width"] * (zone[0] + zone[2]) / 2,
                             rect["y"] + rect["height"] * (zone[1] + zone[3]) / 2)
        else:
            choices = page.evaluate("[].concat(ctx.list[ctx.i].a).map(a => ctx.opts.indexOf(a))")
            for choice in choices:
                assert choice >= 0
                page.locator(f'[data-act="answer"][data-j="{choice}"]').click()
        assert page.evaluate("S.stars") == 0
        page.click("#next")
    page.wait_for_url(base + subject + ".html#result")
    assert page.locator(".word").first.inner_text() == f"{count} / {count}"
    page.goto(base + subject + ".html#parent")
    page.reload()
    assert page.evaluate("[S.stars, S.mastered.length, S.history[0].score]") == [count] * 3
    print(subject, count, "passed")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=which("chromium"))
            page = browser.new_page(viewport={"width": 390, "height": 844})
            page.set_default_timeout(5000)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(base)
            for subject, count in [("science", 55), ("citizenship", 46)]:
                check_subject(page, base, subject, count)
            assert not errors, errors
            browser.close()
        server.shutdown()
