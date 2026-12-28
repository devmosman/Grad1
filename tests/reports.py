"""Verify saved progress, malformed storage and parent reports in narrow layouts."""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from v13 import ROOT, Pages

with ThreadingHTTPServer(('127.0.0.1',0),partial(Pages,directory=str(ROOT))) as server,sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path=which('chromium'))
    for sub,k in [('science',55),('citizenship',46),('math',150),('english',104),('arabic',52)]:
        page=b.new_page(viewport={'width':360,'height':840},has_touch=True,service_workers='block')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/{sub}.html#parent')
        page.wait_for_selector('.prow')
        page.evaluate("""()=>{localStorage.setItem(KEY,'{malformed')}""")
        page.reload()
        page.wait_for_selector('.prow')
        assert page.evaluate("S.stars===0")
        page.evaluate("""()=>{localStorage.setItem(KEY,JSON.stringify({stars:27,mastered:[QUESTIONS[0].id]}))}""")
        page.reload()
        page.wait_for_selector('.prow')
        assert page.evaluate("S.stars===27 && S.completed.includes(QUESTIONS[0].id)")
        for right in [False,True]:
            page.evaluate("""right=>{
                S.autoRead=false; S.sound=false;
                finishQuiz({list:QUESTIONS,exam:true,score:0,title:'Paper',answers:QUESTIONS.map(q=>right?q.a:null)})
            }""",right)
            page.wait_for_selector('.word')
            assert page.inner_text('.word')==f'{k if right else 0} / {k}'
            page.goto(f'http://127.0.0.1:{server.server_port}/{sub}.html#parent')
            page.wait_for_selector('.prow')
            assert page.evaluate('S.completed.length')==k
            assert page.evaluate('S.mistakes.length')==(0 if right else k)
            assert page.evaluate("document.querySelector('.lessonStats').textContent.includes('الدقة '+(S.history.length===1?'0%':'50%'))")
            page.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),sub
        assert not errors,errors
        print(sub, k,'saved, corrupt state recovery, scores & parent details OK')
        page.close()
    # An existing learner may visit the hub before opening the updated Arabic bank.
    page=b.new_page(service_workers='block')
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.evaluate("""() => {
        localStorage.setItem('grad1-arabic',JSON.stringify({
            version:1, total:46, stars:8, mastered:['arabic-1'], completed:['arabic-1','arabic-6']
        }));
    }""")
    page.reload()
    assert '1 / 52 mastered' in page.inner_text('[data-key=grad1-arabic]')
    assert '1 / 407' in page.inner_text('#totals')
    page.click('[data-key=grad1-arabic]')
    page.wait_for_selector('.tile')
    assert page.evaluate("S.total===52 && S.stars===8 && S.completed.length===2 && !S.mastered.includes('arabic-6')")
    print('Previous Arabic progress kept, hub counts 52/407 before the first visit')
    page.close()
    b.close()
    server.shutdown()
