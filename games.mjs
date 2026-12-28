// Four five-round games on one frame: syllable train, tens market, who lives here, story theater.
import { counters } from './math-steps.mjs';

const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix=(list,random=Math.random)=>{
  const a=[...list];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
};
const move=(el,frames,options)=>!still()&&el.animate?el.animate(frames,options):null;

/* ---------- content ---------- */
// The first five words and their parts are the school's own (Arabic sheet, question 4).
export const WORDS=[
  ['أَفْنَانُ',['أَفْ','نَا','نُ'],'👧'],['فُصُولُ',['فُ','صُو','لُ'],'🏫'],['لَيْمُونُ',['لَيْ','مُو','نُ'],'🍋'],
  ['مَدْرَسَةُ',['مَدْ','رَ','سَ','ةُ'],'🏫'],['عُصْفُورُ',['عُصْ','فُو','رُ'],'🐦'],
  ['كِتَابُ',['كِ','تَا','بُ'],'📖'],['حِصَانُ',['حِ','صَا','نُ'],'🐴'],['مَسْجِدُ',['مَسْ','جِ','دُ'],'🕌'],
  ['شَجَرَةُ',['شَ','جَ','رَ','ةُ'],'🌳'],['حَدِيقَةُ',['حَ','دِي','قَ','ةُ'],'🏞️'],['رُسُومُ',['رُ','سُو','مُ'],'🎨'],
  ['نُورَةُ',['نُو','رَ','ةُ'],'👧']
];
export const part=s=>s.includes('ْ')?`«${s}» فيه حرف ساكن`:/[اوي]$/.test(s)?`«${s}» فيه مدّ`:'';
export const trainRounds=(random=Math.random)=>mix([...mix(WORDS.slice(0,5),random).slice(0,3),...mix(WORDS.slice(5),random).slice(0,2)],random);

export const HOMES={
  ocean:['Ocean','المحيط'],desert:['Desert','الصحراء'],wetland:['Wetland','الأرض الرطبة'],
  forest:['Forest','الغابة'],meadow:['Meadow','المرج']
};
// The wrong homes are listed by hand, so an animal is never marked wrong for a place where it can also live.
export const ANIMALS=[
  {pic:'sci/fish',en:'Fish',ar:'السمكة',home:'ocean',not:['desert','forest','meadow'],why:'Fish live in the deep salt water of the ocean.',whyAr:'السمك يعيش في ماء المحيط المالح العميق.'},
  {pic:'camel',en:'Camel',ar:'الجمل',home:'desert',not:['ocean','wetland','forest'],why:'A camel can walk on hot sand and go a long time without water.',whyAr:'الجمل يمشي على الرمل الحار ويصبر طويلًا بلا ماء.'},
  {pic:'sci/duck',en:'Duck',ar:'البطة',home:'wetland',not:['desert','forest'],why:'A duck swims and finds food in shallow water.',whyAr:'البطة تسبح وتجد طعامها في الماء القليل العمق.'},
  {pic:'sci/frog-tadpole',en:'Frog and tadpole',ar:'الضفدع وصغيره',home:'wetland',not:['desert','ocean'],why:'Tadpoles grow in fresh water. Wetlands have water.',whyAr:'صغير الضفدع ينمو في الماء العذب، والأرض الرطبة يغطيها الماء.'},
  {pic:'sci/tapir-3',en:'Tapir',ar:'التابير',home:'forest',not:['desert','ocean'],why:'A tapir eats leaves and hides among the forest trees.',whyAr:'التابير يأكل الأوراق ويختبئ بين أشجار الغابة.'},
  {pic:'sci/bird',en:'Bird',ar:'الطائر',home:'forest',not:['desert','ocean'],why:'Many birds build nests in the forest trees.',whyAr:'كثير من الطيور تبني أعشاشها على أشجار الغابة.'},
  {pic:'sci/prairie-dogs',en:'Prairie dogs',ar:'كلاب البراري',home:'meadow',not:['ocean','wetland','forest'],why:'Prairie dogs eat grass and dig homes under the meadow.',whyAr:'كلاب البراري تأكل العشب وتحفر بيوتها تحت المرج.'},
  {pic:'sci/rabbit',en:'Rabbit',ar:'الأرنب',home:'meadow',not:['ocean','wetland'],why:'A rabbit eats the grasses of the meadow.',whyAr:'الأرنب يأكل أعشاب المرج.'},
  {pic:'sci/sheep',en:'Sheep',ar:'الخروف',home:'meadow',not:['ocean','desert'],why:'Sheep eat the grasses of the meadow.',whyAr:'الخروف يأكل أعشاب المرج.'}
];
export function homeRounds(random=Math.random){
  return mix(Object.keys(HOMES),random).map(home=>{
    const a=mix(ANIMALS.filter(x=>x.home===home),random)[0];
    return {...a,homes:mix([home,...mix(a.not,random).slice(0,2)],random)};
  });
}

