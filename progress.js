// Shared additive schema. Old progress has no attempt timestamps.
const Progress = (() => {
  const day = (date=new Date()) => [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
  const valid = n => Number.isSafeInteger(n) && n>=0;
  const id = x => valid(x) || (typeof x==='string' && /^(?:(?:math|english|arabic)-\d+|g1-\d+-\d+)$/.test(x));
  function load(key) {
    let s;
    try { s=JSON.parse(localStorage.getItem(key)); } catch {}
    if(!s || typeof s!=='object'||Array.isArray(s)) s={};
    for(const k of ['mastered','mistakes','completed']) s[k]=Array.isArray(s[k])?[...new Set(s[k].filter(id))]:[];
    for(const k of ['wrong','best','days']) s[k]=Object.fromEntries(Object.entries(s[k]||{}).filter(([,v])=>valid(v)));
    s.stats=Object.fromEntries(Object.entries(s.stats||{}).filter(([,v])=>valid(v?.tries)&&valid(v?.hits)&&valid(v?.last)));
    s.history=Array.isArray(s.history)?s.history.filter(h=>valid(h?.score)&&valid(h.total)&&valid(h.t)&&typeof h.title==='string'):[];
    s.generatedMisses=Array.isArray(s.generatedMisses)?s.generatedMisses.filter(id):[];
    for(const k of ['spelling','rubric']) {
      if(!s[k] || typeof s[k]!=='object' || Array.isArray(s[k])) s[k]={};
    }
    s.spelling=Object.fromEntries(Object.entries(s.spelling).filter(([k,v])=>id(k)&&valid(v?.tries)&&valid(v?.hits)));
    if(!valid(s.stars)) s.stars=0;
    if(!valid(s.streak)) s.streak=0;
    if(key==='science-g1-q2-v2' && !s.version && !s.stars && !s.total && !s.mastered.length) {
      try { if (!localStorage.getItem(key)) s.stars=load('science-g1-q2').stars; } catch {}
    }
    if(!s.version) s.completed=[...new Set([...s.mastered,...s.mistakes])];
    s.version=1;
    return s;
  }
  function record(s,id,result) {
    const stat=s.stats[id]??={tries:0,hits:0,last:0};
    stat.last=Date.now();
    if(result!==null) {
      stat.tries++; stat.hits+=Number(result);
      if(!result) stat.missed=stat.last;
    }
    if(!s.completed.includes(id)) s.completed.push(id);
    s.days[day()]=(s.days[day()]||0)+1;
  }
  function daily(s) {
    if(s.daily===day()) return;
    const yesterday=new Date();
    yesterday.setDate(yesterday.getDate()-1);
    s.streak=s.daily===day(yesterday)?s.streak+1:1;
    s.longest=Math.max(s.streak,Number(s.longest)||0);
    s.daily=day();
    s.stars+=3;
  }
  return {load,record,daily,day};
})();
