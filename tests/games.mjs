import assert from 'node:assert/strict';
import fs from 'node:fs';
import {WORDS,ANIMALS,HOMES,STORIES,trainRounds,homeRounds,marketRounds,storyRounds,storyAnswer,storySteps} from '../games.mjs';
import {random} from '../practice.mjs';

const load=f=>JSON.parse(fs.readFileSync(f)).questions;
const math=load('math.json'), arabic=load('arabic.json');
const strip=s=>s.replace(/[\u064B-\u0652]/g,'');
for(const [word,parts] of WORDS){
  assert.equal(parts.join(''),word);
  assert.equal(new Set(parts).size,parts.length,word);
}
arabic.filter(q=>q.number>=42&&q.number<=46||/^arabic-4[2-6]$/.test(q.id)).slice(0,5)
  .forEach((q,i)=>assert.deepEqual(WORDS[i][1].map(strip).map(s=>s.replace('ـ','')),q.answer.split(' ').map(strip).map(s=>s.replace('ـ',''))));
for(const a of ANIMALS){
  assert(fs.existsSync('img/'+a.pic+'.webp')&&HOMES[a.home]&&a.not.length>=2&&!a.not.includes(a.home));
  assert(a.not.every(h=>HOMES[h]));
}
const calc=s=>s.replaceAll(' ','').replaceAll('−','-').match(/[+-]?\d+/g).reduce((t,x)=>t+Number(x),0);
for(const s of STORIES){
  const q=math[s.n-1];
  assert.equal(q.number,s.n);
  assert.equal(String(storyAnswer(s)),q.answer,'story '+s.n);
  for(const n of s.take||s.parts)assert(q.text.includes(String(n)),'number in story '+s.n);
  for(const [line] of storySteps(s)){const [l,r]=line.split(' = ');assert.equal(calc(l),Number(r));}
}
const rand=random(15), r=()=>rand(1e6)/1e6;
for(let n=0;n<1000;n++){
  const t=trainRounds(r), h=homeRounds(r), m=marketRounds(r), s=storyRounds(r);
  for(const list of [t,h,m,s])assert.equal(list.length,5);
  assert.equal(new Set(t.map(x=>x[0])).size,5);
  assert.equal(new Set(h.map(x=>x.home)).size,5);
  for(const x of h)assert(x.homes.length===3&&new Set(x.homes).size===3&&x.homes.includes(x.home));
  for(const x of m)assert(x.a+x.b===x.total&&x.total>10&&x.total<19&&x.a<10&&x.b<10&&new Set(x.options).size===3);
  for(const x of s)assert(x.options.length===3&&new Set(x.options).size===3&&x.options.includes(storyAnswer(x)));
  assert.equal(new Set(s.map(x=>x.n)).size,5);
}
console.log('12 words, 9 animals, 16 school stories, 20,000 game rounds OK');
