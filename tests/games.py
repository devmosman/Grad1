"""Play the four games offline under /Grad1/: taps, keys, dragging, mistakes, sound, mute and reduced motion."""
import json
import sys
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from v13 import ROOT, Pages

shots = Path(sys.argv[1]) if len(sys.argv) > 1 else None
WORDS = dict((w, p) for w, p, _ in json.loads(__import__('subprocess').check_output(
    ['node', '--input-type=module', '-e', "import {WORDS} from './games.mjs';console.log(JSON.stringify(WORDS))"], cwd=ROOT)))


def capture(page, name):
    if shots:
        shots.mkdir(exist_ok=True, parents=True)
        page.wait_for_timeout(1500)
        page.screenshot(path=shots / f'{name}.png', full_page=True)


def widths(page, name):
    for width in (320, 360, 390, 768, 1440, 390):
        page.set_viewport_size({'width': width, 'height': 860})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (name, width)


def drag(page, piece, goal):
    piece.scroll_into_view_if_needed()
    a, b = piece.bounding_box(), goal.bounding_box()
    page.mouse.move(a['x'] + a['width'] / 2, a['y'] + a['height'] / 2)
    page.mouse.down()
    page.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2, steps=6)
    page.mouse.up()


def train(page, n, miss):
    word = page.locator('.wordCard').text_content()
    if n == 0:
        assert page.locator('.wordCard').is_visible()          # no Arabic voice here, so the word is shown
    parts = WORDS[word]
    wagon = lambda p: page.locator(f'.wagon[data-part="{p}"]')
    if miss:
        wagon(parts[1]).tap()
        assert page.locator('.coupled').count() == 0 and page.locator('.retry').count() == 1
    for j, p in enumerate(parts):
        if n == 1:
            drag(page, wagon(p), page.locator('.rails'))
        elif n == 2:
            wagon(p).press('Enter')
        else:
            wagon(p).tap()
        assert page.locator('.coupled').count() == j + 1
        if n == 0 and j == 0:
            widths(page, 'train'); capture(page, 'train')
    assert page.locator('.coupled').all_text_contents() == parts


def market(page, n, miss):
    a, b = [int(x) for x in page.inner_text('.sum').replace('= ?', '').split('+')]
    assert page.locator('.unit').count() == a + b
    for j in range(10):
        u = page.locator('.unit:not(.used)').first
        if n == 1 and j < 3:
            drag(page, u, page.locator('.crate'))
        elif n == 2:
            u.press('Enter')
        else:
            u.tap()
        assert page.locator('.unit.used').count() == j + 1
    assert page.locator('.closed').count() == 1 and page.locator('.unit.left').count() == a + b - 10
    if n == 0:
        widths(page, 'market'); capture(page, 'market')
    if miss:
        page.locator(f'[data-total]:not([data-total="{a+b}"])').first.tap()
        assert page.locator('.pondnext').is_hidden()
    page.tap(f'[data-total="{a+b}"]')
    assert page.inner_text('.sum') == f'{a} + {b} = 10 + {a+b-10} = {a+b}'


def homes(page, n, miss):
    name = page.locator('.animal b').inner_text()
    home = page.evaluate("async name=>(await import('./games.mjs')).ANIMALS.find(a=>a.en===name).home", name)
    assert page.evaluate("[...document.querySelectorAll('.play img')].every(i=>i.complete&&i.naturalWidth)") or n
    if n == 0:
        widths(page, 'homes'); capture(page, 'homes')
    if miss:
        page.locator(f'.place:not([data-home="{home}"])').first.tap()
        assert page.locator('.pondnext').is_hidden()
    goal = page.locator(f'.place[data-home="{home}"]')
    if n == 1:
        drag(page, page.locator('.animal'), goal)
    elif n == 2:
        goal.press('Enter')
    else:
        goal.tap()
    assert page.locator('.whyEn').count() == 1


