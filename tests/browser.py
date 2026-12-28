"""End-to-end check of all five subjects in Chromium.

    python -B tests/browser.py            # everything
    python -B tests/browser.py --batch    # dispatch repetitive answer buttons within Chromium
    python -B tests/browser.py math       # one subject (math, english, arabic, science, citizenship)
    python -B tests/browser.py --shots DIR  # also save screenshots

Needs: python -m pip install playwright ; python -m playwright install chromium
Every sheet question is answered once correctly (full exam) and once wrongly, each game is played,
and the app is reopened offline. Answers are compared with the JSON sources / an independent key.
"""
import asyncio, json, re, sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = Path(sys.argv[sys.argv.index('--shots') + 1]) if '--shots' in sys.argv else None
ONLY = [a for a in sys.argv[1:] if a in ('math', 'english', 'arabic', 'science', 'citizenship')]
T, F = 'True', 'False'
# answer keys typed from the school sheets, independent of the data files
KEYS = {
 'citizenship': ['continent','peak','low','rain','cold','country','neighbors','government','desert','share',
  'gifts','neighborhood','ice','flat','Asia','smile','island','sharing','oasis','penguin',
  'Mountain','Desert','Plain','Penguin','Oasis','Neighbor','Camel','Valley','Island',
  T,F,T,T,F,T,T,F,T,F,F,F,T,T,T,F,T],
 'science': ['desert','environment','boy-desk','Water','salt','ocean','meadow','it is smaller','young plant','fish',
  F,F,T,T,T,T,T,F,F,T, 'Forest','Meadow','Desert','Wetland','Ocean',
  'seed','young plant','adult plant',['seed','young-plant','adult-plant'],
  ['tapir-1','tapir-2','tapir-3'],['egg','chick','hen'],
  'Alike','Alike','Alike','Different','Different','Different','young-leaves','parent-flower','prairie-dogs',
  'hit','hit','hit','kit','lamb','calf','duckling','poult',
  ['water','food','air','shelter'],['green-fish','dog','snake','boy','flower'],
  'same','smaller','more','fur','sizes'],
}
ZW = '\u200b'
errors = []

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def calc(expr):
    return sum(int(t) for t in re.findall(r'[+-]?\d+', expr.replace('−', '-')))

def source_key(sub):
    """Expected answers of a JSON subject, taken from the source file; math is re-computed."""
    if sub == 'arabic':
        key = json.loads((ROOT/'tests/arabic-key.json').read_text())
        return key[:41] + [a.split() for a in key[41:]]
    if sub == 'english':
        return json.loads((ROOT/'tests/english-key.json').read_text())[:104]
    out = []
    for r in json.loads((ROOT / f'{sub}.json').read_text('utf-8'))['questions']:
        if r['kind'] == 'open' or r.get('review'): continue
        a = r['answer']
        if sub == 'math' and r['equation'] != 'shape':
            e = r['equation']
            if r['kind'] == 'family':
                assert all(calc(x.split('=')[0]) == int(x.split('=')[1]) for x in a.replace(' ', '').split(',')), r['id']
            elif '=' not in e: assert str(calc(e)) == a, r['id']
            elif '_' in e: l, rr = e.replace('_', a).split('='); assert calc(l) == calc(rr), r['id']
            else: l, rr = e.split('='); assert str(calc(l) == calc(rr)) == a, r['id']
        if r['kind'] == 'family': a = sorted(re.sub(r'\s', '', x).replace('-', '−') for x in a.split(','))
        elif r['kind'] == 'order': a = a.split(' ')
        out.append(a)
    return out

def norm(a):
    if isinstance(a, list): return [re.sub(r'\s', '', x.replace(ZW, '')) for x in a]
    return a