export function marketRounds(random=Math.random){
  const seen=new Set(), out=[];
  while(out.length<5){
    const a=5+Math.floor(random()*5), b=2+Math.floor(random()*8), total=a+b;
    if(total<11||total>18||seen.has(total))continue;
    seen.add(total);
    out.push({a,b,total,options:mix([total,total-1,total+1],random)});
  }
  return out;
}

// n is the question number on the school sheet. "take" stories start with the whole and remove a part.
export const STORIES=[
  {n:32,parts:[5,3],icons:['⚽','⚽'],ar:'لدى الفريق 5 كرات، وأحضر المدرب 3 كرات أخرى. كم كرة لدى الفريق الآن؟'},
  {n:71,parts:[3,3,1],icons:['🔵','🔵','🔵'],ar:'لدى ميرا 3 كرات زجاجية ولدى توم 3، ثم اشترى توم واحدة. كم كرة لديهما معًا؟'},
  {n:72,parts:[2,2,2],icons:['🧸','🧸','🧸'],ar:'أخذت هبة لعبتين وأخذت ليبا لعبتين، ثم أخذت هبة لعبتين أخريين. كم لعبة لديهما معًا؟'},
  {n:102,take:[10,3],icons:['🧒'],ar:'دعا آدم 10 أصدقاء إلى حفلته، ولن يستطيع 3 منهم الحضور. كم صديقًا سيحضر؟'},
  {n:117,take:[13,7],icons:['📍'],ar:'يريد آدم زيارة 13 ولاية، وقد زار 7 منها. كم ولاية بقيت؟'},
  {n:118,take:[11,4],icons:['👗'],ar:'تحتاج تشيلسي إلى 11 زيًّا، وبقي عليها 4 أزياء. كم زيًّا أنهت؟'},
  {n:141,parts:[4,2,6],icons:['🐦','🐦','🐦'],ar:'رأت هبة 4 طيور حمراء وطائرين أزرقين و6 طيور سوداء. كم طائرًا رأت؟'},
  {n:142,parts:[8,2,4],icons:['⚽','⚾','🏀'],ar:'لدى بوب 8 بطاقات كرة قدم وبطاقتا بيسبول و4 بطاقات كرة سلة. كم بطاقة لديه؟'},
  {n:143,parts:[7,3,4],icons:['🐚','🐚','🐚'],ar:'وجدت عالية 7 أصداف وردية و3 سوداء و4 بيضاء. كم صدفة وجدت؟'},
  {n:144,parts:[2,6,8],icons:['🌰','🌰','🌰'],ar:'زرع زين بذرتين بنيتين و6 بذور بيضاء و8 سوداء. كم بذرة زرع؟'},
  {n:145,parts:[3,3,6],icons:['🟥','🟨','🟦'],ar:'لدى ريما 3 مكعبات حمراء و3 صفراء و6 زرقاء. كم مكعبًا لديها؟'},
  {n:146,parts:[7,3,8],icons:['🟢','🟡','🔴'],ar:'لدى إيما 7 خرزات خضراء و3 صفراء و8 حمراء. كم خرزة لديها؟'},
  {n:147,parts:[3,7],icons:['🧸','🧸'],ar:'التقطت منى 3 ألعاب ثم 7 ألعاب أخرى. كم لعبة التقطت؟'},
  {n:148,take:[15,5],icons:['🔘'],ar:'وجدت لوسي وتيم 15 غطاء معًا، ووجد تيم 5 منها. كم غطاء وجدت لوسي؟'},
  {n:149,take:[15,8],icons:['📘'],ar:'لدى تيد 15 كتابًا، وهذا يزيد على كتب آلان بـ 8. كم كتابًا لدى آلان؟'},
  {n:150,take:[11,5],icons:['🍧'],ar:'صنعت ساندي 11 كوب فاكهة، وصنع جاك أقل منها بـ 5. كم كوبًا صنع جاك؟'}
];
export const storyAnswer=s=>s.take?s.take[0]-s.take[1]:s.parts.reduce((a,b)=>a+b);
// Solution steps: [equation, Arabic reason]. Three numbers start with a pair that makes ten, then a double.
export function storySteps(s){
  const answer=storyAnswer(s);
  if(s.take){
    const [whole,gone]=s.take;
    return [[`${whole} − ${gone} = ${answer}`,`نبدأ بـ ${whole} ونأخذ منها ${gone}، فيبقى ${answer}.`],
      [`${answer} + ${gone} = ${whole}`,'نتحقق بالجمع: عاد العدد كما كان.']];
  }
  if(s.parts.length===2)return [[`${s.parts.join(' + ')} = ${answer}`,`نبدأ بـ ${Math.max(...s.parts)} ونعدّ ${Math.min(...s.parts)} بعدها، فنصل إلى ${answer}.`]];
  const pairs=[[0,1,2],[0,2,1],[1,2,0]], v=s.parts;
  const [i,j,k]=pairs.find(([x,y])=>v[x]+v[y]===10)||pairs.find(([x,y])=>v[x]===v[y])||pairs[0];
  const first=v[i]+v[j];
  return [[`${v[i]} + ${v[j]} = ${first}`,first===10?'نبدأ بالعددين اللذين يكوّنان عشرة.':v[i]===v[j]?'نبدأ بالعددين المتساويين.':'نجمع أول عددين.'],
    [`${first} + ${v[k]} = ${answer}`,`ثم نضيف ${v[k]}، فيصبح المجموع ${answer}.`]];
}
export function storyRounds(random=Math.random){
  const from=list=>mix(list,random);
  return mix([...from(STORIES.filter(s=>s.take)).slice(0,2),...from(STORIES.filter(s=>s.parts?.length===3)).slice(0,2),
    ...from(STORIES.filter(s=>s.parts?.length===2)).slice(0,1)],random).map(s=>{
    const a=storyAnswer(s), near=s.take?s.take[1]:s.parts[0];
    return {...s,options:from([a,...from([...new Set([a-1,a+1,a+2,near])].filter(x=>x>0&&x!==a)).slice(0,2)])};
  });
}

