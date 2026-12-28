// Five adjacent lily pads keep every target reachable by touch, even at 320 px.
export function rounds(max,random=Math.random) {
  const items=[];
  for (let n=0;n<5;n++) {
    const direction=n%2===0?1:-1;
    const hops=1+Math.floor(random()*Math.min(n+2,4));
    const first=Math.floor(random()*(max-3));
    const offset=Math.floor(random()*(5-hops));
    const start=first+(direction===1?offset:4-offset);
    items.push({first,start,direction,hops,end:start+direction*hops});
  }
  return items;
}

const frog=`<svg viewBox="0 0 100 94" aria-hidden="true">
  <ellipse cx="50" cy="84" rx="42" ry="8" fill="#144955" opacity=".25"/>
  <g fill="#68b535" stroke="#23613a" stroke-width="3">
    <ellipse cx="27" cy="71" rx="23" ry="13"/><ellipse cx="73" cy="71" rx="23" ry="13"/>
    <ellipse cx="50" cy="62" rx="32" ry="24"/>
    <path d="M12 40Q5 30 16 24C12 -3 42 -3 44 17H56C58 -3 88 -3 84 24Q95 30 88 40C84 74 16 74 12 40Z" fill="#9bd744"/>
  </g>
  <path d="M34 62Q50 68 66 62Q81 84 50 84Q19 84 34 62" fill="#ffed91"/>
  <g fill="white"><circle cx="30" cy="20" r="11"/><circle cx="70" cy="20" r="11"/></g>
  <g fill="#152f49"><circle cx="32" cy="21" r="6"/><circle cx="72" cy="21" r="6"/></g>
  <g fill="white"><circle cx="34" cy="19" r="2"/><circle cx="74" cy="19" r="2"/></g>
  <g fill="#fb9875"><ellipse cx="24" cy="42" rx="7" ry="4"/><ellipse cx="76" cy="42" rx="7" ry="4"/></g>
  <path d="M36 44 Q50 57 64 44" fill="none" stroke="#173f38" stroke-width="3" stroke-linecap="round"/>
</svg>`;

