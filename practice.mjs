// Every generated ID can be replayed without storing the child's response.
export function random(seed) {
  return n => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * n);
  };
}
export function mix(items, rand) {
  const out = [...items];
  for (let i = out.length - 1; i; i--) {
    const j = rand(i+1);
    [out[i],out[j]] = [out[j],out[i]];
  }
  return out;
}

function math(lesson, rand) {
  const a = 1+rand(8), b = 1+rand(9), c = 1+rand(3);
  const total = a+b;
  const sum = (x,y) => [x+' + '+y+' = ___',x+y,'Start at '+x+'. Count on '+y+'.'];
  const sub = (x,y) => [x+' − '+y+' = ___',x-y,'Count back '+y+' from '+x+'.'];
  switch (lesson.split(' ')[0]) {
    case '2.1': return sum(a,1+rand(Math.min(3,10-a)));
    case '2.2': { const d=1+rand(5); return sum(d,d); }
    case '2.3': case '3.4': return [a+' + '+(a+1)+' = ___',2*a+1,'Double '+a+' and add one.'];
    case '2.4': return sum(5,rand(6));
    case '2.5': return [a+' + '+b+' = '+b+' + ___',a,'Switch the two parts.'];
    case '2.6': return sub(a+c,c);
    case '2.7': case '4.5': case '4.6': return [total+' − '+a+' = ___',b,a+' + '+b+' = '+total];
    case '3.1': return sum(a+6,c);
    case '3.5': { const left=1+rand(6); return [(10-c)+' + '+(c+left)+' = ___',10+left,'Make ten. Add the '+left+' left.']; }
    case '4.1': return sub(total,b);
    case '4.4': return [a+' + '+b+' = '+total+'. '+total+' − '+b+' = ___',a,'The whole minus one part gives the other part.'];
    case '5.1': return ['___ + '+b+' = '+total,a,'Take '+b+' away from '+total+'.'];
    case '5.2': {
      const right = total+rand(2);
      return [a+' + '+b+' = '+right,String(total===right?'True':'False'),'The left side makes '+total+'.',['True','False']];
    }
    case '5.3': return [a+' + '+b+' = '+(total-Math.min(a,c))+' + ___',Math.min(a,c),'Make both sides equal '+total+'.'];
    case '5.4': return [a+' + '+b+' + '+c+' = ___',total+c,'Make '+total+' first, then add '+c+'.'];
    case '5.5': return ['I see '+a+' red, '+b+' blue and '+c+' green balls. How many balls?',total+c,'Add all three groups.'];
    case '5.6': return ['I have '+total+' stickers. I give away '+b+'. How many are left?',a,'Subtract the stickers you gave away.'];
    default: throw Error(lesson);
  }
}