/* ---------- the shared frame ---------- */
function frame(host,io,{title,ar,icon,help,list,round,done}){
  const {sound,toggle,fx,finish,hush}=io;
  let rounds,i,score;
  host.innerHTML=`<section class="pond panel play">
    <div class="pondhead"><h2>${title}</h2><button class="playSound" aria-label="Sound effects"></button></div>
    <div class="playBody"></div></section>
    <button class="wide ghost" data-go="games">← ${io.rtl?'':'Games · '}الألعاب</button>`;
  const body=host.querySelector('.playBody'), audio=host.querySelector('.playSound');
  const label=()=>{audio.setAttribute('aria-pressed',String(sound()));audio.textContent=sound()?'🔊 الصوت':'🔇 الصوت';};
  audio.onclick=()=>{toggle();label();if(sound())fx.tap();else hush();};
  label();
  function intro(){
    body.innerHTML=`<div class="pondintro"><div class="playIcon">${icon}</div><h3 lang="ar" dir="rtl">${ar}</h3><p lang="ar" dir="rtl">${help}</p></div>
      <button class="wide primary playStart">${io.rtl?'ابدأ اللعب':'Start · ابدأ اللعب'}</button>`;
    body.querySelector('.playStart').onclick=()=>{rounds=list();i=score=0;fx.tap();play();};
  }
  function play(){
    let missed=false, over=false;
    body.innerHTML=`<div class="pondtrack"><span class="playRound">${io.rtl?'الجولة':'Round'} ${i+1} / 5</span><span class="playScore">★ ${score}</span></div>
      <div class="stage"></div><p class="pondmsg" role="status" lang="ar" dir="rtl"></p>
      <button class="pondnext wide primary" hidden>${io.rtl?(i===4?'نتيجتي':'التالي'):(i===4?'نتيجتي · Finish':'التالي · Next →')}</button>`;
    const next=body.querySelector('.pondnext'), status=body.querySelector('.pondmsg');
    const say=text=>{status.textContent=text;};
    round(body.querySelector('.stage'),rounds[i],{
      say,
      miss(el,text){
        missed=true;fx.no();say(text);
        if(el){el.classList.add('retry');move(el,[0,-7,7,-5,5,0].map(x=>({translate:x+'px 0'})),{duration:330});}
      },
      win(text){
        if(over)return;
        over=true;
        if(!missed)score++;
        body.querySelector('.playScore').textContent='★ '+score;
        say((missed?'أحسنت المحاولة! ':'أحسنت! نجمة من أول محاولة. ')+text);
        next.hidden=false;next.focus({preventScroll:true});
      }
    });
    next.onclick=()=>{
      hush();
      if(++i<5)return play();
      finish(score);
      body.innerHTML=`<div class="pondintro"><div class="playIcon">${icon}</div><h3>★ ${score} / 5</h3>
        <p lang="ar" dir="rtl">${done} إجاباتك الصحيحة من أول محاولة: ${score}.</p></div>
        <button class="wide primary playAgain">${io.rtl?'العب مرة أخرى':'العب مرة أخرى · Play again'}</button>`;
      body.querySelector('.playAgain').onclick=intro;
    };
  }
  intro();
}

