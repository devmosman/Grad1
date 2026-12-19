import {random,mix,generate} from './practice.mjs';
import {workspace,lab} from './workspace.mjs';

const names={math:'Mathematics',english:'English',arabic:'العربية',science:'Science',citizenship:'Citizenship'};
const url=new URL(location.href);
const sub=Object.hasOwn(names,url.searchParams.get('subject'))?url.searchParams.get('subject'):'math';
const legacy=['science','citizenship'].includes(sub), ar=sub==='arabic';
const tr=(en,arabic)=>ar?arabic:en;
const $=s=>document.querySelector(s);
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(id,label,css='')=>`<button type="button" id="${id}" class="${css}">${label}</button>`;
const click=(id,fn)=>{const b=$('#'+id);if(b)b.onclick=fn;};
const seed=()=>Math.floor(Math.random()*4294967296);
const root=$('#study'), tools=$('#tools');
document.documentElement.lang=ar?'ar':'en';
document.documentElement.dir=ar?'rtl':'ltr';
$('h1').textContent=document.title=names[sub];
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});

async function load() {
  if(!legacy) {
    const response=await fetch(sub+'.json');
    if(!response.ok)throw Error('Source unavailable');
    return (await response.json()).questions;
  }
  // Load one existing classic data file, preserving its lexical scope and IDs.
  await new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='data-'+sub+'.js';script.onload=resolve;script.onerror=reject;
    document.head.append(script);
  });
  return QUESTIONS.map(q=>({
    ...q,subject:sub,source:'pdf',number:q.id+1,lessonIndex:q.lesson,lesson:LESSONS[q.lesson].en,
    text:q.s,answer:q.type==='spot'?'The smaller animal':[].concat(q.a).join(' → '),
    options:q.opts,explanation:q.e,kind:q.type||'choice'
  }));
}
const bank=await load().catch(()=>{root.textContent='Reconnect and reload · أعد الاتصال وحمّل الصفحة';return [];});
const lessons=[...new Set(bank.map(q=>q.lesson))];
const key=legacy?SUBJECT.key:'grad1-'+sub;
const state=Progress.load(key);
state.total=bank.length;
const generated=(index,n)=>generate(bank,index,n,legacy?WORDS:null);
function find(id) {
  const m=/^g1-(\d+)-(\d+)$/.exec(id);
  return m&&lessons[+m[1]]?generated(+m[1],+m[2]):bank.find(q=>q.id===id);
}
function save(){
  $('.starbox').textContent='★ '+state.stars;
  try {localStorage.setItem(key,JSON.stringify(state));}
  catch { $('.starbox').textContent+=' · ⚠ '+tr('Not saved','لم يُحفظ'); }
}
let dispose,lesson=-1;
const selected=()=>bank.filter(q=>lesson<0||q.lesson===lessons[lesson]);
function page(html,menu=true){
  dispose?.();dispose=null;
  window.speechSynthesis?.cancel();
  root.innerHTML=html;
  tools.innerHTML=(menu?`<label>${tr('Subject','المادة')}<select id="subject">${Object.entries(names).map(([k,v])=>`<option value="${k}" ${k===sub?'selected':''}>${v}</option>`).join('')}</select></label>`:'')+
    '<div class="row">'+button('home',tr('Lessons','الدروس'))+button('parent',tr('Parents','ولي الأمر'))+button('print',tr('Worksheets','أوراق عمل'))+'</div>';
  if(menu)$('#subject').onchange=e=>{
    const next=new URL(location.href);
    next.searchParams.set('subject',e.target.value);
    location.href=next;
  };
  click('home',home);click('parent',parentView);click('print',worksheets);
  window.scrollTo(0,0);
}
function route(view){
  url.searchParams.set('view',view);
  history.replaceState(null,'',url);
}
function picker(){
  return `<label>${tr('Lesson','الدرس')}<select id="lesson"><option value="-1">${tr('All lessons','جميع الدروس')}</option>${lessons.map((l,i)=>`<option value="${i}" ${lesson===i?'selected':''}>${escape(l)}</option>`).join('')}</select></label>`;
}
function practice(count=10,n=seed()){
  const rand=random(n),list=[],seen=new Set();
  for(let j=0;j<200&&list.length<count;j++){
    const q=generated(lesson<0?rand(lessons.length):lesson,rand(4294967296));
    const signature=q.text+'|'+q.options.slice().sort().join();
    if(!seen.has(signature)){seen.add(signature);list.push(q);}
  }
  return list;
}
const review=q=>q.kind==='open'||q.review;
const completed=q=>state.completed.includes(q.id);
const mastered=q=>state.mastered.includes(q.id);
function home(){
  route('lessons');
  const list=selected(), done=list.filter(completed).length;
  const mistakes=[...(legacy?[]:state.mistakes),...state.generatedMisses].map(find).filter(q=>q&&(lesson<0||q.lesson===lessons[lesson]));
  const pending=Array.isArray(state.pending)&&!legacy?state.pending.map(find).filter(Boolean):[];
  const resume=pending[0];
  page(`<section class="panel">${picker()}
    <div class="bar"><i style="width:${100*done/list.length}%"></i></div>
    <p>${done} / ${list.length} ${tr('completed','مكتمل')} · ${list.filter(mastered).length} ${tr('mastered','متقن')}</p>
    ${legacy?`<a href="${sub}.html">Learn · Practice · Games · Exam · My mistakes ↗</a>`:''}
    ${resume?button('resume',tr('Resume practice','متابعة التدريب')+' · '+escape(resume.lesson),'wide warn'):''}
    ${legacy?'':'<div class="row">'+button('original',tr('Original questions','أسئلة الورقة'),'primary')+button('cards',tr('Flashcards','بطاقات'))+button('exam',tr('Exam','اختبار'))+'</div>'}
    <div class="row">${button('variable',tr('Generated practice','تدريب مولّد'),'on')}${mistakes.length?button('misses',tr('My mistakes','أخطائي')+' · '+mistakes.length,'warn'):''}</div>
    <div class="row">${button('daily',tr('Daily challenge','تحدّي اليوم')+(state.daily===Progress.day()?' ✓':' · +3 ★'),'primary')}
    ${button('game',tr(sub==='math'?'Equation puzzle':'Word scramble','لعبة الترتيب'))}</div>
    <p class="muted">${tr('Day streak','أيام متتالية')} ${state.streak} · ${tr('Best','الأفضل')} ${Number(state.longest)||0}</p>
    <div id="lab"></div><div id="workspace"></div></section>`);
  $('#lesson').onchange=e=>{lesson=+e.target.value;home();};
  click('original',()=>start(list,'source'));
  click('cards',()=>start(list,'cards'));
  click('exam',()=>start(list,'exam'));
  click('resume',()=>start(pending,'source'));
  click('variable',()=>start(practice(),'generated'));
  click('misses',()=>start(mistakes,'review'));
  click('daily',()=>{
    const n=Progress.day().split('-').reduce((n,v)=>n*100+Number(v),0);
    const pool=bank.filter(q=>!review(q)&&!q.ambiguity&&q.kind==='choice');
    start(mix(pool,random(n)).slice(0,5),'daily');
  });
  click('game',()=>{
    const pool=ar?bank.filter(q=>q.kind==='order'&&!q.review):sub==='math'?bank.filter(q=>/^\d+\+\d+$/.test(q.equation)):legacy?WORDS.map(w=>({focus:w[1],explanation:w[3]})):bank.filter(q=>q.focus&&!q.focus.includes(' '));
    start(mix(pool,random(seed())).slice(0,5).map(q=>{
      const word=sub==='math'?q.equation+'='+q.answer:q.focus;
      const parts=ar?q.options:sub==='math'?word.match(/\d+|[+=]/g):[...word.replaceAll(' ','')];
      return {...q,kind:'order',options:parts,answer:ar?q.answer:parts.join(' '),text:ar?q.text:'Rebuild: '+word,source:'game',asset:null,focus:null};
    }),'game');
  });
  work();
}
function work(){
  if(sub==='math')lab($('#lab'));
  dispose=workspace($('#workspace'),ar);
}
function speak(text){
  const fallback=()=>{if($('#voice'))$('#voice').textContent=tr('No voice available. Read the text above.','الصوت غير متاح. اقرأ النص أعلاه.');};
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fallback();
  const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith(ar?'ar':'en'));
  if(!voice&&speechSynthesis.getVoices().length)return fallback();
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text.replace(/_+/g,tr(' blank ',' فراغ ')));
  u.lang=ar?'ar-SA':'en-US';u.rate=.8;if(voice)u.voice=voice;
  u.onerror=fallback;speechSynthesis.speak(u);
}
const picture=(path,alt,css='')=>`<img class="${css}" src="${escape(path)}" alt="${escape(alt)}">`;
const oldPic=x=>picture(SUBJECT.imgDir+x.toLowerCase()+'.webp',x,'scenePic');
const option=(q,x)=>q.pics?oldPic(x):escape(x);
function prompt(q,print=false) {
  const focus=q.focus&&['Common or proper','Phonics A'].includes(q.lesson);
  const text=escape(q.corrected||q.text);
  const hint={'Phonics A':'Choose the meaning of the underlined word.','Phonics B':'Supply the missing letter.',Verbs:'Circle the verb.', 'Common or proper':'Is the underlined noun common or proper?'}[q.lesson];
  return (q.passage?'<p class="passage">'+escape(q.passage)+'</p>':'')+
    (q.asset?picture(q.asset,q.alt||'Original worksheet: '+q.text):'')+
    (q.scene||[]).map(oldPic).join('')+(q.spot?oldPic(q.spot.img):'')+
    (hint&&q.source==='pdf'?'<strong>'+hint+'</strong>':'')+
    '<h2>'+(focus?text.replace(escape(q.focus),'<u>'+escape(q.focus)+'</u>'):text)+'</h2>'+
    (q.ambiguity?'<p class="note">'+(q.subject==='math'?escape(q.notice||q.note):tr('Review with an adult','للمراجعة مع المعلّم'))+'</p>':'')+
    (print&&q.kind!=='order'?q.options.map(o=>option(q,o)).join('　'):'');
}
function printOrder(q) {
  if(q.kind!=='order')return '';
  if(q.pics)return mix(q.options,random(77+q.number)).map(oldPic).join('');
  return q.source==='generated'?q.options.map(escape).join(' – '):'';
}
function solution(q) {
  return (review(q)?tr('Example for review','مثال للمراجعة')+' · ':'')+
    '<b>'+[q.answer,...(q.accepted||[])].map(escape).join(' / ')+'</b> · '+escape(q.explanation)+
    (q.note?' · '+escape(q.note):'');
}
function matches(q,value){
  const answers=[q.answer,...(q.accepted||[])];
  if(q.kind==='family'){
    const normal=s=>s.replace(/\s/g,'').replaceAll('−','-').split(',').sort().join(',');
    return normal(value)===normal(q.answer);
  }
  return answers.includes(q.kind==='letter'?value.toLowerCase().trim():value);
}
function record(q,result,mode){
  if(mode==='game'||mode==='cards')return;
  Progress.record(state,q.id,result);
  if(result!==null){
    const source=q.source==='pdf';
    const field=source?'mistakes':'generatedMisses';
    state[field]=state[field].filter(id=>id!==q.id);
    if(!result) {
      state[field].push(q.id);state.wrong[q.id]=(state.wrong[q.id]||0)+1;
    } else {
      if(source&&!mastered(q))state.mastered.push(q.id);
      if(mode!=='daily')state.stars++;
    }
  }
  save();
}
function start(list,mode) {
  if(!list.length)return home();
  const exam=mode==='exam',cards=mode==='cards';
  let i=0;
  const results=[];
  function show(){
    const q=list[i];
    if(mode==='source'){state.pending=list.slice(i).map(item=>item.id);save();}
    const order=q.kind==='order';
    const options=order?mix(q.options,random(seed())):q.options;
    if(order&&options.join(' ')===q.answer) options.push(options.shift());
    const picked=[];
    const title=q.source==='generated'?tr('Generated','مولّد'):mode==='game'?tr('Game','لعبة'):tr('Original','الورقة')+' · '+(q.page?'p.'+q.page+' ':'')+'#'+q.number;
    page(`<section class="panel">
      <span class="pill">${title}</span> ${escape(q.lesson)} · ${i+1}/${list.length}
      <div class="bar"><i style="width:${100*i/list.length}%"></i></div>
      ${prompt(q)}
      ${button('say',tr('Read aloud','استمع'),'small')} <span id="voice"></span>
      <div id="inputs">
      ${cards?'':order?'<p id="picked" class="answer on"></p>'+button('undo',tr('Undo','تراجع'),'small'):''}
      ${cards?'':['open','family','letter'].includes(q.kind)?
        q.kind==='family'?[1,2,3,4].map(j=>`<label>Equation ${j}<input class="entry" placeholder="a+b=c"></label>`).join(''):
        '<label>'+ (q.kind==='open'?'Type or use the writing pad below. Check with an adult.':'One letter')+(q.kind==='open'?'<textarea class="entry"></textarea>':'<input class="entry" maxlength="1" autocomplete="off">')+'</label>':
        '<div class="row">'+options.map((x,j)=>`<button class="pick" data-i="${j}">${option(q,x)}</button>`).join('')+'</div>'}
      </div>
      <div id="lab"></div><div id="workspace"></div>
      <div id="feedback" role="status"></div>
      ${button('submit',cards?tr('Flip','اقلب'):exam?tr('Submit','تسجيل'):review(q)?tr('Review','مراجعة'):tr('Check','تحقق'),'primary wide')}
    </section>`,false);
    if(!exam)work();
    else dispose=workspace($('#workspace'),ar);
    if(q.kind==='open')$('#workspace details').open=true;
    click('say',()=>speak([q.passage,q.corrected||q.text,cards?q.focus:''].filter(Boolean).join(' ')));
    const picks=[...document.querySelectorAll('.pick')];
    const entries=[...document.querySelectorAll('.entry')];
    const value=()=>entries.length?entries.map(b=>b.value).join(','):picked.map(j=>options[j]).join(' ');
    function update(){
      picks.forEach((b,j)=>{
        b.setAttribute('aria-pressed',picked.includes(j));
        b.disabled=order&&picked.includes(j);
      });
      if(order)$('#picked').textContent=value()||'…';
      $('#submit').disabled=!cards&&!review(q)&&(order?picked.length!==options.length:entries.length?entries.some(b=>!b.value.trim()):!picked.length);
    }
    entries.forEach(b=>b.oninput=update);
    picks.forEach((b,j)=>b.onclick=()=>{if(!order)picked.length=0;picked.push(j);update();});
    click('undo',()=>{picked.pop();update();});update();
    function next(){if(++i<list.length)show();else finish();}
    click('submit',()=>{
      const result=review(q)||cards?null:matches(q,value());
      results.push(result);
      if(exam)return next();
      record(q,result,mode);
      $('#inputs').querySelectorAll('button,input,textarea').forEach(b=>b.disabled=true);
      $('#feedback').innerHTML=`<div class="answer ${result===null?'on':result?'good':'bad'}">${result===null?'':result?'✓ ':'✗ '}${solution(q)}</div>`+
        (result===false?button('retry',tr('Try again','حاول مجددًا')):'');
      click('retry',()=>{results.pop();show();});
      $('#submit').textContent=tr('Next','التالي');
      $('#submit').onclick=next;
      $('#submit').focus();
      if(cards)click('say',()=>speak(q.focus||q.answer));
    });
  }
  function finish(){
    const score=results.filter(Boolean).length, total=results.filter(v=>v!==null).length;
    if(exam)list.forEach((q,j)=>record(q,results[j],mode));
    if(mode==='daily')Progress.daily(state);
    if(mode==='source')delete state.pending;
    if(exam||mode==='daily'){
      state.history.unshift({title:mode,score,total,exam,t:Date.now()});
      state.history=state.history.slice(0,30);
    }
    save();
    page(`<section class="panel"><h2>${tr('Finished','أحسنت')} ${total?score+' / '+total:''}</h2>
    ${button('again',tr('Again','مرة أخرى'),'primary')}
    ${list.map((q,j)=>results[j]===true||cards?'':'<p>'+escape(q.text)+'<br>'+solution(q)+'</p>').join('')}</section>`);
    click('again',()=>start(list,mode));
  }
  show();
}