export function pond(host,{sound,toggle,fx,finish}) {
  let list, i, score, max, animation;
  host.innerHTML=`<section class="pond panel">
    <div class="pondhead"><h2>Frog hops</h2><button id="pondSound" aria-label="Sound effects"></button></div>
    <div id="pondRound"></div></section>
    <button class="wide ghost" data-go="games">← Games · الألعاب</button>`;
  const body=host.querySelector('#pondRound'), audio=host.querySelector('#pondSound');
  function icon(){
    audio.setAttribute('aria-pressed',String(sound()));
    audio.textContent=sound()?'🔊 الصوت':'🔇 الصوت';
  }
  audio.onclick=()=>{toggle();icon();fx.tap();};
  icon();

  function pondView(r) {
    return `<div class="water">
      <svg class="shore" aria-hidden="true" viewBox="0 0 350 100" preserveAspectRatio="none">
        <circle cx="44" cy="33" r="26" fill="#fff" opacity=".38"/>
        <circle cx="44" cy="33" r="20" fill="#ffda70"/>
        <path fill="white" d="M65 52a10 10 0 0 1 10-10a16 16 0 0 1 30 1a10 10 0 0 1 10 9Z
          M224 34a12 12 0 0 1 13-11a18 18 0 0 1 34 1a15 15 0 0 1 14 10Z"/>
        <path fill="#8bd5bb" d="M0 90Q40 54 106 82Q143 91 181 77Q290 37 350 74V100H0Z"/>
        <path fill="#51b896" d="M0 78Q56 66 120 94Q160 102 245 86Q300 72 350 85V100H0Z"/>
        <g stroke="#29805c" stroke-width="3" fill="none">
          <path d="M322 100Q321 74 315 59M330 100Q329 64 336 46M342 100Q342 87 350 75"/>
          <path d="M315 61l-3-10M336 49l3-14" stroke="#af663c" stroke-width="7" stroke-linecap="round"/>
        </g>
      </svg>
      <div class="ripple"></div>
      <div class="pads">
        <div class="frog" style="--pos:${r.start-r.first}">${frog}</div>
        ${Array.from({length:5},(_,j)=>`<button class="leaf" data-num="${r.first+j}">${r.first+j}</button>`).join('')}
      </div>
    </div>`;
  }
  function chooser(){
    body.innerHTML=`<div class="pondintro">${frog}
      <h3 lang="ar" dir="rtl">إلى أيّ ورقة سيقفز الضفدع؟</h3>
      <p>Hop right to add. Hop left to subtract.</p>
      <p dir="rtl">للجمع اقفز يمينًا، وللطرح اقفز يسارًا. اختر ورقة الوصول.</p></div>
      <div class="row"><button data-max="10" class="primary">0 – 10</button><button data-max="20">0 – 20</button></div>`;
    body.querySelectorAll('[data-max]').forEach(b=>b.onclick=()=>{
      max=Number(b.dataset.max);list=rounds(max);score=i=0;fx.tap();play();
    });
  }
  function play(){
    const r=list[i], plus=r.direction===1;
    let tried=false, done=false;
    const equation=r.start+(plus?' + ':' − ')+r.hops;
    body.innerHTML=`<div class="pondtrack">Round ${i+1} / 5 <span>★ ${score}</span></div>
      <div class="sum" dir="ltr">${equation} = ?</div>
      <div dir="rtl" lang="ar">ابدأ من ${r.start} واقفز ${plus?'يمينًا':'يسارًا'}.</div>
      ${pondView(r)}
      <p class="pondmsg" role="status" dir="rtl">عدد القفزات المطلوبة هو ${r.hops}. اختر الورقة.</p>
      <button class="pondnext wide primary" hidden>${i===4?'نتيجتي · Finish':'التالي · Next →'}</button>`;
    const status=body.querySelector('.pondmsg'), next=body.querySelector('.pondnext');
    const leaves=body.querySelectorAll('.leaf'), sprite=body.querySelector('.frog');
    function hop(){
      const path=[{transform:'translate(0,0)'}];
      for(let j=1;j<=r.hops;j++){
        const x=100*j*r.direction;
        path.push({transform:'translate('+(x-50*r.direction)+'%,-55%)'},{transform:'translate('+x+'%,0)'});
      }
      if (sprite.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        animation=sprite.animate(path,{duration:380*r.hops,fill:'forwards'});
      } else sprite.style.setProperty('--pos',r.end-r.first);
    }
    for(const leaf of leaves) leaf.onclick=()=>{
      if(done)return;
      const guess=Number(leaf.dataset.num);
      if(guess!==r.end){
        tried=true;
        fx.no();
        leaf.classList.add('retry');
        status.textContent='حاول من '+r.start+' مرة أخرى. تحرّك ورقة واحدة في كل قفزة '+(plus?'يمينًا.':'يسارًا.');
        return;
      }
      done=true;
      if(!tried)score++;
      for(const b of leaves)b.disabled=true;
      leaf.classList.add('landed');
      body.querySelector('.pondtrack span').textContent='★ '+score;
      body.querySelector('.sum').textContent=equation+' = '+r.end;
      status.textContent=tried?'أحسنت المحاولة! وصلت إلى '+r.end+'.':'أحسنت! نجمة من أول محاولة.';
      next.hidden=false;next.focus({preventScroll:true});
      fx.ok();hop();
    };
    next.onclick=()=>{
      if(!done)return;
      done=false;animation?.cancel();
      if(++i<5)return play();
      finish(score);
      body.innerHTML=`<div class="pondintro">${frog}<h3>★ ${score} / 5</h3>
        <p dir="rtl">أتممت خمس جولات. عدد إجاباتك الصحيحة من أول محاولة هو ${score}.</p></div>
        <button class="wide primary" id="pondAgain">العب مرة أخرى · Play again</button>`;
      body.querySelector('#pondAgain').onclick=chooser;
    };
    leaves[r.start-r.first].focus({preventScroll:true});
  }
  chooser();
}