// A piece can be dragged onto a target or simply tapped (or pressed with Enter).
function draggable(piece,target,use){
  let from=null, moved=false;
  piece.onpointerdown=e=>{if(piece.disabled||e.button)return;from=[e.clientX,e.clientY];moved=false;piece.setPointerCapture(e.pointerId);};
  piece.onpointermove=e=>{
    if(!from)return;
    const x=e.clientX-from[0], y=e.clientY-from[1];
    if(!moved&&Math.hypot(x,y)<9)return;
    moved=true;piece.classList.add('held');piece.style.translate=x+'px '+y+'px';
  };
  const end=e=>{
    if(!from)return;
    from=null;piece.classList.remove('held');piece.style.translate='';
    if(!moved||e.type==='pointercancel')return;
    const goals=typeof target==='function'?target():[target];
    const goal=goals.find(t=>{const r=t.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;});
    if(goal)use(goal);
  };
  piece.onpointerup=end;piece.onpointercancel=end;
  piece.onclick=e=>{if(moved&&e.detail){moved=false;return;}moved=false;use(null);};
}

/* ---------- قطار المقاطع ---------- */
const engine=`<svg viewBox="0 0 96 84" aria-hidden="true"><g stroke="#7c2020" stroke-width="3" stroke-linejoin="round">
  <path d="M8 16H44V64H8Z" fill="#e24b3b"/><path d="M40 34H78Q88 34 88 48V64H40Z" fill="#f4664f"/><path d="M62 34V16H76V34Z" fill="#7c2020"/>
  <path d="M3 16H49V8H3Z" fill="#ffc845"/><path d="M16 24H36V42H16Z" fill="#c9f1ff"/></g><circle cx="82" cy="48" r="5" fill="#ffe89a"/>
  <g fill="#2c3e5a" stroke="#ffc845" stroke-width="3"><circle cx="22" cy="68" r="11"/><circle cx="52" cy="70" r="9"/><circle cx="76" cy="70" r="9"/></g></svg>`;
