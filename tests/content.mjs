import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {generate} from '../practice.mjs';

const ids=new Set(), assets=new Set();
let generated=0;
// Deliberately separate from the arithmetic generator.
function calc(expr) {
  assert.match(expr,/^\d+(?:[+-]\d+)*$/);
  return expr.match(/[+-]?\d+/g).reduce((n,t)=>n+Number(t),0);
}
function verify(expr,answer) {
  const [x,y]=expr.replace(/_+/g,answer).split('=');
  if (!y) assert.equal(calc(x),Number(answer));
  else if (['True','False'].includes(answer)) assert.equal(calc(x)===calc(y),answer==='True');
  else assert.equal(calc(x),calc(y));
}
function check(q) {
  assert.ok(q.answer&&q.text&&q.explanation&&q.lesson);
  assert.equal(new Set(q.options).size,q.options.length);
  if(q.kind==='choice')assert.ok(q.options.includes(q.answer),q.text);
  if(q.kind==='letter')assert.equal(q.text.toLowerCase().replace('_',q.answer),q.focus);
  if(q.kind==='order')assert.deepEqual(q.answer.split(' ').sort(),q.options.slice().sort());
  if(q.subject!=='math')return;
  if(q.kind==='family')q.answer.split(', ').forEach(e=>verify(e,''));
  else if(q.source==='pdf'&&q.equation!=='shape')verify(q.equation,q.answer);
  else if(q.source==='generated'){
    const ns=q.text.match(/\d+/g).map(Number);
    if(q.lesson.startsWith('5.5'))assert.equal(ns.reduce((a,b)=>a+b),+q.answer);
    else if(q.lesson.startsWith('5.6'))assert.equal(ns[0]-ns[1],+q.answer);
    else verify(q.text.split('. ').at(-1).replaceAll(' ','').replaceAll('−','-'),q.answer);
    assert.ok(!q.options.some(o=>Number(o)<0));
  }
}
for(const [sub,counts] of Object.entries({
 math:[8,8,8,8,8,8,8,8,8,8,8,6,8,8,8,8,6,8,6,4],
 english:[8,8,15,15,5,5,5,12,10,10,11,3,3],
 arabic:[10,14,17,5,6],science:55,citizenship:46
})){
 let bank,words;
 if(typeof counts==='number'){
   const data=vm.runInNewContext(fs.readFileSync('data-'+sub+'.js','utf8')+';({QUESTIONS,WORDS,LESSONS})');
   bank=Array.from(data.QUESTIONS,q=>({subject:sub,lessonIndex:q.lesson,lesson:data.LESSONS[q.lesson].en}));
   words=JSON.parse(JSON.stringify(data.WORDS));
   assert.equal(bank.length,counts);
 } else {
   const manifest=JSON.parse(fs.readFileSync(sub+'.json'));
   assert.equal(manifest.version,1);
   bank=manifest.questions;
   const groups=new Map();
   for(const [i,q] of bank.entries()){
     assert.equal(q.id,sub+'-'+(i+1));assert(!ids.has(q.id));ids.add(q.id);
     groups.set(q.lesson,(groups.get(q.lesson)||0)+1);
     assert.equal(q.number,sub==='math'?i+1:groups.get(q.lesson));
     assert.equal(q.source,'pdf');assert.equal(q.subject,sub);
     assert.equal(q.ambiguity,!!q.note);
     assert(q.page>0&&q.page<={english:16,math:20,arabic:3}[sub]);
     if(sub==='math')assert.equal(q.asset,'sheets/math-'+(2+Math.floor(i/8))+'-'+(i%8+1)+'.webp');
     if(q.asset){assets.add(q.asset);assert(q.asset.startsWith('sheets/'+sub+'-'+q.page+'-'));}
     check(q);
   }
   if (sub==='arabic' || sub==='math') {
     const key=JSON.parse(fs.readFileSync('tests/'+sub+'-key.json'));
     if(sub==='math'){
       assert.equal(key[77],'15');
       assert.equal(bank[77].equation,'9+5');
       assert.deepEqual(bank[77].printedOptions,['2','15']);
       key[77]='14'; // the marked option matches the dots, not the first sum
     } else {
       assert(bank.every(q=>!q.review));
       assert.equal(bank[5].printedOptions[1],'صَفَاءً');
       assert.equal(bank[44].options.length,4);
     }
     assert.deepEqual(bank.map(q=>q.answer),key);
   }
   if (sub==='english') {
     const key=JSON.parse(fs.readFileSync('tests/english-key.json'));
     assert.deepEqual(bank.map(q=>q.kind==='open'?'Answers will vary':q.answer),key);
     for (const q of bank.filter(q=>q.kind==='multi')) {
       assert(q.answer.every(a=>q.options.includes(a)));
     }
   }
   assert.deepEqual([...groups.values()],counts);
 }
 const lessons=[...new Set(bank.map(q=>q.lesson))];
 for(const [index,l] of lessons.entries()){
   for(let n=0;n<100;n++){
     const seed=Math.imul(n,2654435761)>>>0;
     const q=generate(bank,index,seed,words);
     assert.equal(q.source,'generated');assert.equal(q.lesson,l);
     if(words)assert(words.some(w=>w[1]===q.answer&&w[0]===bank.find(r=>r.lesson===l).lessonIndex));
     assert.deepEqual(generate(bank,index,seed,words),q);
     check(q);generated++;
   }
 }
 console.log(sub,bank.length,lessons.length);
}
assert.equal(assets.size,187);
assert.equal(fs.readdirSync('sheets').length,assets.size);
const hashes=new Set();
for(const file of assets){
 const buf=fs.readFileSync(file);
 assert.equal(buf.toString('ascii',8,16),'WEBPVP8L');
 hashes.add(createHash('sha256').update(buf).digest('hex'));
}
assert.equal(hashes.size,assets.size);
console.log(ids.size,'source IDs,',assets.size,'unique images,',generated,'generated checks');

const progress=vm.runInNewContext(fs.readFileSync('progress.js','utf8')+';Progress',{
 localStorage:{getItem:k=>k==='science-g1-q2'?'{"stars":7}':null}
});
const s=progress.load('science-g1-q2-v2');
assert.equal(s.stars,7);
progress.daily(s);progress.daily(s);
assert.equal(s.stars,10);
const yesterday=new Date();
yesterday.setDate(yesterday.getDate()-1);
s.daily=progress.day(yesterday);
progress.daily(s);
assert.equal(s.streak,2);
s.daily='2020-1-1';
progress.daily(s);
assert.equal(s.streak,1);
assert.equal(s.longest,2);
assert.equal(s.stars,16);
console.log('Migration, rewards, streak and missed-day retention OK');
