"""Browser acceptance checks under the GitHub Pages path. Run from repo root."""
import json
import subprocess
import tempfile
from pathlib import Path

from regression import Handler, ThreadingHTTPServer, Thread, partial, sync_playwright, which


class Pages(Handler):
    old = True

    def translate_path(self, path):
        return super().translate_path(path.removeprefix('/Grad1'))

    def do_GET(self):
        if self.old and self.path == '/Grad1/sw.js':
            self.send_response(200)
            self.send_header('Content-Type', 'text/javascript')
            self.end_headers()
            self.wfile.write(b"self.addEventListener('activate',e=>e.waitUntil(clients.claim()))")
        else:
            super().do_GET()


def images(page):
    page.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), page.url


def exam(page, subject):
    bank = json.loads(Path(subject+'.json').read_text())['questions']
    page.click('#exam')
    # Exercise all inputs and the real form handlers, without waiting for animation frames.
    page.evaluate("""bank=>{
        for (const q of bank) {
          const submit=document.querySelector('#submit')
          const pick=[...document.querySelectorAll('.pick')]
          if(q.kind==='choice') pick[q.options.indexOf(q.answer)].click()
          else if(q.kind==='order') {
            for(const s of q.answer.split(' ')) pick.find(b=>b.textContent===s&&!b.disabled).click()
          } else {
            document.querySelectorAll('.entry').forEach((el,i)=>{
              el.value=q.kind==='open'?'My own writing.':q.answer.split(', ')[i]
              el.dispatchEvent(new Event('input'))
            })
          }
          if(submit.disabled)throw Error(q.id)
          submit.click()
        }
    }""", bank)
    total = sum(q['kind'] != 'open' and not q.get('review') for q in bank)
    assert f'{total} / {total}' in page.inner_text('#study h2'), page.inner_text('#study h2')
    print(subject, 'exam:', len(bank), 'submitted,', total, 'graded')


def draw(page):
    page.click('#workspace summary')
    canvas = page.locator('canvas')
    canvas.scroll_into_view_if_needed()
    rect = canvas.bounding_box()
    page.touchscreen.tap(rect['x']+30, rect['y']+30)
    ink = "c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x)"
    assert canvas.evaluate(ink)
    page.set_viewport_size(dict(width=820,height=950))
    page.wait_for_function("document.querySelector('canvas').width>900")
    assert canvas.evaluate(ink)
    page.click('#workspace button:nth-child(2)')
    page.mouse.click(rect['x']+50,rect['y']+35)
    page.click('#workspace button:nth-child(4)')
    assert not canvas.evaluate(ink)
    canvas.scroll_into_view_if_needed()
    rect=canvas.bounding_box()
    page.mouse.click(rect['x']+50,rect['y']+35)
    page.click('#workspace button:nth-child(1)')
    page.mouse.click(rect['x']+70,rect['y']+45)
    assert canvas.evaluate(ink)
    page.click('#workspace button:nth-child(3)')
    assert not canvas.evaluate(ink)
    page.click('#lab summary')
    for i in range(7):
        page.select_option('#lab select',index=i)
        page.locator('#lab input').first.press('ArrowRight')
        assert page.locator('.model').inner_text()
    page.select_option('#lab select',index=0)
    page.click('#lab button:last-child')
    page.click('#lab button:first-child')