export function train(host,io){
  frame(host,io,{title:'قطار المقاطع',ar:'اسمع الكلمة ورتّب عربات المقاطع',icon:'🚂',
    help:'اضغط المقطع الأول ثم الذي بعده، أو اسحبه إلى القطار. اضغط 🔊 لسماع الكلمة مرة أخرى.',done:'وصلت القطارات الخمسة!',
    list:trainRounds,
    round(stage,[word,parts,icon],{say,miss,win}){
      let at=0;
      stage.innerHTML=`<div class="hear"><span class="playIcon small">${icon}</span><button class="primary again">🔊 اسمع الكلمة</button>
          <button class="reveal">👁 أظهر الكلمة</button></div><div class="wordCard" hidden>${word}</div>
        <div class="rails" dir="rtl"><div class="loco">${engine}</div>${parts.map(()=>'<div class="gap">؟</div>').join('')}</div>
        <div class="yard" dir="rtl">${mix(parts).map(p=>`<button class="wagon" data-part="${p}">${p}</button>`).join('')}</div>`;
      const card=stage.querySelector('.wordCard'), reveal=stage.querySelector('.reveal'), rails=stage.querySelector('.rails');
      const show=()=>{card.hidden=false;reveal.hidden=true;};
      stage.querySelector('.again').onclick=()=>io.speak(word);
      reveal.onclick=show;
      if(!io.canSpeak()||!io.sound())show();else io.speak(word);
      say(`في الكلمة ${parts.length} مقاطع. ما المقطع الأول؟`);
      for(const wagon of stage.querySelectorAll('.wagon'))draggable(wagon,rails,()=>{
        if(wagon.disabled)return;
        if(wagon.dataset.part!==parts[at])return miss(wagon,at?`ما المقطع الذي يأتي بعد «${parts[at-1]}»؟ اسمع الكلمة ببطء.`:'ابدأ بأول صوت تسمعه في الكلمة.');
        const slot=stage.querySelectorAll('.gap')[at++];
        slot.textContent=wagon.dataset.part;slot.classList.add('coupled');wagon.disabled=true;wagon.classList.add('used');
        move(slot,[{translate:'-46px 0'},{translate:'5px 0'},{translate:'0 0'}],{duration:260,easing:'ease-out'});
        io.fx.click();
        stage.querySelectorAll('.wagon').forEach(b=>b.classList.remove('retry'));
        if(at<parts.length)return say(`أحسنت. بقي ${parts.length-at===1?'مقطع واحد':parts.length-at===2?'مقطعان':(parts.length-at)+' مقاطع'}.`);
        show();io.fx.whistle();
        rails.classList.add('go');
        if(io.sound())setTimeout(()=>{if(stage.isConnected)io.speak(word);},750);
        win(`${parts.join(' + ')} = ${word}. ${parts.map(part).filter(Boolean).join('، ')}.`);
      });
    }});
}

