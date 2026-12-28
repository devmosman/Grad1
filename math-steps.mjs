// Steps are computed from the equation, independently of the selected answer.
// Each row is a group of counters. A negative group crosses out existing counters.
const pretty = text => text.replaceAll('_','?').replace(/([+=-])/g,' $1 ').replaceAll('-', '−');
const value = text => text.match(/[+-]?\d+/g).reduce((sum,n)=>sum+Number(n),0);
const step = (line,en,ar,groups=[]) => ({line,en,ar,groups});

function add(a,b,c,unit) {
  const total = a+b, rows = [step(String(a),'Start with '+a+'.','ابدأ بالعدد '+a+'.',[a])];
  if (unit==='2.2' || (a===b && c===undefined)) {
    rows.push(step(a+' + '+a+' = '+total,'Make a second group of '+a+'.','كوّن مجموعة ثانية من '+a+' أيضًا.',[a,b]));
  } else if (unit==='2.3' || unit==='3.4') {
    const small=Math.min(a,b), extra=Math.abs(a-b);
    rows[0]=step(small+' + '+small+' = '+2*small,'Double '+small+' first.','اجمع العدد '+small+' مع نفسه أولًا.',[small,small]);
    if (extra) rows.push(step(2*small+' + '+extra+' = '+total,'Add the extra '+extra+'.','أضف الباقي وهو '+extra+'.',[small,small,extra]));
  } else if (a<10 && total>10) {
    const take=10-a, rest=b-take;
    rows.push(step(a+' + '+take+' = 10','Take '+take+' from '+b+' to make ten.','خذ '+take+' من '+b+' لتكمل العشرة.',[a,take]));
    rows.push(step('10 + '+rest+' = '+total,'Add the remaining '+rest+'.','أضف ما بقي وهو '+rest+'.',[a,take,rest]));
  } else {
    rows.push(step(a+' + '+b+' = '+total,b?'Count on '+b+'.':'Adding zero leaves the same number.',
      b?'عدّ إلى الأمام '+b+' خطوات.':'عند إضافة الصفر يبقى العدد كما هو.',[a,b]));
  }
  if (c!==undefined) rows.push(step(total+' + '+c+' = '+(total+c),'Now add '+c+'.','أضف المجموعة الأخيرة وعددها '+c+'.',[a,b,c]));
  return rows;
}

function subtract(a,b) {
  return [step(String(a),'Start with '+a+'.','ابدأ بالعدد '+a+'.',[a]),
    step(a+' − '+b+' = '+(a-b),b?'Cross out '+b+'. Count what is left.':'Take away zero. Nothing changes.',
      b?'اشطب '+b+' ثم عُدّ الباقي.':'لم نشطب شيئًا، فيبقى العدد كما هو.',[a,-b])];
}

export function explain(q) {
  const eq=q.equation, unit=q.lesson.split(' ')[0];
  if (eq==='shape') {
    const [a,b,c]=q.number===56?['○','△','□']:['▯','▯','▭'];
    return [step(a+' + '+b+' = '+c,'Two parts make a whole.','هذان الجزءان يُكوِّنان الشكل الكامل.'),
      step(c+' − '+a+' = '+b,'Take one part away. Which part stays?','احذف الجزء الأول وانظر إلى الشكل الباقي.'),
      step(q.number===56?b:b+' + '+a+' = '+c,'Check the missing shape.','تحقّق من الشكل الناقص.')];
  }
  if (!/^[\d+_=-]+$/.test(eq)) throw Error('Unsupported equation');
  const [left,right]=eq.split('=');
  if (right!==undefined) {
    if (!eq.includes('_')) {
      const a=value(left), b=value(right);
      return [step(pretty(left)+' → '+a,'Count the left side.','احسب الطرف الأيسر.',[a]),
        step(pretty(right)+' → '+b,'Now count the right side.','احسب الطرف الأيمن.',[b]),
        step(a+(a===b?' = ':' ≠ ')+b,a===b?'Equal. True!':'Different. False!',a===b?'العددان متساويان. صواب.':'العددان مختلفان. خطأ.')];
    }
    const [missing,known]=left.includes('_')?[left,right]:[right,left];
    const target=value(known), fixed=Number(missing.match(/\d+/)?.[0] || 0);
    const rows=[step(pretty(known)+' → '+target,'Find the total on the complete side.','احسب قيمة الطرف المكتمل.',[target])];
    const minus=missing.includes('-');
    const result=minus?fixed-target:target-fixed;
    if (missing!=='_') {
      const [whole,part]=minus?[fixed,target]:[target,fixed];
      rows.push(step(whole+' − '+part+' = '+result,minus?'How many did we take away?':'Take the known part from the whole.',
        minus?'كم أخذنا من العدد الأول؟':'اطرح الجزء المعروف من الكل.',[whole,-part]));
    }
    rows.push(step(pretty(eq.replace('_',String(result))),'Put '+result+' in the gap and check both sides.','ضع '+result+' في الفراغ وتحقق من الطرفين.',[result]));
    return rows;
  }
  const [a,b,c]=eq.split(/[+-]/).map(Number);
  if (q.kind==='family') {
    const total=a+b;
    return [
      step(a+' + '+b+' = '+total,'Put the two parts together.','اجمع الجزأين.',[a,b]),
      step(b+' + '+a+' = '+total,'Swap the parts.','بدّل ترتيب الجزأين.',[b,a]),
      step(total+' − '+a+' = '+b,'Take away '+a+'.','اطرح '+a+' من الكل.',[total,-a]),
      step(total+' − '+b+' = '+a,'Now take away '+b+' instead.','ابدأ من الكل مرة أخرى واطرح '+b+'.',[total,-b])
    ];
  }
  return eq.includes('-')?subtract(a,b):add(a,b,c,unit);
}