async def answer(pg, correct=True, nxt=True):
    q = await pg.evaluate("(()=>{const c=ctx,q=c.list[c.i];return {type:q.type||'single',a:q.a,opts:c.opts,zone:q.spot&&q.spot.zone,exam:c.exam}})()")
    # Keep pointer tests on first questions and image targets. Batch only repeated
    # answer buttons, still using the page's actual handlers and DOM feedback.
    if '--batch' in sys.argv and q['type'] != 'spot' and await pg.evaluate("ctx.i>0"):
        await pg.evaluate("""([correct,next])=>{
            const q=ctx.list[ctx.i], options=ctx.opts, multi=Array.isArray(q.a);
            let selected=multi?[...q.a]:[q.a];
            if(!correct) selected=q.type==='order'?selected.reverse():[options.find(v=>!selected.includes(v))];
            function press(selector){
                const b=document.querySelector(selector);
                if(!b || b.disabled || b.hidden) throw Error('Unavailable button '+selector);
                b.click();
            }
            for(const value of selected) press('.opt[data-j="'+options.indexOf(value)+'"]');
            if(multi && !ctx.exam)press('#check');
            if(!ctx.exam && (!document.querySelector('.opt.good') || !document.querySelector('#feedback').textContent))
                throw Error('Missing feedback on '+q.id);
            if(ctx.exam && document.querySelector('#feedback').textContent)throw Error('Early feedback');
            if(next)press('#next');
        }""",[correct,nxt])
        return q
    if q['type'] == 'spot':
        bb = await pg.locator('.spot img').bounding_box(); z = q['zone']
        fx, fy = ((z[0]+z[2])/2, (z[1]+z[3])/2) if correct else ((0.9, 0.1) if z[0] < 0.4 else (0.1, 0.1))
        await pg.mouse.click(bb['x'] + bb['width']*fx, bb['y'] + bb['height']*fy)
    elif q['type'] in ('multi', 'order'):
        seq = list(q['a']) if correct else (list(reversed(q['a'])) if q['type'] == 'order' else [o for o in q['opts'] if o not in q['a']][:1] + q['a'][:1])
        for o in seq: await pg.click(f'.opt[data-j="{q["opts"].index(o)}"]')
        if not q['exam']: await pg.click('#check')
    else:
        idx = q['opts'].index(q['a']) if correct else next(i for i, o in enumerate(q['opts']) if o != q['a'])
        await pg.click(f'.opt[data-j="{idx}"]')
    await pg.wait_for_timeout(50)
    if not q['exam']:
        assert await pg.locator('.opt.good, .ring:not([hidden])').count() >= 1, 'no correct mark'
        if not correct: assert await pg.locator('.opt.bad, .dot.bad, .opt.good').count() >= 1
    if nxt: await pg.click('#next')
    return q