/* ---------- سوق العشرات ---------- */
export function market(host,io){
  frame(host,io,{title:'Tens market',ar:'سوق العشرات',icon:'🍎',
    help:'ضع 10 حبّات في الصندوق حتى يُغلق، ثم اجمع العشرة مع ما بقي خارجه. اضغط الحبّة أو اسحبها.',done:'أغلقت خمسة صناديق!',
    list:marketRounds,
    round(stage,{a,b,total,options},{say,miss,win}){
      let full=0;
      const unit=(kind,face)=>`<button class="unit ${kind}" aria-label="${kind==='red'?'تفاحة حمراء':'تفاحة خضراء'}">${face}</button>`;
      stage.innerHTML=`<div class="sum" dir="ltr">${a} + ${b} = ?</div>
        <div class="stalls" dir="ltr"><div class="stall">${unit('red','🍎').repeat(a)}</div><b>+</b><div class="stall">${unit('green','🍏').repeat(b)}</div></div>
        <div class="crate" dir="ltr"><div class="lid">10</div>${'<i></i>'.repeat(10)}</div>
        <div class="choices" dir="ltr" hidden>${options.map(o=>`<button data-total="${o}">${o}</button>`).join('')}</div>`;
      const crate=stage.querySelector('.crate'), slots=crate.querySelectorAll('i'), choices=stage.querySelector('.choices');
      say('الصندوق يتّسع لعشر حبّات. ابدأ بالتعبئة.');
      for(const u of stage.querySelectorAll('.unit'))draggable(u,crate,()=>{
        if(full===10||u.disabled)return;
        const slot=slots[full++];
        slot.textContent=u.textContent;u.disabled=true;u.classList.add('used');
        move(slot,[{translate:'0 -34px',scale:.7},{translate:'0 3px',scale:1.08},{translate:'0 0',scale:1}],{duration:240});
        io.fx.pop(full);
        if(full<10)return say(`في الصندوق ${full}. نحتاج ${10-full} ليكتمل.`);
        crate.classList.add('closed');io.fx.close();
        stage.querySelectorAll('.unit:not(.used)').forEach(x=>{x.disabled=true;x.classList.add('left');});
        choices.hidden=false;
        say('اكتملت العشرة وأُغلق الصندوق! عُدّ ما بقي خارجه. كم المجموع؟');
        choices.querySelector('button').focus({preventScroll:true});
      });
      for(const c of choices.children)c.onclick=()=>{
        if(Number(c.dataset.total)!==total)return miss(c,'ابدأ من 10، ثم عُدّ الحبّات التي بقيت خارج الصندوق.');
        for(const x of choices.children)x.disabled=true;
        c.classList.add('landed');io.fx.ok();
        const left=total-10;
        stage.querySelector('.sum').textContent=`${a} + ${b} = 10 + ${left} = ${total}`;
        move(crate,[{translate:'0 0'},{translate:'0 -14px'},{translate:'0 0'}],{duration:360});
        win(`عشرة في الصندوق و${left} خارجه، فالمجموع ${total}.`);
      };
    }});
}

/* ---------- من يعيش هنا؟ ---------- */
export function homes(host,io){
  frame(host,io,{title:'Who lives here?',ar:'من يعيش هنا؟',icon:'🏞️',
    help:'انظر إلى الحيوان واختر البيئة التي تناسبه. اضغط البيئة أو اسحب الحيوان إليها.',done:'وصلت الحيوانات الخمسة إلى بيئاتها!',
    list:homeRounds,
    round(stage,r,{say,miss,win}){
      let over=false;
      stage.innerHTML=`<button class="animal" aria-label="${r.en}"><img src="img/${r.pic}.webp" alt="" draggable="false"><b>${r.en}</b><span class="ar" lang="ar">${r.ar}</span></button>
        <div class="places">${r.homes.map(h=>`<button class="place" data-home="${h}"><img src="img/sci/help/${h}.svg" alt="" draggable="false">
          <b>${HOMES[h][0]}</b><span class="ar" lang="ar">${HOMES[h][1]}</span></button>`).join('')}</div>`;
      const animal=stage.querySelector('.animal'), places=[...stage.querySelectorAll('.place')];
      say(`أين يعيش هذا الحيوان: ${r.ar}؟`);
      if(io.sound())io.speak(`Where can the ${r.en} live?`);
      const choose=place=>{
        if(over)return;
        if(place.dataset.home!==r.home)return miss(place,`فكّر: ماذا يحتاج هذا الحيوان من ماء وطعام ومأوى؟ جرّب بيئة غير ${HOMES[place.dataset.home][1]}.`);
        over=true;io.hush();
        const a=animal.getBoundingClientRect(), p=place.getBoundingClientRect();
        const x=p.x+p.width/2-a.x-a.width/2, y=p.y+p.height/2-a.y-a.height/2;
        move(animal,[{transform:'none'},{transform:`translate(${x/2}px,${y/2-24}px) scale(.8)`},{transform:`translate(${x}px,${y}px) scale(.45)`},{transform:'none'}],{duration:1100,easing:'ease-in-out'});
        places.forEach(x=>{x.disabled=true;x.classList.toggle('landed',x===place);});
        io.fx.place(r.home);
        if(io.sound())setTimeout(()=>{if(stage.isConnected)io.speak(r.why);},1500);
        stage.insertAdjacentHTML('beforeend',`<p class="whyEn">${r.why}</p>`);
        win(r.whyAr);
      };
      for(const p of places)p.onclick=()=>choose(p);
      draggable(animal,()=>places,goal=>goal?choose(goal):io.speak(r.en));
    }});
}