function parentView(){
  route('parent');
  const stats=Object.entries(state.stats).map(([id,v])=>({q:find(legacy&&/^\d+$/.test(id)?+id:id),...v})).filter(r=>r.q);
  function summary(title,list){
    const rows=stats.filter(r=>list.some(q=>q.lesson===r.q.lesson));
    const tries=rows.reduce((s,r)=>s+r.tries,0), hits=rows.reduce((s,r)=>s+r.hits,0);
    const accuracy=tries?Math.round(100*hits/tries):null;
    const graded=list.filter(q=>!review(q));
    return `<div class="stats"><strong>${escape(title)}</strong>
      ${accuracy!==null&&accuracy<70?'<span class="pill warn">'+tr('Needs practice','يحتاج تدريبًا')+'</span>':''}
      <br>${tr('Completed','مكتمل')} ${list.filter(completed).length}/${list.length} ·
      ${tr('Mastered','متقن')} ${graded.filter(mastered).length}/${graded.length}<br>
      ${tr('Attempts','محاولات')} ${tries} · ${tr('Accuracy','الدقة')} ${accuracy===null?'—':accuracy+'%'}</div>`;
  }
  const missed=stats.filter(r=>Number.isFinite(r.missed)).sort((a,b)=>b.missed-a.missed).slice(0,8);
  page(`<section class="panel">
    <h2>${tr('Progress on this device','تقدّمك على هذا الجهاز')}</h2>
    ${summary(names[sub],bank)}
    <small>${tr('Completion counts original items seen through submission. Mastery requires a correct answer. Accuracy includes new graded practice attempts.','الإكمال للأسئلة الأصلية المُرسلة، والإتقان للإجابات الصحيحة، والدقة للمحاولات المسجلة منذ التحديث.')}</small>
    ${lessons.map(l=>summary(l,bank.filter(q=>q.lesson===l))).join('')}
    <h3>${tr('Recent mistakes','الأخطاء الأخيرة')}</h3>
    ${missed.map(r=>'<p>'+escape(r.q.text)+' · '+escape(r.q.answer)+'</p>').join('')||'—'}
    <h3>${tr('Activity · questions per day','النشاط · عدد الأسئلة يوميًا')}</h3>
    ${Object.entries(state.days).slice(-14).reverse().map(([d,n])=>'<span class="pill">'+escape(d)+' · '+n+'</span>').join('')||'—'}
    <h3>${tr('Exams & challenges','الاختبارات والتحديات')}</h3>
    ${state.history.map(h=>'<p>'+escape(h.title)+' · '+new Date(h.t).toLocaleDateString()+' · '+h.score+'/'+h.total+'</p>').join('')||'—'}
    <div class="row">${button('export',tr('Export progress','تصدير التقدّم'))}${button('reset',tr('Reset subject','مسح تقدّم المادة'),'warn')}</div></section>`);
  click('export',()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
    a.download=sub+'-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
  click('reset',()=>{
    if(confirm(tr('Delete progress and stars for ','مسح التقدم والنجوم في ')+names[sub]+'?')){
      localStorage.setItem(key,'{}');location.reload();
    }
  });
}
function worksheets(){
  route('print');
  page(`<section class="controls panel">${picker()}
    <label><input type="checkbox" id="generated"> ${tr('Generated practice','تدريب مولّد')}</label>
    <label><input type="checkbox" id="answers"> ${tr('Include answer key','أضف الإجابات')}</label>
    ${button('paper',tr('Print A4','طباعة A4'),'primary wide')}</section><section id="paperBody"></section>`);
  let list;
  function preview(){
    $('#paperBody').innerHTML='<h2>'+names[sub]+' · '+($('#generated').checked?tr('Generated','مولّد'):tr('Original','الورقة'))+'</h2>'+
      list.map((q,j)=>`<article class="task"><b>${j+1} · ${escape(q.lesson)}</b>
        ${prompt(q,true)}${printOrder(q)}
        <div class="lines"></div></article>`).join('')+
      ($('#answers').checked?'<section class="key"><h2>'+tr('Answer key','الإجابات')+'</h2>'+list.map((q,i)=>'<p>'+(i+1)+' · '+solution(q)+'</p>').join('')+'</section>':'');
  }
  function refresh(){lesson=+$('#lesson').value;list=$('#generated').checked?practice():selected();preview();}
  $('#lesson').onchange=$('#generated').onchange=refresh;
  $('#answers').onchange=preview;
  click('paper',async()=>{await Promise.all([...document.images].map(img=>img.decode()));window.print();});
  refresh();
}
if(bank.length){
  save();
  const view=url.searchParams.get('view');
  if(view==='parent')parentView();else if(view==='print')worksheets();else home();
}