def stories(page, n, miss):
    take = page.locator('.scenery.take').count() == 1
    op, other = ('-', '+') if take else ('+', '-')
    text = page.inner_text('.tale [lang=en]')
    assert text.endswith('?') and '=' not in text
    if miss:
        page.tap(f'[data-op="{other}"]')
        assert page.locator('.results').is_hidden()
    page.tap(f'[data-op="{op}"]')
    nums = [int(x) for x in page.inner_text('.sum').replace('= ?', '').replace('−', '+').split('+')]
    answer = nums[0] - nums[1] if take else sum(nums)
    assert page.locator('.heap i:not(.gone)').count() == answer
    page.tap(f'[data-total="{answer}"]')
    assert page.locator('.solution li').count() >= 2
    assert page.locator('.solution .countboard i[class^=set]').count() == answer
    if n == 0:
        widths(page, 'stories')
    if n < 3:
        capture(page, f'stories{n}')


def play(page, view, subject, one_round):
    page.goto(base + subject + '.html#games')
    page.reload()
    page.tap(f'[data-go={view}]')
    page.wait_for_selector('.playStart')
    page.evaluate("""()=>{ window.starts=0;
      for(const C of [OscillatorNode,AudioBufferSourceNode]){const f=C.prototype.start;C.prototype.start=function(...a){starts++;return f.apply(this,a);};} }""")
    if not page.evaluate('S.sound'):
        page.tap('.playSound')                   # an earlier game left this subject muted
    before = page.evaluate('[S.stars,JSON.stringify(S.mastered),JSON.stringify(S.mistakes)]')
    for motion in ('no-preference', 'reduce'):
        page.emulate_media(reduced_motion=motion)
        page.tap('.playStart')
        for n in range(5):
            if motion == 'reduce' and n == 0:
                page.tap('.playSound'); page.evaluate('starts=0')
            count = page.evaluate('starts')
            one_round(page, n, n == 3)
            assert (page.evaluate('starts') > count) == (motion != 'reduce'), (view, motion)
            if motion == 'reduce':
                assert page.evaluate("document.querySelector('.play').getAnimations({subtree:true}).filter(a=>a.playState==='running').length") == 0
            page.tap('.pondnext')
        assert page.evaluate(f'S.best.{view}') == 4
        page.tap('.playAgain')
    assert page.evaluate('[S.stars,JSON.stringify(S.mastered),JSON.stringify(S.mistakes)]') == [before[0] + 8, before[1], before[2]]
    page.reload()
    page.wait_for_selector('.playStart')
    assert page.evaluate(f'S.best.{view}') == 4 and not page.evaluate('S.sound')
    print(view, 'OK')


def solution(page):
    page.goto(base + 'math.html')
    page.wait_for_selector('.tile')
    page.evaluate("S.sound=false;S.autoRead=false;startQuiz({title:'t',list:[QUESTIONS[77]]})")
    page.wait_for_selector('.walk')
    assert not page.evaluate("document.querySelector('.walk').open")
    page.locator('.opt', has_text='15').click()
    assert page.evaluate("document.querySelector('.walk').open")
    page.tap('.walkplay')
    first = page.inner_text('.walk strong')
    page.wait_for_function("t=>document.querySelector('.walk strong').textContent!==t", arg=first, timeout=15000)
    page.tap('.walkbuttons button:first-child')
    assert page.inner_text('.walk strong') == first and '▶' in page.inner_text('.walkplay')
    page.tap('.walkplay')
    page.click('#next')                          # leaving mid-play must be silent and error-free
    page.wait_for_timeout(5000)
    print('Worked solution opens after a mistake, autoplays and stops OK')


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Pages, directory=str(ROOT))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/Grad1/'
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        page = browser.new_page(has_touch=True, viewport={'width': 390, 'height': 860})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(base + 'math.html')
        page.wait_for_function('!!navigator.serviceWorker.controller', timeout=90000)
        page.context.set_offline(True)
        for view, subject, one in (('train', 'arabic', train), ('market', 'math', market), ('homes', 'science', homes), ('stories', 'math', stories)):
            play(page, view, subject, one)
        solution(page)
        assert not errors, errors
        browser.close()
        server.shutdown()
