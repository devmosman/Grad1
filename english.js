'use strict';
// English-specific activities share the main router, scoring, progress and speech settings.
const English = (() => {
  const button = (action, label, css = '', data = '') =>
    `<button class="${css}" data-act="${action}" ${data}>${label}</button>`;
  const link = (view, label, arabic) =>
    `<button data-go="${view}">${label}<small class="ar">${arabic}</small></button>`;
  const taskNumber = q => `${esc(q.lesson)} · ${q.number} · PDF p. ${q.page}`;
  const picture = q => q.asset ? `<div class="scene"><img class="sheet" src="${esc(q.asset)}" alt="${esc(q.altText)}"></div>` : '';
  const answer = q => q.example ? 'Answers will vary · Example answer — ' + esc(q.example) : esc(answerText(q));
  const count = () => QUESTIONS.length + REVIEWS.length;

  function examMenu() {
    return `<section class="panel">
      <h2>School exam</h2>
      <p>104 scored questions + 6 writing tasks. Follow the school paper in order. Check answers after finishing.</p>
      <p class="ar">تُحفظ الإجابات والموضع على الجهاز. اعرض الكتابة على ولي الأمر قبل الانتقال، فهي لا تُحفظ.</p>
      ${S.school ? button('schoolResume','Resume · متابعة الامتحان','wide primary') : ''}
      ${button('schoolStart',S.school?'Start over · ابدأ من جديد':'Start school exam · امتحان المدرسة','wide')}
      <button class="wide" data-go="key">Study the answer key · مراجعة الحلول</button>
    </section>`;
  }

  // Only save choices and the current task. Free writing and sketches stay off disk.
  function checkpoint() {
    S.school = {version:1, i:ctx.i, answers:ctx.answers};
    try { localStorage.setItem(KEY,JSON.stringify(S)); }
    catch { if ($('#checkpoint')) $('#checkpoint').textContent='Storage unavailable. Keep this page open.'; }
  }

  function valid(q, a) {
    if (q.letter) return typeof a === 'string' && /^[a-z]$/.test(a);
    if (q.type === 'multi') return Array.isArray(a) && new Set(a).size === 2 && a.length === 2 && a.every(x=>q.opts.includes(x));
    return q.opts.includes(a);
  }
  function begin(resume) {
    const saved = resume && S.school?.version === 1 ? S.school : null;
    if (!resume && S.school && !confirm('Restart this school exam? ستُستبدل الإجابات المحفوظة.')) return;
    const answers = QUESTIONS.map((q,j)=>{
      const a = saved?.answers?.[j];
      return valid(q,a) ? a : null;
    });
    const first = answers.indexOf(null);
    let i = Number.isInteger(saved?.i) ? Math.max(0,Math.min(saved.i,count()-1)) : 0;
    if (first !== -1) i = Math.min(first,i);
    go('school',{view:'school',title:'School exam',exam:true,school:true,bestKey:'school',
      list:QUESTIONS, i,answers,score:0});
  }

  function showSchool() {
    const {i,answers} = ctx, q=QUESTIONS[i], a=answers[i], r=REVIEWS[i-QUESTIONS.length];
    const source=SOURCE[i];
    const prompt = q ? `
      <p class="hint">${esc(q.hint)}</p>
      ${q.passage ? passage(q) : picture(q)}
      <h2 class="q ${q.letter?'bigword':''}">${qHTML(q)}</h2>
      ${q.letter ? `<input id="schoolLetter" class="spell" maxlength="1" autocomplete="off" autocapitalize="none" aria-label="Missing letter" value="${esc(a)}">`
        : `<div class="opts">${q.opts.map((o,j)=>{
          const on = Array.isArray(a) ? a.includes(o) : o === a;
          return button('schoolPick',esc(o),'opt'+(on?' sel':''),`data-j="${j}" aria-pressed="${on}"`);
        }).join('')}</div>`}`
      : `${picture(r)}<h2 class="q">${esc(r.s)}</h2>
        <p>Write on paper or here. Show a grown-up before moving on. Your drawing and typing are temporary.</p>
        <div id="pad" data-open="1"></div>`;
    app.innerHTML=`<section class="panel quiz">
      <div class="muted">School exam · ${i+1} / ${count()}</div>
      <div class="bar"><i style="width:${100*(i+1)/count()}%"></i></div>
      <b>${taskNumber(source)}</b>${prompt}
      <p id="checkpoint" class="muted" role="status">Progress saved on this device</p>
      <div class="row">${i?button('schoolBack','← Back'):''}
        ${button('schoolNext',i===count()-1?'Finish exam':q?'Next →':'I did it ✓','primary')}</div>
      ${button('schoolPause','Save & exit · حفظ وخروج','ghost wide')}
    </section>`;
    const next=$('[data-act=schoolNext]');
    next.disabled=!!q && !valid(q,a);
    if(q?.letter) $('#schoolLetter').oninput=e=>{
      const value=e.target.value.toLowerCase();
      answers[i]=valid(q,value)?value:null;
      next.disabled=!answers[i];checkpoint();
    };
    checkpoint();
  }
  function schoolPick(b) {
    const i=ctx.i, q=QUESTIONS[i], value=q.opts[+b.dataset.j];
    if(q.type==='multi') {
      const active=ctx.answers[i]||[];
      ctx.answers[i]=active.includes(value)?active.filter(x=>x!==value):[...active,value];
    } else ctx.answers[i]=value;
    const selected=[].concat(ctx.answers[i]);
    $$('.opt').forEach((opt,j)=>{
      const on=selected.includes(q.opts[j]);
      opt.classList.toggle('sel',on);opt.setAttribute('aria-pressed',on);
    });
    $('[data-act=schoolNext]').disabled=!valid(q,ctx.answers[i]);
    checkpoint();
  }
  function schoolNext() {
    const q=QUESTIONS[ctx.i];
    if(q && !valid(q,ctx.answers[ctx.i])) return;
    if(ctx.i<count()-1){ctx.i++;render();return;}
    // Commit only on final submission, once for the entire paper.
    if(!S.school)return;
    delete S.school;
    REVIEWS.forEach(r=>Progress.record(S,r.id,null));
    finishQuiz(ctx);
  }

  function showKey() {
    app.innerHTML=`<section class="panel"><h2>Answer key · مراجعة الحلول</h2>
      <label>Lesson · الدرس<select id="keyLesson" class="spell">
      <option value="">All lessons</option>${[...new Set(SOURCE.map(r=>r.lesson))].map(l=>`<option>${esc(l)}</option>`).join('')}
      </select></label><p>Open a question to see its answer.</p><div id="keyList"></div></section>`;
    const select=$('#keyLesson');
    select.onchange=()=>{
      $('#keyList').innerHTML=[...QUESTIONS,...REVIEWS].map((q,i)=>{
        const src=SOURCE[i];
        if(select.value && src.lesson!==select.value)return '';
        return `<details class="example"><summary><small>${taskNumber(src)}</small><br>${esc(src.text)}</summary>
          ${picture(q)}<p class="keyAnswer">${answer(q)}</p>
          <p>${esc(q.e)}</p>${evidence(q)}
          ${src.note && !src.accepted?.length ? `<p class="note">${esc(src.note)}</p>`:''}
        </details>`;
      }).join('');
    };
    select.onchange();
  }

  const sentences=q=>q.passage.match(/[^.!?]+[.!?]/g).map(s=>s.trim());
  function evidence(q) {
    if(!q.passage || !Number.isInteger(q.evidence))return '';
    return `<blockquote class="clue"><b>From the text · الدليل</b><br>${esc(sentences(q)[q.evidence])}</blockquote>`;
  }
  function passage(q) {
    const lines=sentences(q);
    return `<div class="reader">
      ${q.asset ? `<button type="button" class="expand" data-act="zoom" aria-expanded="false" aria-label="Zoom illustration">
        <img src="${esc(q.asset)}" alt="${esc(q.altText)}"><small>＋ / −</small></button>` : ''}
      <div class="passage">${lines.map((s,i)=>`<button class="sentence" data-act="sentence" data-j="${i}">${esc(s)}</button>`).join(' ')}</div>
      <div class="row">
        ${button('playText','▶ Read all','small')}
        ${button('slowText','Slow · ببطء','small','aria-pressed="false"')}
        ${button('stopText','Stop','small')}
      </div>
      <small role="status">Tap any sentence to hear it.</small>
    </div>`;
  }
  let playback=0;
  function stopReading() {
    playback++;
    hush();
    $$('.sentence').forEach(s=>s.classList.remove('activeLine'));
  }
  function play(b,single=false) {
    const reader=b.closest('.reader'), lines=$$('.sentence',reader), status=$('[role=status]',reader);
    const rate=$('[data-act=slowText]',reader).getAttribute('aria-pressed')==='true'?.55:.85;
    stopReading();
    const run=playback;
    const unavailable=()=>{status.textContent='No audio on this device · الصوت غير متاح على الجهاز';};
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return unavailable();
    function read(j) {
      if(run!==playback || !reader.isConnected)return;
      lines.forEach((el,k)=>el.classList.toggle('activeLine',k===j));
      if(!lines[j]) {status.textContent='Tap any sentence to hear it.';return;}
      const line=lines[j];
      status.textContent='Sentence '+(j+1)+' / '+lines.length;
      if(line.offsetTop!=null) {
        const box=line.parentElement;
        box.scrollTop+=line.getBoundingClientRect().top-box.getBoundingClientRect().top-12;
      }
      const u=new SpeechSynthesisUtterance(line.textContent);
      u.lang='en-US';u.rate=rate;if(voice)u.voice=voice;
      u.onend=()=>read(single?lines.length:j+1);
      u.onerror=()=>{if(run===playback){stopReading();unavailable();}};
      speechSynthesis.speak(u);
    }
    read(single?+b.dataset.j:0);
  }
  function readingMenu() {
    const texts=QUESTIONS.filter(q=>q.passage && q.number===1);
    app.innerHTML=`<section class="panel"><h2>Reading Lab · القراءة</h2>
      ${texts.map(q=>`<button class="wide" data-act="readSet" data-l="${q.lesson}">
        ${picture(q)}${esc(LESSONS[q.lesson].en)}<small class="ar">${esc(LESSONS[q.lesson].ar)} · ٥ أسئلة</small></button>`).join('')}
    </section>`;
  }
  function readingActions() {
    VIEWS.reading=readingMenu;
    Object.assign(ACTIONS,{
      readSet:b=>startQuiz({title:LESSONS[+b.dataset.l].en,list:QUESTIONS.filter(q=>q.lesson===+b.dataset.l)}),
      playText:b=>play(b),sentence:b=>play(b,true),stopText:stopReading,
      slowText:b=>{stopReading();b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');},
      zoom:b=>{b.setAttribute('aria-expanded',b.classList.toggle('enlarged'));}
    });
  }
  function install() {
    readingActions();
    const menu=VIEWS.home;
    VIEWS.home=()=>{
      menu();
      $('.hero').insertAdjacentHTML('afterend',`<div class="row">
        ${link('reading','Reading Lab','القراءة والاستماع')}
        ${link('key','Answer key','مراجعة الحلول')}
      </div>`);
    };
    NEEDS_CTX.push('school');
    Object.assign(VIEWS,{school:showSchool,key:showKey});
    Object.assign(ACTIONS,{
      schoolStart:()=>begin(false),schoolResume:()=>begin(true),schoolPick,schoolNext,
      schoolBack:()=>{if(ctx.i>0){ctx.i--;render();}},
      schoolPause:()=>{checkpoint();go('exam',null);}
    });
    const exam=VIEWS.exam;
    VIEWS.exam=()=>{exam();app.insertAdjacentHTML('afterbegin',examMenu());};
  }
  return {install,passage,evidence,stopReading};
})();