async def subject(ctx, base, sub):
    pg = await ctx.new_page()
    pg.on('console', lambda m: errors.append(f'{sub}: {m.text}') if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errors.append(f'{sub}: PAGEERR {e}'))
    pg.on('response', lambda r: errors.append(f'{sub}: HTTP {r.status} {r.url}') if r.status >= 400 else None)
    raw = pg.click
    async def click(sel):
        await raw(sel, timeout=6000); await pg.wait_for_timeout(70)
    pg.click = click
    async def shot(name, full=False):
        if SHOTS: await pg.screenshot(path=str(SHOTS / f'{sub}_{name}.png'), full_page=full)
    start = lambda expr: pg.evaluate(expr)
    await pg.goto(base + sub + '.html'); await pg.wait_for_selector('.tile'); await pg.wait_for_timeout(300)

    # 1 content: engine answers = independent key
    qs = await pg.evaluate("QUESTIONS.map(q=>({id:q.id,sec:q.sec,a:q.a,opts:q.opts,type:q.type||''}))")
    key = KEYS.get(sub) or source_key(sub)
    got = [sorted(norm(q['a'])) if q['type'] == 'multi' and sub == 'math' else norm(q['a']) for q in qs]
    assert got == [norm(k) for k in key], f'{sub}: answers differ from the key'
    assert all(q['type'] == 'spot' or all(x in q['opts'] for x in (q['a'] if isinstance(q['a'], list) else [q['a']])) for q in qs)
    pics = await pg.evaluate("[...new Set([...QUESTIONS.flatMap(q=>[...(q.scene||[]),...(q.pics?q.opts:[]),...(q.spot?[q.spot.img]:[]),...(q.asset?[q.asset]:[])]),...Object.values(WORD_PICS),...MEMORY.flat().filter(k=>k.img).map(k=>k.img),...(typeof REVIEW==='undefined'?[]:REVIEW).filter(r=>r.asset).map(r=>r.asset)])].map(img)")
    missing = [p for p in pics if (await ctx.request.get(base + p)).status != 200]
    assert not missing, missing
    print(f'[{sub}] {len(qs)} questions match the key · {len(pics)} pictures present')
    await shot('home', True)

    # 2 main exam, all correct, with one step back
    await pg.click('nav [data-go=exam]'); await shot('examhome')
    quota = await pg.evaluate('!!QUOTA')
    await pg.click('[data-act=quotaexam]' if quota else '[data-act=fullexam]')
    n = await pg.evaluate('ctx.list.length'); secs = await pg.evaluate('ctx.list.map(q=>q.sec)')
    order = list(dict.fromkeys(q['sec'] for q in qs))
    assert secs == sorted(secs, key=order.index), 'exam is not in sheet order'
    for i in range(n):
        if i == 3:
            await answer(pg); await pg.click('[data-act=prevq]')
            assert await pg.locator('.opt.sel, .dot:not([hidden])').count() >= 1, 'selection lost on back'
            await pg.click('#next')
        else: await answer(pg)
    assert (await pg.inner_text('.word')).replace(' ', '') == f'{n}/{n}'
    # 3 whole sheet: all correct, then all wrong
    for good in (True, False):
        await pg.click('nav [data-go=exam]'); await pg.click('[data-act=fullexam]'); n = await pg.evaluate('ctx.list.length')
        for i in range(n):
            if good and SHOTS and i % max(1, n // 6) == 0: await shot(f'q{i:03d}')
            await answer(pg, good)
        assert (await pg.inner_text('.word')).replace(' ', '') == (f'{n}/{n}' if good else f'0/{n}')
    assert await pg.locator('.review').count() == n and await pg.evaluate('S.mistakes.length') == n
    await shot('review', True)
    print(f'[{sub}] exams OK (short {len(secs)}, whole sheet {n} right and {n} wrong)')

    # 4 practice every sheet part with instant feedback: first wrong, rest right
    for s in await pg.evaluate('Object.keys(SECTIONS)'):
        await start(f"ACTIONS.section({{dataset:{{s:'{s}'}}}})"); await pg.wait_for_selector('.quiz'); k = await pg.evaluate('ctx.list.length')
        for i in range(k):
            if i == 0: await answer(pg, False, False); await shot(f'wrong_{s}'); await pg.click('#next')
            else: await answer(pg)
        assert (await pg.inner_text('.word')).replace(' ', '') == f'{k-1}/{k}', s
        await pg.click('[data-go=home]')
    assert await pg.evaluate('Array.isArray(S.pending)') is False
    await pg.click('[data-act=mistakes]')
    for i in range(await pg.evaluate('ctx.list.length')): await answer(pg)
    assert await pg.evaluate('S.mistakes.length') == 0 and await pg.evaluate('S.mastered.length') == len(qs)

    # 5 daily challenge: +3 stars once, streak 1
    await pg.click('[data-go=home]'); stars = await pg.evaluate('S.stars'); await pg.click('[data-act=daily]')
    for i in range(5): await answer(pg)
    assert await pg.evaluate('S.streak') == 1 and await pg.evaluate('S.stars') == stars + 5 + 3
    await pg.click('[data-go=home]'); await pg.click('[data-act=daily]')
    for i in range(5): await answer(pg)
    assert await pg.evaluate('S.stars') == stars + 13, 'daily bonus given twice'

    # 6 learn cards, parents page, worksheets
    await pg.click('nav [data-go=learn]')
    for k in range(await pg.evaluate('WORDS.length')): await pg.click('[data-act=cardnav][data-d="1"]')
    await shot('learn')
    await pg.click('nav [data-go=home]'); await pg.click('[data-go=parent]'); await pg.wait_for_selector('.prow'); await shot('parent', True)
    async with pg.expect_download() as dl: await pg.click('[data-act=export]')
    saved = json.loads(Path(await (await dl.value).path()).read_text('utf-8')); assert saved['stars'] == stars + 13
    await pg.click('[data-go=print]'); tasks = await pg.locator('.task').count(); assert tasks >= len(qs) - 3
    await pg.click('[data-act=pkey]'); assert await pg.locator('.key p').count() == tasks
    await pg.click('[data-act=pfresh]'); await pg.wait_for_timeout(600); assert 5 <= await pg.locator('.task').count() <= 12
    await shot('print', True)
    await pg.emulate_media(media='print'); assert not await pg.locator('nav').is_visible(); await pg.emulate_media(media='screen')

    # 7 games
    await pg.click('nav [data-go=games]'); await shot('games', True)
    if await pg.locator('[data-act=memory]').count():
        await pg.click('[data-act=memory]'); cards = await pg.evaluate('ctx.cards')
        for i in range(6):
            a, b = [j for j, k in enumerate(cards) if k['n'] == i]
            await pg.click(f'.mcard[data-j="{a}"]'); await pg.click(f'.mcard[data-j="{b}"]')
            if i == 3: await shot('memory')
        await pg.wait_for_selector('[data-act=memory].primary')
    for g in range(await pg.evaluate('MATCH_SETS.length')):
        await pg.click('nav [data-go=games]'); await pg.click(f'[data-act=match][data-g="{g}"]')
        for r in range(await pg.evaluate('ctx.rounds.length')):
            ns = await pg.evaluate('ctx.rounds[ctx.r]')
            for k, x in enumerate(ns):
                await pg.click(f'[data-act=mleft][data-n="{x}"]'); await pg.click(f'[data-act=mright][data-n="{x}"]')
                if r == 0 and k == 0: await shot(f'match{g}')
            await pg.wait_for_timeout(800)
        await pg.wait_for_selector('[data-act=match].primary')
    if await pg.evaluate('!!CYCLES'):
        await pg.click('nav [data-go=games]'); await pg.click('[data-act=cycle]')
        for r in range(3):
            for k in range(3): await pg.click(f'[data-act=stage][data-n="{k}"]')
            await pg.wait_for_timeout(1250)
        await pg.wait_for_selector('[data-act=cycle].primary')
    for g in range(await pg.evaluate('SORTS.length')):
        await pg.click('nav [data-go=games]'); await pg.click(f'[data-act=sort][data-g="{g}"]'); k = await pg.evaluate('ctx.items.length')
        for i in range(k):
            b = await pg.evaluate('ctx.items[ctx.i][1]')
            if i == 0: await shot(f'sort{g}')
            await pg.click(f'.bin[data-k={b}]'); await pg.wait_for_timeout(830)
        await pg.wait_for_selector('[data-act=sort].primary')
        assert await pg.evaluate("S.best['sort-'+SORTS[%d].id]" % g) == k
    mastered = await pg.evaluate('S.mastered.length')
    for act in ['quick', 'generated'] + (['build'] if await pg.evaluate('BUILDS.length') else []):
        await pg.click('nav [data-go=games]'); await pg.click(f'[data-act={act}]'); await pg.wait_for_selector('.quiz'); k = await pg.evaluate('ctx.list.length')
        for i in range(k):
            if i == 1: await shot(act)
            await answer(pg)
        assert (await pg.inner_text('.word')).replace(' ', '') == f'{k}/{k}', act
    assert await pg.evaluate('S.mastered.length') == mastered, 'games changed mastery'
    if await pg.evaluate('REVIEWS.length'):
        await pg.click('nav [data-go=games]'); await pg.click('[data-go=writing]'); k = await pg.evaluate('REVIEWS.length')
        await pg.wait_for_selector('#pad canvas', state='attached'); await shot('writing', True)
        for i in range(k): await pg.click('[data-act=wdone]')
        assert await pg.evaluate('REVIEWS.every(r=>S.completed.includes(r.id))')
    if await pg.evaluate('!!SUBJECT.lab'):
        await pg.evaluate("ACTIONS.section({dataset:{s:Object.keys(SECTIONS)[0]}})"); await pg.wait_for_selector('#lab details'); await pg.click('#lab summary')
        for m in range(7): await pg.select_option('#lab select', index=m); assert await pg.locator('#lab .model').inner_text() != ''
        await shot('lab', True); await pg.click('[data-act=quit]')
    if sub == 'arabic': assert await pg.evaluate("app.dir") == 'rtl'
    # 8 saved progress survives a reload; back button returns home
    await pg.click('nav [data-go=home]'); total = await pg.evaluate('S.stars'); await pg.reload(); await pg.wait_for_selector('.tile'); assert await pg.evaluate('S.stars') == total
    await pg.click('nav [data-go=games]'); await pg.go_back(); await pg.wait_for_selector('.hero')
    print(f'[{sub}] practice, daily challenge, learn, parents, worksheets and games OK · ⭐ {total}')
    await pg.close()

async def main():
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/'
    if SHOTS: SHOTS.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        try: browser = await p.chromium.launch()
        except Exception: browser = await p.chromium.launch(executable_path=which('chromium') or which('google-chrome'), args=['--no-sandbox'])
        ctx = await browser.new_context(viewport={'width': 390, 'height': 800}, device_scale_factor=2, accept_downloads=True)
        for sub in [] if '--hub-only' in sys.argv else ONLY or ['math', 'english', 'arabic', 'science', 'citizenship']:
            await subject(ctx, base, sub)
        if not ONLY:
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errors.append(f'hub: PAGEERR {e}'))
            pg.on('response', lambda r: errors.append(f'hub: HTTP {r.status} {r.url}') if r.status >= 400 else None)
            await pg.goto(base); await pg.wait_for_selector('.subject')
            cards = [(await x.inner_text()).replace('\n', ' | ') for x in await pg.locator('.subject').all()]
            assert len(cards) == 5 and all('mastered' in c for c in cards), cards
            assert await pg.locator('[data-key=grad1-arabic]').get_attribute('data-total') == '52'
            if SHOTS: await pg.screenshot(path=str(SHOTS / 'hub.png'), full_page=True)
            await pg.goto(base + 'study.html?subject=math&view=parent'); await pg.wait_for_url('**/math.html#parent')
            await pg.goto(base); await pg.evaluate('navigator.serviceWorker.ready.then(()=>1)')
            for _ in range(60):
                if await pg.evaluate("caches.keys().then(k=>Promise.all(k.map(n=>caches.open(n).then(c=>c.keys())))).then(a=>a.flat().length)") > 250: break
                await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(1500); await ctx.set_offline(True)
            for u in ['', 'math.html', 'english.html', 'arabic.html', 'science.html', 'citizenship.html']:
                await pg.goto(base + u); await pg.wait_for_selector('.subject, .tile')
                bad = await pg.evaluate("typeof QUESTIONS==='undefined'?[]:Promise.all([...new Set(QUESTIONS.flatMap(q=>[...(q.scene||[]),...(q.pics?q.opts:[]),...(q.asset?[q.asset]:[])]))].map(n=>fetch(img(n)).then(r=>r.ok?null:n).catch(()=>n))).then(a=>a.filter(Boolean))")
                assert not bad, (u, bad[:5])
            await pg.goto(base + 'math.html#games'); await pg.wait_for_selector('[data-act=generated]'); await pg.click('[data-act=generated]'); await pg.wait_for_selector('.quiz')
            await ctx.set_offline(False)
            print('[hub] five cards, old study.html links redirect, everything works offline')
        await browser.close()
    server.shutdown()
    if errors: print('ERRORS:', *errors, sep='\n  '); sys.exit(1)
    print('ALL OK')

asyncio.run(main())
