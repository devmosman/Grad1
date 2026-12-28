"""Exercise the new math views and corrected prompts offline under /Grad1/."""
import sys
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from v13 import ROOT, Pages

shots = Path(sys.argv[1]) if len(sys.argv)>1 else None

def capture(page,name):
    if shots:
        shots.mkdir(exist_ok=True,parents=True)
        page.screenshot(path=shots/(name+'.png'),full_page=True,animations='disabled')

def widths(page):
    for width in (320,360,390,768,1440,390):
        page.set_viewport_size({'width':width,'height':860})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width

def question(page,n,exam=False):
    page.evaluate('''([n,exam])=>startQuiz({title:'Practice',exam,list:[QUESTIONS[n-1]]})''',[n,exam])
    page.wait_for_selector('.quiz')

def math(page):
    for n in (60,78,101,114):
        question(page,n,True)
        assert not page.locator('.quiz img.sheet,.quiz .note').count()
    assert '7 + ___ = 12' in page.evaluate('ctx.list[0].s')
    question(page,78,True)
    assert page.locator('.tenfix circle').count()==14
    assert not page.locator('.steps,.walk,#lab').count()
    assert page.locator('.q .blank').count()==2
    page.locator('.opt',has_text='15').click()
    page.click('#next')
    page.wait_for_selector('.review')
    assert page.locator('.review u').all_text_contents()==['14','14']
    question(page,78)
    page.tap('.walk summary')
    page.tap('.walkbuttons button:last-child')
    assert page.inner_text('.walk strong')=='9 + 1 = 10'
    page.tap('.walkbuttons button:last-child')
    assert page.inner_text('.walk strong')=='10 + 4 = 14'
    assert page.locator('.countboard i[class^=set]').count()==14
    widths(page)
    capture(page,'make-ten')
    page.click('.walkbuttons button:first-child')
    assert page.inner_text('.walk strong')=='9 + 1 = 10'
    page.locator('.walkbuttons button:last-child').press('Enter')
    page.locator('.walkbuttons button:last-child').press('Enter')
    assert page.inner_text('.walk strong')=='9'
    question(page,82)
    page.tap('.walk summary')
    page.tap('.walkbuttons button:last-child')
    assert page.locator('.countboard .cross').count()==6
    page.tap('#lab summary')
    page.select_option('#lab select',index=3)
    page.evaluate("""()=>{
        const [a,b]=document.querySelectorAll('#lab input');
        a.value=9;b.value=5;b.dispatchEvent(new Event('input',{bubbles:true}));
    }""")
    assert page.locator('.model .blue,.model .orange').count()==14
    question(page,128)
    page.tap('.walk summary')
    page.tap('.walkbuttons button:last-child')
    assert page.inner_text('.walk strong')=='14 − 8 = 6'
    page.tap('.walkbuttons button:last-child')
    assert page.inner_text('.walk strong')=='8 + 6 = 9 + 5'
    question(page,12)
    page.tap('.walk summary')
    page.tap('.walkbuttons button:last-child')
    assert page.inner_text('.walk strong')=='0 + 0 = 0'
    page.click('nav [data-go=games]')
    page.click('[data-act=generated]')
    page.wait_for_selector('.walk summary')
    page.click('nav [data-go=home]')
    page.click('[data-go=parent]')
    page.wait_for_selector('.prow')
    assert page.locator('.sourceIssue img').count()==4
    page.click('[data-go=print]')
    page.wait_for_selector('.paper .task')
    assert page.locator('.paper .tenfix circle').count()==14
    assert page.locator('.paper .linefix text').count()==21
    assert page.locator('.paper .task img.sheet').count()==146
    print('Offline steps, replay, keyboard, zero, subtraction, missing part, exam isolation, printed model OK')

def frog(page):
    page.click('nav [data-go=games]')
    page.click('[data-go=pond]')
    page.wait_for_selector('#pondSound')
    page.evaluate("""()=>{
        window.tones=0;
        const start=OscillatorNode.prototype.start;
        OscillatorNode.prototype.start=function(...args){ window.tones++;return start.apply(this,args); };
        ac=null;S.sound=true;
    }""")
    page.tap('#pondSound')
    before=page.evaluate('[S.stars,JSON.stringify(S.mastered)]')
    page.tap('[data-max="10"]')
    widths(page)
    capture(page,'pond')
    for n in range(5):
        a,op,b,*_=page.inner_text('.sum').split()
        end=int(a)+(1 if op=='+' else -1)*int(b)
        if n==0:
            page.tap('[data-num="'+a+'"]')
            assert page.locator('.pondnext').is_hidden()
            assert page.evaluate('tones')==0
            page.tap('#pondSound')
        target=page.locator(f'[data-num="{end}"]')
        target.press('Enter')
        assert page.locator('.landed').count()==1
        assert page.evaluate('tones')>0
        if n==0:
            page.evaluate("Promise.all(document.querySelector('.frog').getAnimations().map(a=>a.finished)).then(()=>1)")
            assert page.evaluate("""()=>{
              const mid=e=>e.x+e.width/2;
              return Math.abs(mid(document.querySelector('.frog').getBoundingClientRect())-
                              mid(document.querySelector('.landed').getBoundingClientRect()))<2;
            }""")
        page.tap('.pondnext')
    assert page.evaluate('[S.stars,JSON.stringify(S.mastered),S.best.pond]')==[before[0]+4,before[1],4]
    page.click('#pondAgain')
    page.emulate_media(reduced_motion='reduce')
    page.tap('[data-max="20"]')
    a,op,b,*_=page.inner_text('.sum').split()
    page.tap(f'[data-num="{int(a)+int(b)}"]')
    assert page.evaluate("document.querySelector('.frog').getAnimations().length")==0
    page.reload()
    page.wait_for_selector('#pondSound')
    assert page.evaluate('S.best.pond===4 && S.stars')==before[0]+4
    print('Frog: two levels, movement, reduced motion, mute, retries, saved score, mastery unchanged OK')

def languages(page):
    page.goto(base+'english.html')
    page.wait_for_selector('.tile')
    assert page.evaluate("""QUESTIONS[0].s.startsWith('A ___ has') && QUESTIONS[11].s.includes('a burger') &&
        QUESTIONS.slice(93,104).every(q=>[].concat(q.a).every(a=>q.s.toLowerCase().split(/[^a-z]+/).includes(a)))""")
    page.goto(base+'arabic.html')
    page.wait_for_selector('.tile')
    for n in (49,52):
        question(page,n)
        page.evaluate("""()=>{
          for (const word of ctx.list[0].accepted[0].split(' '))
            document.querySelectorAll('.opt')[ctx.opts.indexOf(word)].click();
          document.querySelector('#check').click();
        }""")
        assert page.evaluate("""ctx.score===1 && ctx.sel.every((word,i)=>
          Number(document.querySelectorAll('.badge')[ctx.opts.indexOf(word)].textContent)===i+1)""")
    print('English prompts, Arabic accepted word order and numbering OK')

with ThreadingHTTPServer(('127.0.0.1',0),partial(Pages,directory=str(ROOT))) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/Grad1/'
    browser=pw.chromium.launch(executable_path=which('chromium'))
    pg=browser.new_page(has_touch=True,viewport={'width':390,'height':860})
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.goto(base+'math.html')
    pg.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
    pg.context.set_offline(True)
    pg.reload()
    pg.wait_for_selector('.tile')
    pg.evaluate('S.autoRead=false; S.sound=false')
    math(pg)
    frog(pg)
    languages(pg)
    assert not errors,errors
    browser.close()
    server.shutdown()