export function counters(groups) {
  if (!groups.length) return '';
  const dots=groups.flatMap((n,i)=>Array(Math.max(0,n)).fill(i));
  const kept=groups.reduce((a,b)=>a+b,0);
  return '<div class="countboard" aria-hidden="true">'+Array.from({length:dots.length>10?20:10},(_,i)=>
    '<i class="'+(i>=dots.length?'':i>=kept?'cross':'set'+dots[i])+'" style="--i:'+i+'"></i>').join('')+'</div>';
}

export function walkthrough(host,question,{tap,speak,count=()=>{},sound=()=>false}) {
  const steps=explain(question);
  let index=0, timer=0;
  host.innerHTML=`<details class="walk"><summary>Show me how <span lang="ar">اشرح لي</span></summary>
    <button type="button" class="walkplay"></button>
    <div role="status" aria-live="polite"></div>
    <div class="walkbuttons"><button type="button">← <span lang="ar">السابق</span></button>
    <button type="button" aria-label="Listen to this step">🔊</button>
    <button type="button" class="primary"></button></div></details>`;
  const [play,back,listen,next]=host.querySelectorAll('button');
  const dots=()=>{const n=steps[index].groups.reduce((sum,g)=>sum+Math.max(0,g),0);if(n)count(n);else tap();};
  function show() {
    const {line,en,ar,groups}=steps[index];
    const panel=host.querySelector('[role=status]');
    panel.innerHTML=`<small>${index+1} / ${steps.length}</small><strong dir="ltr"></strong>
      ${counters(groups)}<div lang="ar" dir="rtl"></div><div lang="en"></div>`;
    panel.querySelector('strong').textContent=line;
    panel.querySelector('[lang=ar]').textContent=ar;
    panel.querySelector('[lang=en]').textContent=en;
    back.disabled=index===0;
    next.textContent=index===steps.length-1?'↻ من جديد':'التالي →';
  }
  const read=()=>speak(steps[index].en+' '+steps[index].line.replaceAll('≠',' is not equal to '));
  // Autoplay shows each step long enough to be read aloud. Any other button stops it.
  function stop(){clearTimeout(timer);timer=0;play.textContent='▶ شغّل الشرح خطوة خطوة';}
  function run(){
    dots();show();
    if(sound())read();
    timer=setTimeout(()=>{
      if(!host.isConnected||!host.querySelector('.walk').open||index===steps.length-1)return stop();
      index++;run();
    },Math.max(3200,steps[index].en.length*95+2200));
  }
  play.onclick=()=>{if(timer){stop();tap();return;}index=0;play.textContent='⏸ إيقاف';run();};
  back.onclick=()=>{stop();index--;dots();show();};
  next.onclick=()=>{stop();index=(index+1)%steps.length;dots();show();};
  listen.onclick=()=>{stop();read();};
  stop();show();
}