def run(page,base):
    page.goto(base)
    page.wait_for_function("!!navigator.serviceWorker.controller")
    page.evaluate("""async()=>{
      await caches.open('grad1-unrelated')
      const old=await caches.open('grad1-v10')
      await old.add('science.html')
      localStorage.setItem('science-g1-q2-v2', JSON.stringify({stars:42,mastered:[1],mistakes:[2],history:[]}))
      localStorage.setItem('grad1-english','{bad')
      localStorage.setItem('grad1-arabic','{"mastered":true,"history":[null]}')
    }""")
    Pages.old=False
    page.evaluate("""async()=>{
      const next=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(1),{once:true}))
      await (await navigator.serviceWorker.ready).update()
      return Promise.race([next,new Promise((_,fail)=>setTimeout(()=>fail(Error('upgrade timeout')),30000))])
    }""")
    page.wait_for_function("caches.keys().then(a=>!a.includes('grad1-v10'))")
    assert page.evaluate("caches.has('grad1-unrelated')")
    print('scope upgrade OK')
    page.context.set_offline(True)
    page.reload()
    assert page.locator('.subject').count()==5
    images(page)
    page.screenshot(path='/tmp/subjects.png',full_page=True)
    for sub in ['math','english','arabic','science','citizenship']:
        page.goto(base)
        page.click('.subject[href*="'+sub+'"]')
        legacy=sub in ('science','citizenship')
        if legacy:
            if sub=='science':
                assert page.evaluate('S.stars===42&&S.completed.length===2')
            page.click('[data-act=lesson]')
            page.click('[data-act=cardnav][data-d="1"]')
            page.click('[data-go=games]')
            page.click('[data-act=memory]')
            page.locator('.mcard').first.click()
            assert page.locator('.mcard.up').count()==1
            page.click('nav [data-go=games]')
            page.locator('[data-act=match]').first.click()
            left=page.locator('[data-act=mleft]').first
            index=left.get_attribute('data-n')
            left.click()
            page.click(f'[data-act=mright][data-n="{index}"]')
            assert page.evaluate('ctx.score')==1
            page.click('nav [data-go=games]')
            page.locator('[data-act=sort]').first.click()
            page.wait_for_selector('.bin')
            target=page.evaluate('ctx.items[0][1]')
            page.click(f'.bin[data-k="{target}"]')
            assert page.evaluate('ctx.score')==1
            if sub=='science':
                page.click('nav [data-go=games]')
                page.click('[data-act=cycle]')
                page.click('[data-act=stage][data-n="0"]')
                assert page.locator('.chain .filled').count()==1
            page.click('nav [data-go=home]')
            page.click('a[href^="study"]')
        page.wait_for_selector('#daily')
        for width in [360,768,1440]:
            page.set_viewport_size(dict(width=width,height=900))
            images(page)
        page.set_viewport_size(dict(width=390,height=844))
        if sub=='math':
            draw(page)
            page.click('#original')
            page.click('#say')
            assert page.inner_text('#voice')
            page.click('[data-i="1"]')
            page.click('#submit')
            assert page.locator('#feedback .bad').count()
            page.reload()
            page.wait_for_selector('#resume')
            page.click('#resume')
            assert page.locator('#study .pill').first.inner_text().endswith('#1')
            page.click('#home')
            page.click('#misses')
            page.click('[data-i="0"]')
            page.click('#submit')
            assert page.locator('#feedback .good').count()
            page.click('#home')
            assert not page.locator('#misses').count()
        if sub=='arabic':
            page.screenshot(path='/tmp/arabic-home.png',full_page=True)
            assert page.evaluate("document.documentElement.dir==='rtl'")
            page.select_option('#lesson','3')
            page.click('#original')
            for s in ['أَفْ','نَا','نُ']:
                page.get_by_role('button',name=s,exact=True).press('Enter')
            page.screenshot(path='/tmp/syllables.png',full_page=True)
            page.click('#submit')
            assert page.locator('#feedback .good').count()
            page.click('#home')
            page.select_option('#lesson','-1')
        if not legacy:
            page.click('#cards')
            page.click('#submit')
            assert page.inner_text('#feedback')
            page.click('#home')
            exam(page,sub)
            page.click('#home')
        page.click('#game')
        page.locator('.pick').first.click()
        page.click('#undo')
        page.click('#home')
        page.click('#variable')
        images(page)
        page.click('#home')
        stars=int(page.inner_text('.starbox').split()[-1])
        for _ in range(2):
            page.reload()
            page.click('#daily')
            for i in range(5):
                page.locator('.pick').first.click()
                page.click('#submit')
                page.click('#submit')
            assert int(page.inner_text('.starbox').split()[-1])==stars+3
            page.click('#home')
        page.click('#parent')
        assert page.locator('.stats').count()>1
        with page.expect_download():
            page.click('#export')
        page.click('#print')
        images(page)
        page.select_option('#lesson','0')
        page.check('#answers')
        with tempfile.TemporaryDirectory() as tmp:
            target=Path(tmp)/'print.pdf'
            page.pdf(path=str(target),prefer_css_page_size=True)
            info=subprocess.check_output(['pdfinfo',target],text=True)
            assert 'A4' in info and target.stat().st_size>10000,info
        page.check('#generated')
        assert page.locator('.key p').count()
        images(page)
        print(sub,'offline daily, parent, print OK')
    page.select_option('#subject','english')
    page.wait_for_url('**/*subject=english*')
    page.click('#home')
    page.select_option('#lesson','4')
    page.click('#original')
    images(page)
    assert page.locator('.passage').count()
    page.screenshot(path='/tmp/reading.png',full_page=True)
    page.click('#parent')
    page.once('dialog',lambda d:d.accept())
    page.click('#reset')
    page.wait_for_function("localStorage.getItem('grad1-english') && !JSON.parse(localStorage.getItem('grad1-english')).stars")


if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Pages,directory=str(Path.cwd()))) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium'))
            page=browser.new_page(has_touch=True,device_scale_factor=2,viewport=dict(width=390,height=844))
            page.set_default_timeout(6000)
            errors=[]
            page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
            page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
            page.on('console',lambda msg:errors.append(str(msg.location)+msg.text) if msg.type=='error' else None)
            page.add_init_script("delete window.speechSynthesis")
            run(page,f'http://127.0.0.1:{server.server_port}/Grad1/')
            assert not errors,errors
            browser.close()
        server.shutdown()