function language(q, rand, words) {
  if (words) {
    const [_,word,ar,meaning] = words[rand(words.length)];
    return ['Which word means “'+ar+'”?',word,meaning,words.map(w=>w[1])];
  }
  if (q.subject==='arabic') {
    if (q.kind==='order') {
      const sounds=q.lesson.includes('مقاطع');
      const pairs=sounds?['كِ تَا بٌ','دَفْ تَ رٌ','تُو تٌ','حُو تٌ','نُو رَ ةُ']:['أَنَا أُحِبُّ الْقِرَاءَةَ','هَذَا قَلَمٌ جَمِيلٌ','هَذِهِ زَهْرَةٌ حَمْرَاءُ','أَنَا أَرْسُمُ شَجَرَةً'];
      const answer=pairs[rand(pairs.length)];
      const parts=answer.split(' ');
      const hint=sounds?parts.join(''):'ابدأ بـ '+parts[0];
      const explanation=sounds?'نضمّ الساكن أو حرف المدّ إلى الحرف الذي قبله.':q.explanation;
      return [q.lesson+' · '+hint,answer,explanation,parts,'order'];
    }
    if (q.lesson.includes('النشيد')) return ['ما الكلمة التي تكمل «'+q.text+'» في النشيد؟',q.answer,q.explanation,q.options];
    if (q.lesson.includes('صواب')) {
      const v = rand(9)+1, good = !!rand(2);
      return ['كَلِمَةُ (قَلَم'+['ٌ','ًا','ٍ'][v%3]+') فيها تنوين '+['ضم','فتح','كسر'][(v+Number(!good))%3],good?'صواب':'خطأ','علامات التنوين: ـٌ ضم، ـً فتح، ـٍ كسر.',['صواب','خطأ']];
    }
    const [name,a] = [['كِتَاب','هَذَا'],['سَيَّارَة','هَذِهِ'],['بَيْت','هَذَا'],['حَدِيقَة','هَذِهِ'],['قَلَم','هَذَا']][rand(5)];
    return ['اختر اسم الإشارة: ___ '+name,a,'هذا للمذكّر وهذه للمؤنّث.',['هَذَا','هَذِهِ']];
  }
  if(q.lesson==='Handwriting') {
    const t='I like to '+['read','sing','play','swim'][rand(4)]+'.';
    return ['Copy: '+t,t,q.explanation,[],'open'];
  }
  if(q.kind==='open') return ['Write a new sentence with “'+['sun','bird','tree','book','dog'][rand(5)]+'”.','Your own sentence',q.explanation,[],'open'];
  if(q.lesson.startsWith('Vocabulary')) return ['Choose the word. '+q.explanation.replace(new RegExp(q.focus,'i'),'___'),q.focus,q.explanation,['flag','warm','order','change','capture','traffic light','ripe']];
  if(q.lesson==='Phonics A')return ['Which word means “'+q.answer+'”?',q.focus,q.explanation,['plan','black','shop','big','pull']];
  if(q.lesson==='Phonics B') {
    const word=q.focus.toLowerCase(), positions=[...word].map((x,i)=>x===' '?-1:i).filter(i=>i>=0), i=positions[rand(positions.length)];
    return ['Complete the word: '+word.slice(0,i)+'_'+word.slice(i+1), word[i], 'Sound out '+word+'.',Array.from('xzq').filter(x=>x!==word[i])];
  }
  if(q.passage) {
    const line=q.passage.split(/[.!]/).filter(s=>s.trim().length>8);
    const sentence=line[rand(line.length)].trim(), tokens=sentence.split(' ');
    const i=rand(tokens.length), word=tokens[i].replace(/,$/,'');
    tokens[i]=tokens[i].replace(word,'___');
    return ['Find the exact missing word: '+tokens.join(' '),word,sentence,[word,'spaceship','pencil']];
  }
  if(q.lesson==='Verbs') {
    const v=['jump','sing','swim','read','run'][rand(5)];
    return ['I can '+v+'. Which word shows the action?',v,'It tells what I do.',[v,'I']];
  }
  if(q.lesson==='Common or proper') return ['What kind of noun is “'+q.focus+'”?',q.answer,q.explanation,q.options];
  return ['Choose the plural: '+(2+rand(8))+' ___',q.answer,q.explanation,q.options];
}
export function generate(bank,index,seed,words) {
  const rand=random(seed), lesson=[...new Set(bank.map(q=>q.lesson))][index];
  const pool=bank.filter(q=>q.lesson===lesson&&(!q.ambiguity||q.kind==='order')&&!q.review);
  const q=pool[rand(pool.length)];
  const subject=bank[0].subject;
  const [text,a,explanation,choices,kind='choice']=subject==='math'?math(lesson,rand):language(q,rand,words?.filter(w=>w[0]===q.lessonIndex));
  const answer=String(a);
  // Keep the arithmetic separate from story text for the visual walkthrough.
  let equation;
  if (subject==='math') {
    const unit=lesson.split(' ')[0];
    const values=text.match(/\d+/g);
    if (unit==='5.5') equation=values.join('+');
    else if (unit==='5.6') equation=values.join('-');
    else equation=text.split('. ').at(-1).replaceAll(' ','').replaceAll('−','-').replace(/=___$/,'').replace('___','_');
  }
  const options=kind==='order'?mix(choices,rand):kind==='open'?[]:mix([answer,...mix([...new Set((choices||[a-1,a+1,a+2]).map(String))].filter(v=>v!==answer),rand).slice(0,2)],rand);
  return {id:'g1-'+index+'-'+seed,lesson,subject,source:'generated',equation,kind,text,answer,options,explanation,passage:q?.passage,asset:q?.kind==='letter'||q?.lesson==='Picture writing'?q.asset:'',alt:q?.alt};
}
