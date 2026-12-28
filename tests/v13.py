"""Check direct first visits, school-key grading and the English labs under /Grad1/."""
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
KEY = json.loads((ROOT / 'tests/english-key.json').read_text())


class Pages(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        return super().translate_path(path.removeprefix('/Grad1'))

    def log_message(self, *args):
        pass


def all_lessons(page):
    return page.evaluate("""()=>{
        S.autoRead=false;
        history.replaceState(null,'','#learn');
        for(let lesson=0;lesson<LESSONS.length;lesson++){
          ctx={view:'learn',lesson,i:0};render();
          if(!document.querySelector('[data-act=lessonquiz]'))throw Error(LESSONS[lesson].en)
        }
        return LESSONS.length;
    }""")


def exam(page):
    page.goto(BASE+'english.html#exam')
    page.click('[data-act=schoolStart]')
    page.click('[data-act=schoolPick][data-j="0"]')
    page.click('[data-act=schoolNext]')
    page.click('[data-act=schoolPause]')
    page.reload()
    page.click('[data-act=schoolResume]')
    page.wait_for_selector('[data-act=schoolBack]')
    assert page.evaluate("ctx.i===1 && ctx.answers[0]==='hare' && S.stars===0")
    page.click('[data-act=schoolBack]')
    assert page.inner_text('[aria-pressed=true]')=='hare'
    page.click('[data-act=schoolNext]')
    page.evaluate("""key=>{
      for(let n=1;n<104;n++){
        if(ctx.i!==n || S.stars || S.history.length)throw Error('premature grading '+n);
        const buttons=[...document.querySelectorAll('[data-act=schoolPick]')];
        const input=document.querySelector('#schoolLetter');
        if(input){
          input.value=key[n].toUpperCase();
          input.dispatchEvent(new Event('input'));
        }else{
          if(JSON.stringify(buttons.map(b=>b.textContent))!==JSON.stringify(SOURCE[n].options))
            throw Error('option order '+n)
          for(const value of [].concat(key[n])){
            buttons.find(b=>b.textContent===value).click()
            if(n===103 && value==='read' && !document.querySelector('[data-act=schoolNext]').disabled)
              throw Error('both verbs required')
          }
        }
        document.querySelector('[data-act=schoolNext]').click()
        const rest=document.querySelector('[data-act=schoolContinue]');
        if(rest!==null !== [16,46,61,104].includes(n+1))throw Error('rest screen '+n);
        rest?.click()
      }
    }""",KEY)
    assert page.evaluate('ctx.i===104 && !S.history.length')
    page.wait_for_selector('#pad textarea')
    page.fill('#pad textarea','My own writing')
    page.click('[data-act=schoolNext]')
    assert 'My own writing' not in page.evaluate('localStorage.getItem(SUBJECT.key)')
    for _ in range(5):
        page.click('[data-act=schoolNext]')
    page.wait_for_url(BASE+'english.html#result')
    page.wait_for_selector('.word')
    assert page.inner_text('.word')=='104 / 104'
    assert page.evaluate('!S.school && S.mastered.length===104 && S.completed.length===110 && S.stars===104')
    assert page.evaluate("!isRight(QUESTIONS[103],['run']) && !isRight(QUESTIONS[103],['read','book'])")
    assert page.evaluate("!isRight(QUESTIONS[45],'s') && !QUESTIONS[45].opts.includes('s')")
    page.goto(BASE+'english.html#key')
    page.wait_for_selector('#keyList')
    assert page.locator('#keyList details').count()==110
    page.select_option('#keyLesson',label='Phonics B')
    assert page.locator('#keyList details').count()==15
    assert 'sing' in page.locator('#keyList details').nth(11).text_content().lower()
    print('School exam and review: 104/104 with 6 separate writing tasks')


def labs(page):
    page.goto(BASE+'english.html#reading')
    page.locator('[data-act=readSet]').first.click()
    page.click('[data-act=zoom]')
    assert page.locator('.enlarged').count()
    page.evaluate("""()=>{
      window.readLog=[];
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
        cancel(){},speak(u){readLog.push([u.text,u.rate]);u.onend?.()}
      }})
    }""")
    page.click('[data-act=slowText]')
    page.click('[data-act=playText]')
    print('Speech requests',page.evaluate('readLog.map(x=>x[1])'))
    assert page.evaluate('readLog.length===8 && readLog.every(x=>Math.abs(x[1]-0.55)<0.0001)')
    page.locator('.sentence').nth(1).click()
    assert page.evaluate('readLog.length===9 && readLog[8][0]===readLog[1][0]')
    page.evaluate("delete window.speechSynthesis")
    page.click('[data-act=playText]')
    assert 'No audio' in page.inner_text('.reader [role=status]')
    page.locator('.opt').first.click()
    assert page.locator('.clue').count()
    page.goto(BASE+'english.html#phonics')
    for level in range(3):
        page.click(f'[data-level="{level}"]')
        page.wait_for_selector('#spellResult',state='attached')
        right=page.evaluate('ctx.list[ctx.i].a')
        choice=page.locator(f'[data-value="{right}"]')
        if level==0:
            page.locator(f'.letters button:not([data-value="{right}"])').first.click()
            assert page.inner_text('#spellResult').startswith('Try')
            choice.press('Enter')
        elif level==1:
            choice.drag_to(page.locator('#dropLetter'))
        else:
            page.fill('#typeWord input',page.evaluate('ctx.list[0].say.toUpperCase()'))
            page.press('#typeWord input','Enter')
        assert page.inner_text('#spellResult').startswith('✓')
        page.click('[data-go=phonics]')
    page.goto(BASE+'english.html#writing')
    page.wait_for_selector('#pad canvas')
    page.click('[data-act=trace]')
    assert page.locator('.copybook text').first.is_visible()
    canvas=page.locator('#pad canvas')
    ink="c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x)"
    canvas.tap()
    assert canvas.evaluate(ink)
    for width in (360,768,1440,390):
        page.set_viewport_size({'width':width,'height':850})
        page.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert canvas.evaluate(ink)
    page.click('#pad button:text("Undo")')
    assert not canvas.evaluate(ink)
    page.locator('.example summary').first.click()
    page.evaluate("""()=>{
      for(const w of REVIEWS[ctx.i].example.split(' ')){
        [...document.querySelectorAll('[data-act=draftWord]')].find(b=>b.textContent===w&&!b.disabled).click();
      }
    }""")
    assert page.locator('#draft.good').count()
    page.locator('.criterion').first.evaluate("el=>el.parentElement.open=true")
    page.locator('.criterion input').first.check()
    page.click('[data-act=rate]')
    page.reload()
    page.wait_for_selector('#pad canvas')
    assert page.locator('.criterion input').first.is_checked()
    page.goto(BASE+'english.html#parent')
    page.wait_for_selector('.skill')
    assert page.locator('.skill').count()==4
    for name in ['listenGame','sentenceGame']:
        page.click('nav [data-go=games]')
        page.click(f'[data-act={name}]')
        page.wait_for_selector('.quiz')
        page.evaluate("""()=>{
          for(let i=0;i<ctx.list.length;i++){
            const q=ctx.list[i];
            for(const o of [].concat(q.a)) document.querySelectorAll('.opt')[ctx.opts.indexOf(o)].click();
            if(q.type==='order') document.querySelector('#check').click()
            document.querySelector('#next').click()
          }
        }""")
        page.wait_for_url(BASE+'english.html#result')
        assert page.evaluate('ctx.score===ctx.list.length && S.mastered.length===104')
    print('Reading audio stub, evidence, spelling levels, drag, keyboard, rubric and games passed')


def fixes(page):
    """Faults found in review: silent word cards, visible answers, a letter that could not be replaced, unspoken minus."""
    page.add_init_script("""window.heard=[];
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
        speak:u=>heard.push(u.text),cancel:()=>heard.push(null),getVoices:()=>[]}})""")
    for game,target in [('memory','.mcard'),('match','.mword')]:
        page.goto(BASE+'english.html#games')
        page.reload()
        page.click(f'[data-act={game}]')
        page.wait_for_selector(target)
        j=page.evaluate('ctx.cards ? ctx.cards.findIndex(k=>k.text) : 0')
        page.locator(target).nth(j).click()
        assert page.evaluate('heard.at(-1)'),game+' word is cut off'
    page.goto(BASE+'english.html#games')
    page.reload()
    page.click('[data-act=sentenceGame]')
    page.wait_for_selector('.quiz')
    assert page.evaluate("!document.querySelector('.quiz').textContent.includes(ctx.list[0].say)")
    page.goto(BASE+'english.html#games')
    page.reload()
    page.click('[data-act=listenGame]')
    page.wait_for_selector('.quiz')
    assert page.locator('.quiz img').count()==0
    page.locator('.opt').first.click()
    assert page.locator('#feedback img').count()==1
    page.goto(BASE+'english.html')
    page.reload()
    page.wait_for_selector('.labs')
    assert page.locator('[data-go=key]').count()==0
    page.click('nav [data-go=exam]')
    page.wait_for_selector('[data-act=schoolStart]')
    assert page.locator('[data-go=key]').count()==0
    page.evaluate("S.school={version:1,i:31,answers:QUESTIONS.map((q,j)=>j<31?q.a:null)};save();render()")
    page.click('[data-act=schoolResume]')
    page.focus('#schoolLetter')
    page.keyboard.type('a')
    page.keyboard.type('i')
    assert page.input_value('#schoolLetter')=='i' and page.evaluate("ctx.answers[31]==='i'")
    page.keyboard.press('Backspace')
    assert page.evaluate('ctx.answers[31]===null') and page.locator('[data-act=schoolNext]').is_disabled()
    page.evaluate("delete S.school;save()")
    page.set_viewport_size({'width':390,'height':800})
    for n in range(3):
        page.goto(BASE+'english.html#reading')
        page.locator('[data-act=readSet]').nth(n).click()
        for k in range(5):
            page.wait_for_selector('.reader')
            page.evaluate("Promise.all([...document.images].map(i=>i.decode()))")
            low=page.evaluate("[...document.querySelectorAll('.opt')].at(-1).getBoundingClientRect().bottom-document.querySelector('nav').getBoundingClientRect().top")
            assert low<=0,('answers hidden below the menu',n,k,low)
            page.locator('.opt').first.click()
            page.click('#next')
    page.goto(BASE+'math.html')
    page.wait_for_selector('.tile')
    page.evaluate("speak('3 − 1 = ___');speak('13-9=4')")
    assert page.evaluate("heard.filter(t=>t?.includes('minus')).length")==2
    print('Review fixes: word audio, hidden answers, letter replacement, one-screen reading, spoken minus')


def print_check(page):
    page.goto(BASE+'english.html#print')
    page.click('[data-act=pkey]')
    page.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
    assert page.locator('.paper img').count()==37
    for i,expected in enumerate(KEY):
        text=page.locator('.key b').nth(i).text_content()
        assert (', '.join(expected) if isinstance(expected,list) else expected) in text,(i,text)
    pdf=page.pdf(prefer_css_page_size=True,path='/tmp/Grad1-v13.pdf')
    assert pdf.startswith(b'%PDF')
    print('Printed key, 110 entries and 37 images passed')


def direct(browser,sub):
    page=browser.new_page(has_touch=True,viewport={'width':390,'height':850})
    page.set_default_timeout(20000)
    errors=[]
    page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    if sub=='english':
        page.goto(BASE+'icon-192.png')
        page.evaluate('''async()=>{
          await caches.open('grad1:'+location.origin+'/Grad1/:v12')
          await caches.open('grad1:'+location.origin+'/other/:v12')
        }''')
    page.goto(BASE+sub+'.html')
    page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
    if sub=='english':
        assert page.evaluate('''async()=>{
            const names=await caches.keys(), prefix='grad1:'+location.origin;
            return names.includes(prefix+'/Grad1/:v14.0') && names.includes(prefix+'/other/:v12')
                && !names.includes(prefix+'/Grad1/:v12');
        }''')
    page.context.set_offline(True)
    page.reload()
    page.wait_for_selector('.tile')
    n=all_lessons(page)
    if sub=='arabic':
        page.click('[data-act=lessonquiz]')
        page.click('#pad summary')
        page.fill('#pad textarea','مَدْرَسَةُ')
        assert page.locator('#pad canvas').is_visible()
        assert page.input_value('#pad textarea')=='مَدْرَسَةُ'
    print(sub,'offline direct link OK, lessons',n)
    page.goto(BASE+sub+'.html#parent')
    page.wait_for_selector('.lessonStats',state='attached')
    assert page.locator('.lessonStats').count()==n
    if sub=='english':
        assert page.evaluate("""async()=>{
          const paths=[...new Set(SOURCE.map(q=>q.asset).filter(Boolean))];
          await Promise.all(paths.map(path=>{let i=new Image();i.src=path;return i.decode()}));
          return paths.length;
        }""")==37
        exam(page)
        labs(page)
        print_check(page)
    else:
        page.goto(BASE+sub+'.html#print')
        page.wait_for_selector('.paper .task')
        page.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
        assert page.locator('.task').count()==page.evaluate('QUESTIONS.length+REVIEWS.length')
        original=page.locator('.task').all_text_contents()
        page.click('[data-act=pkey]')
        assert original==page.locator('.task').all_text_contents()
        if sub=='arabic':
            assert page.evaluate("QUESTIONS.length===52 && REVIEWS.length===0")
            assert page.locator('.key b').count()==52
            assert 'للمراجعة مع المعلّم' not in page.inner_text('.key')
            assert 'نَقَاءً' in page.locator('.key b').nth(5).inner_text()
            assert 'خطأ' in page.locator('.key b').nth(33).inner_text()
            assert page.evaluate("""[48,51].every(i=>{
                const q=QUESTIONS[i];
                return q.accepted.length===1 && isRight(q,q.accepted[0].split(' '));
            })""")
        if sub=='science':
            assert page.locator('.task:has-text("Circle the offspring") img').count()==3
        page.click('[data-act=pkey]')
        assert page.pdf(prefer_css_page_size=True,path=f'/tmp/Grad1-{sub}.pdf').startswith(b'%PDF')
        page.click('[data-act=pfresh]')
        page.wait_for_selector('[data-act=pfresh].on')
        questions=page.locator('.task').all_text_contents()
        page.click('[data-act=pkey]')
        assert questions and questions==page.locator('.task').all_text_contents()
        assert len(questions)==page.locator('.key b').count()
    assert not errors, errors
    page.close()


if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Pages,directory=str(ROOT))) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        BASE=f'http://127.0.0.1:{server.server_port}/Grad1/'
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium'))
            page=browser.new_page(viewport={'width':390,'height':800},service_workers='block')
            fixes(page)
            page.close()
            for sub in ['english','math','arabic','science','citizenship']:
                direct(browser,sub)
            browser.close()
        server.shutdown()