/* ---------- مسرح المسائل ---------- */
export function stories(host,io){
  frame(host,io,{title:'Story theater',ar:'مسرح المسائل',icon:'🎭',
    help:'اقرأ القصة أو اسمعها. قرّر أولًا: هل نجمع أم نطرح؟ ثم اختر الناتج وشاهد الحل.',done:'حللت خمس قصص!',
    list:storyRounds,
    round(stage,s,{say,miss,win}){
      const text=io.text(s.n), answer=storyAnswer(s), take=Boolean(s.take);
      const things=(count,icon)=>Array.from({length:count},(_,j)=>`<i style="--i:${j}">${icon}</i>`).join('');
      stage.innerHTML=`<div class="tale"><p lang="en" dir="ltr"></p><button aria-label="Listen">🔊</button><p lang="ar" dir="rtl">${s.ar}</p></div>
        <div class="scenery${take?' take':''}" dir="ltr">${take?`<div class="heap">${things(s.take[0],s.icons[0])}</div>`:s.parts.map((n,j)=>`<div class="heap h${j}">${things(n,s.icons[j])}</div>`).join('')}</div>
        <div class="sum" dir="ltr">?</div>
        <div class="choices ops"><button data-op="+">➕ <span class="ar">نجمع</span></button><button data-op="-">➖ <span class="ar">نطرح</span></button></div>
        <div class="choices results" dir="ltr" hidden>${s.options.map(o=>`<button data-total="${o}">${o}</button>`).join('')}</div>
        <ol class="solution" hidden></ol>`;
      stage.querySelector('.tale [lang=en]').textContent=text;
      stage.querySelector('.tale button').onclick=()=>io.speak(text);
      const sum=stage.querySelector('.sum'), ops=stage.querySelector('.ops'), results=stage.querySelector('.results');
      const expression=take?s.take.join(' − '):s.parts.join(' + ');
      say('ماذا نفعل في هذه القصة: نجمع أم نطرح؟');
      for(const b of ops.children)b.onclick=()=>{
        if((b.dataset.op==='-')!==take)return miss(b,take?'نعرف العدد الأكبر ونبحث عن جزء منه، فهل يزيد أم ينقص؟':'نضمّ المجموعات كلها معًا، فهل يزيد العدد أم ينقص؟');
        ops.hidden=true;results.hidden=false;sum.textContent=expression+' = ?';
        const scene=stage.querySelector('.scenery');
        if(take){
          [...scene.querySelectorAll('i')].slice(-s.take[1]).forEach((x,j)=>{x.classList.add('gone');x.style.setProperty('--i',j);});
          io.fx.count(s.take[1],true);
        }else{scene.classList.add('joined');io.fx.count(s.parts.length);}
        say(take?`أخذنا ${s.take[1]}. كم بقي؟`:'ضممنا المجموعات. كم العدد كله؟');
        results.querySelector('button').focus({preventScroll:true});
      };
      for(const b of results.children)b.onclick=()=>{
        if(Number(b.dataset.total)!==answer)return miss(b,take?'عُدّ الأشياء الواضحة التي بقيت.':'ابدأ بالعدد الأكبر ثم أكمل العدّ.');
        for(const x of results.children)x.disabled=true;
        b.classList.add('landed');io.fx.ok();
        sum.textContent=expression+' = '+answer;
        const solution=stage.querySelector('.solution');
        solution.innerHTML=storySteps(s).map(([line,ar],j)=>`<li style="--i:${j}"><b dir="ltr">${line}</b><span lang="ar" dir="rtl">${ar}</span></li>`).join('')
          +`<li class="dots">${counters(take?[s.take[0],-s.take[1]]:s.parts)}</li>`;
        solution.hidden=false;
        win(take?'عرفنا الكل وأخذنا جزءًا، لذلك طرحنا.':'ضممنا المجموعات، لذلك جمعنا.');
      };
    }});
}
