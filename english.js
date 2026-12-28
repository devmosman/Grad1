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

  // The paper is taken in parts, with a rest screen between them. Marks still come once, at the end.
  const parts=()=>{
    const list=Object.keys(SECTIONS).map(sec=>{
      const at=QUESTIONS.flatMap((q,i)=>q.sec===sec?[i]:[]);
      return {name:sec,ar:SECTIONS[sec].ar,icon:SECTIONS[sec].icon,from:at[0],size:at.length};
    });
    return [...list,{name:'Writing',ar:'الكتابة',icon:'✍️',from:QUESTIONS.length,size:REVIEWS.length}];
  };
  const partOf=i=>parts().findLastIndex(p=>p.from<=i);

  function examMenu() {
    const at=S.school?partOf(S.school.i):-1;
    return `<section class="panel">
      <h2>School exam</h2>
      <p>The school paper in 5 parts. Rest after any part and come back later. Answers are checked at the end.</p>
      <p>${parts().map((p,j)=>`<span class="pill">${j<at?'✓':p.icon} ${p.name} · ${p.size}</span>`).join('')}</p>
      <p class="ar">تُحفظ الإجابات والموضع على الجهاز. اعرض الكتابة على ولي الأمر قبل الانتقال، فهي لا تُحفظ.</p>
      ${S.school ? button('schoolResume','Resume · متابعة الامتحان','wide primary') : ''}
      ${button('schoolStart',S.school?'Start over · ابدأ من جديد':'Start school exam · امتحان المدرسة','wide')}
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
      return valid(q,a) || (q.type==='multi' && Array.isArray(a) && a.length===1 && q.opts.includes(a[0])) ? a : null;
    });
    const first = answers.findIndex((a,j)=>!valid(QUESTIONS[j],a));
    let i = Number.isInteger(saved?.i) ? Math.max(0,Math.min(saved.i,count()-1)) : 0;
    if (first !== -1) i = Math.min(first,i);
    go('school',{view:'school',title:'School exam',exam:true,school:true,bestKey:'school',
      list:QUESTIONS, i,answers,score:0});
  }

  function rest() {
    const all=parts(), j=partOf(ctx.i);
    app.innerHTML=`<section class="panel center"><div class="emoji">🎉</div>
      <h2>Part ${j} of ${all.length} done!</h2>
      <p class="ar">أحسنت! انتهى جزء ${all[j-1].ar}. التالي: ${all[j].ar} (${all[j].size}).</p>
      ${button('schoolContinue','Next part · '+all[j].icon+' '+all[j].name+' →','wide primary')}
      ${button('schoolPause','Rest now · أكمل لاحقًا','wide')}
    </section>`;
    checkpoint();
  }
  function showSchool() {
    if(ctx.rest)return rest();
    const all=parts(), part=partOf(ctx.i), here=all[part], n=ctx.i-here.from+1;
    const {i,answers} = ctx, q=QUESTIONS[i], a=answers[i], r=REVIEWS[i-QUESTIONS.length];
    const source=SOURCE[i];
    const prompt = q ? `
      <p class="hint">${esc(q.hint)}</p>
      ${q.passage ? passage(q) : picture(q)}
      <h2 class="q ${q.letter?'bigword':''}">${qHTML(q)}</h2>
      ${q.letter ? `<input id="schoolLetter" class="spell" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="none" aria-label="Missing letter" value="${esc(a)}">`
        : `<div class="opts">${q.opts.map((o,j)=>{
          const on = Array.isArray(a) ? a.includes(o) : o === a;
          return button('schoolPick',esc(o),'opt'+(on?' sel':''),`data-j="${j}" aria-pressed="${on}"`);
        }).join('')}</div>`}`
      : `${picture(r)}<h2 class="q">${esc(r.s)}</h2>
        <p>Write on paper or here. Show a grown-up before moving on. Your drawing and typing are temporary.</p>
        <div id="pad" data-open="1"></div>`;
    app.innerHTML=`<section class="panel quiz">
      <div class="muted">School exam · Part ${part+1} of ${all.length} · ${here.icon} ${here.name} · ${n} / ${here.size}</div>
      <div class="bar"><i style="width:${100*n/here.size}%"></i></div>
      <b>${taskNumber(source)}</b>${prompt}
      <p id="checkpoint" class="muted" role="status">Progress saved on this device</p>
      <div class="row">${i?button('schoolBack','← Back'):''}
        ${button('schoolNext',i===count()-1?'Finish exam':q?'Next →':'I did it ✓','primary')}</div>
      ${button('schoolPause','Save & exit · حفظ وخروج','ghost wide')}
    </section>`;
    const next=$('[data-act=schoolNext]');
    next.disabled=!!q && !valid(q,a);
    if(q?.letter) $('#schoolLetter').oninput=e=>{
      // Typing again replaces the letter, so a child never has to delete first.
      const letter=t=>(t||'').toLowerCase().replace(/[^a-z]/g,'').slice(-1);
      const value=letter(e.data)||(e.data?answers[i]||'':letter(e.target.value));
      e.target.value=value;
      answers[i]=valid(q,value)?value:null;
      next.disabled=!answers[i];checkpoint();
    };
    checkpoint();
  }
  function schoolPick(b) {
    const i=ctx.i, q=QUESTIONS[i], value=q.opts[+b.dataset.j];
    if(q.type==='multi') {
      const active=ctx.answers[i]||[];
      if(active.length===2 && !active.includes(value))return;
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
    if(ctx.i<count()-1){
      const before=partOf(ctx.i);
      ctx.i++;
      ctx.rest=partOf(ctx.i)!==before;
      render();return;
    }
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
        return `<details class="example"><summary><small>${taskNumber(src)}</small><br>${esc(src.corrected || src.text)}</summary>
          ${src.corrected ? '<p class="muted">Original worksheet · '+esc(src.text)+'</p>' : ''}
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
    const rate=$('[data-act=slowText]',reader).getAttribute('aria-pressed')==='true' ? 0.55 : 0.85;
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
  const spellingWords = () => QUESTIONS.filter(q=>q.letter);
  function mistakes() {
    return spellingWords().filter(q=>S.spelling?.[q.id]?.missed ?? S.mistakes.includes(q.id));
  }
  function phonicsMenu() {
    const pending=mistakes().length;
    app.innerHTML=`<section class="panel"><h2>Phonics Lab · الحروف</h2>
      <p>Listen, fill the gap, then spell the word.</p>
      ${['1 · Pick a letter · اختر','2 · Drag or tap · اسحب أو اضغط','3 · Type the word · اكتب الكلمة'].map((label,j)=>
        button('spellStart',label,'wide','data-level="'+j+'"')).join('')}
      ${pending?button('spellStart','Try missed words · راجع أخطاءك ('+pending+')','wide warn','data-level="0" data-missed="1"'):''}
    </section>`;
  }
  function startSpelling(b) {
    const list=b.dataset.missed?mistakes():spellingWords();
    if(!list.length)return phonicsMenu();
    go('spell',{view:'spell',level:+b.dataset.level,list:shuffle(list),i:0,score:0});
  }
  function spellRound() {
    const c=ctx,q=c.list[c.i];
    if(!q) {
      app.innerHTML=`<section class="panel center"><h2>Phonics · ${c.score} / ${c.list.length} first try</h2>
        ${link('phonics','Choose a level','اختر المستوى')}
        ${mistakes().length?button('spellStart','Try missed words','wide warn','data-level="0" data-missed="1"'):''}</section>`;
      return;
    }
    const typing=c.level===2, drag=c.level===1;
    const [before,after]=q.s.split('_');
    app.innerHTML=`<section class="panel center">
      <div class="muted">Phonics · Level ${c.level+1} · ${c.i+1} / ${c.list.length}</div>
      ${picture(q)}
      ${button('spellListen','🔊 Listen · استمع','small')}
      <p class="hint">${typing?'Type the whole word.':drag?'Drag a letter to the box or tap it.':'Pick the missing letter.'}</p>
      ${typing ? '<form id="typeWord"><input class="spell" aria-label="Type the word" autocapitalize="none" spellcheck="false" autocomplete="off"><button class="primary">Check ✓</button></form>' :
        `<div class="word">${esc(before)}<span id="dropLetter">_</span>${esc(after)}</div>
        <div class="row letters">${shuffle(q.opts).map(o=>button('spellLetter',esc(o),'tile',`data-value="${esc(o)}"`)).join('')}</div>`}
      <p id="spellResult" role="status"></p>
      <button class="primary wide" data-act="spellNext" hidden>Next →</button>
      <button class="ghost wide" data-go="phonics">Levels · المستويات</button></section>`;
    if(typing) {
      $('#typeWord').onsubmit=e=>{e.preventDefault();checkWord($('#typeWord input').value);};
      $('#typeWord input').focus({preventScroll:true});
    }
    if(drag)$$('[data-act=spellLetter]').forEach(bindDrag);
    if(S.autoRead)speak(q.say);
  }
  function bindDrag(b) {
    let start;
    b.style.touchAction='none';
    b.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      start=[e.clientX,e.clientY];
      b.setPointerCapture(e.pointerId);
    };
    b.onpointermove=e=>{
      if(!start||!e.isPrimary)return;
      b.style.transform=`translate(${e.clientX-start[0]}px,${e.clientY-start[1]}px)`;
    };
    const reset=()=>{start=null;b.style.transform='';};
    b.onpointercancel=reset;
    b.onpointerup=e=>{
      if(!start||!e.isPrimary)return;
      const moved=Math.hypot(e.clientX-start[0],e.clientY-start[1])>8;
      reset();
      if(!moved)return;
      // Ignore the click synthesized by the browser after a drag, even on a missed drop.
      const skip=event=>event.stopPropagation();
      b.addEventListener('click',skip,{once:true});
      setTimeout(()=>b.removeEventListener('click',skip),400);
      const r=$('#dropLetter').getBoundingClientRect();
      if(e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom)checkWord(b.dataset.value);
    };
  }
  function checkWord(input) {
    const c=ctx,q=c.list[c.i], value=input.trim().toLowerCase();
    if(!value||c.done)return;
    const ok=value===(c.level===2?q.say:q.a);
    S.spelling??={};
    const stat=S.spelling[q.id]??={tries:0,hits:0};
    stat.tries++;stat.hits+=Number(ok);stat.missed=!ok;
    if(!ok){
      c.retry=true;sfx.no();
      $('#spellResult').textContent='Try again · Listen for the sounds.';
      if($('#typeWord input'))$('#typeWord input').select();
    }else{
      c.done=true;
      if(!c.retry){c.score++;addStars(1);}
      sfx.ok();speak(q.say);
      $('#spellResult').textContent='✓ '+q.say+' · '+q.e;
      if($('#dropLetter'))$('#dropLetter').textContent=q.a;
      $$('.letters button,#typeWord input,#typeWord button').forEach(el=>el.disabled=true);
      $('[data-act=spellNext]').hidden=false;
      $('[data-act=spellNext]').focus();
    }
    save();
  }

  // Practice games use transient quizzes. They cannot change school mastery.
  function listenGame() {
    const words=spellingWords();
    const list=pick(words,8).map(q=>({
      id:'listen-'+q.id,sec:'Phonics',nomark:true,s:'Which word did you hear?',
      say:q.say,a:q.say,reveal:q.asset,altText:q.altText,      // the picture would give the word away
      opts:[q.say,...pick(words.filter(w=>w!==q),2).map(w=>w.say)],e:q.e
    }));
    startQuiz({title:'Listen & find',list,transient:true,bestKey:'listen'});
  }
  function sentenceGame() {
    const list=shuffle(REVIEWS).map(q=>{
      const parts=marked(q.example.split(' '));
      return {id:'sentence-'+q.id,sec:'Grammar',nomark:true,type:'order',s:'Listen, then build the sentence.',
        hint:'speechSynthesis' in window ? 'Start with the capital letter. End with the full stop.' : q.example,
        asset:q.asset,altText:q.altText,say:q.example,a:parts,opts:parts,e:q.example};
    });
    startQuiz({title:'Sentence builder',list,transient:true,bestKey:'sentences'});
  }
  function labActions() {
    NEEDS_CTX.push('spell');
    Object.assign(VIEWS,{phonics:phonicsMenu,spell:spellRound});
    Object.assign(ACTIONS,{
      spellStart:startSpelling,spellLetter:b=>checkWord(b.dataset.value),
      spellListen:()=>speak(ctx.list[ctx.i].say),
      spellNext:()=>{ctx.i++;ctx.retry=ctx.done=false;render();},
      listenGame,sentenceGame
    });
    const games=VIEWS.games;
    VIEWS.games=()=>{
      games();
      $('.grid').insertAdjacentHTML('beforeend',`
        ${button('listenGame','🔊 Listen & find<small class="ar">اسمع واختر</small>','tile')}
        ${button('sentenceGame','🔠 Sentence builder<small class="ar">رتّب الجملة</small>','tile')}
        ${link('phonics','Phonics Lab','تدريب الحروف')}`);
    };
  }

  const rubric=['Capital letter · حرف كبير','Word spacing · المسافات','Full stop · النقطة'];
  function writingTools(r) {
    const saved=S.rubric?.[r.id];
    return `<details class="example"><summary>Arrange an example sentence · ترتيب جملة</summary>
      <div id="draft" class="picked" role="status"></div>
      <div class="row">${shuffle(r.example.split(' ')).map(w=>button('draftWord',esc(w),'small')).join('')}</div>
      ${button('draftReset','Reset','small')}
    </details>
    <button class="wide" data-act="trace" aria-pressed="false">Trace dotted letters · تتبّع الحروف</button>
    <small>Type below or draw on the lines. Show an adult before moving on.</small>
    <div id="pad" data-open="1" data-guide="${esc(r.example)}"></div>
    <details class="example"><summary>Adult review · تقييم ولي الأمر</summary>
      ${rubric.map((text,i)=>`<label class="criterion"><input type="checkbox" ${saved?.[i]===true?'checked':''}> ${text}</label>`).join('')}
      ${button('rate','Save review · حفظ التقييم','wide')}
      <div role="status" id="rated"></div>
    </details>`;
  }
  function writingActions() {
    ACTIONS.draftWord=b=>{
      b.disabled=true;
      const draft=$('#draft');
      draft.textContent=(draft.textContent+' '+b.textContent).trim();
      if(!$('[data-act=draftWord]:enabled')) {
        draft.classList.add(draft.textContent===REVIEWS[ctx.i].example?'good':'bad');
      }
    };
    ACTIONS.draftReset=()=>{
      $('#draft').textContent='';$('#draft').className='picked';
      $$('[data-act=draftWord]').forEach(b=>b.disabled=false);
    };
    ACTIONS.trace=b=>{
      const pad=$('#pad');
      b.setAttribute('aria-pressed',pad.classList.toggle('trace'));
      if($('details',pad))$('details',pad).open=true;
      pad.scrollIntoView({block:'nearest'});
    };
    ACTIONS.rate=()=>{
      S.rubric??={};
      S.rubric[REVIEWS[ctx.i].id]=$$('.criterion input').map(el=>el.checked);
      save();$('#rated').textContent='✓ تم حفظ التقييم';
    };
  }

  function skills() {
    const sections=Object.keys(SECTIONS);
    const rows=sections.map(sec=>{
      const qs=QUESTIONS.filter(q=>q.sec===sec);
      const totals=qs.reduce((v,q)=>{
        const stat=S.stats[q.id];
        if(stat){v.tries+=stat.tries;v.hits+=stat.hits;}
        return v;
      },{tries:0,hits:0});
      const accuracy=totals.tries?Math.round(100*totals.hits/totals.tries):null;
      const suggestion=accuracy===null?'ابدأ التدريب':accuracy<70?'يحتاج تدريبًا':accuracy<90?'راجع الأخطاء':'ممتاز';
      return `<div class="skill"><b>${SECTIONS[sec].ar} · ${sec}</b>
        <p>${accuracy===null?'—':accuracy+'%'} · ${totals.tries} محاولة · ${suggestion}</p>
        <button class="small" data-act="section" data-s="${sec}">تدريب</button></div>`;
    }).join('');
    const ratings=REVIEWS.map(r=>S.rubric?.[r.id]).filter(a=>Array.isArray(a)&&a.length===3);
    const words=mistakes().map(q=>esc(q.say));
    return `<section class="panel" dir="rtl"><h2>مهارات الإنجليزية</h2>
      <p class="muted">الدقة من إجابات الورقة المسجّلة. تقييم الكتابة يدوي ومستقل.</p>
      ${rows}
      ${link('key','🔑 Answer key','مفتاح إجابات الورقة لولي الأمر')}
      <h3>كلمات للمراجعة</h3><p>${words.join(' · ')||'لا توجد كلمات معلّقة'}</p>
      ${link('phonics','Phonics Lab','تدريب الحروف')}
      <h3>الكتابة · قيّم ولي الأمر ${ratings.length} من 6</h3>
      ${ratings.length?rubric.map((label,j)=>`<p>${label} · ${ratings.filter(r=>r[j]===true).length}/${ratings.length}</p>`).join(''):''}
      ${link('writing','Writing corner','التقييم والتدريب')}</section>`;
  }
  function install() {
    labActions();
    writingActions();
    const parentPage=VIEWS.parent;
    VIEWS.parent=()=>{parentPage();$('.panel').insertAdjacentHTML('afterend',skills());};
    readingActions();
    const menu=VIEWS.home;
    VIEWS.home=()=>{
      menu();
      $('[data-go=writing]')?.remove();
      $('.daily').insertAdjacentHTML('afterend',`<div class="row labs">
        ${link('phonics','🔡<br>Phonics','الحروف')}
        ${link('reading','📖<br>Reading','القراءة')}
        ${link('writing','✍️<br>Writing','الكتابة')}
      </div>`);
    };
    NEEDS_CTX.push('school');
    Object.assign(VIEWS,{school:showSchool,key:showKey});
    Object.assign(ACTIONS,{
      schoolStart:()=>begin(false),schoolResume:()=>begin(true),schoolPick,schoolNext,
      schoolBack:()=>{if(ctx.i>0){ctx.i--;render();}},
      schoolContinue:()=>{ctx.rest=false;render();},
      schoolPause:()=>{checkpoint();go('exam',null);}
    });
    const exam=VIEWS.exam;
    VIEWS.exam=()=>{exam();app.insertAdjacentHTML('afterbegin',examMenu());};
  }
  return {install,writingTools,passage,evidence,stopReading};
})();
