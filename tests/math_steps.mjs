import assert from 'node:assert/strict';
import fs from 'node:fs';
import { explain } from '../math-steps.mjs';
import { rounds } from '../pond.mjs';
import { generate, random } from '../practice.mjs';

const questions=JSON.parse(fs.readFileSync('math.json')).questions;
const arithmetic=s=>s.replaceAll(' ','').replaceAll('−','-').match(/[+-]?\d+/g).reduce((total,t)=>total+Number(t),0);
function verify(q){
  const path=explain(q);
  assert(path.length>=2, q.id);
  for(const {line,en,ar,groups} of path) {
    assert(line && en && ar && !/undefined|NaN/.test(line), q.id);
    if(q.equation==='shape') continue;
    const [left,right]=line.split(/ [=≠→] /);
    if(right){
      assert.equal(arithmetic(left)===arithmetic(right),!line.includes('≠'),q.id+' '+line);
    }
    const visible=groups.reduce((sum,n)=>sum+n,0);
    assert(visible>=0 && visible<=20 && groups.every(Number.isInteger));
    assert(groups.filter(n=>n>0).reduce((s,n)=>s+n,0)<=20);
    if(groups.length && line.includes(' = ') && !q.equation.includes('_')){
      assert.equal(visible,arithmetic(right),q.id);
    }
  }
  const last=path.at(-1), answer=q.answer;
  if(q.kind==='family')assert.deepEqual(path.map(r=>r.line.replaceAll(' ','').replaceAll('−','-')),answer.split(', '));
  else if(q.equation==='shape')assert(last.line.startsWith(answer));
  else if(answer==='False'||answer==='True')assert.equal(last.line.includes('≠'),answer==='False');
  else if(q.equation.includes('_'))assert.equal(last.line.replaceAll(' ','').replaceAll('−','-'),q.equation.replace('_',answer));
  else assert.equal(last.line.split(' = ').at(-1),answer,q.id);
}
questions.forEach(verify);
const rand=random(147);
for(let lesson=0;lesson<20;lesson++){
  for(let i=0;i<100;i++)verify(generate(questions,lesson,rand(2**32)));
}
for(const max of [10,20]) for(let n=0;n<500;n++){
  const game=rounds(max,()=>rand(10000)/10000);
  assert.equal(game.length,5);
  for(const {first,start,direction,end,hops} of game) {
    assert(first>=0 && first+4<=max);
    assert(start>=first && start<=first+4 && end>=first && end<=first+4);
    assert.equal(start+direction*hops,end);
    assert(hops>0 && hops<=4);
  }
}
console.log('150 school and 2,000 generated math walkthroughs, 5,000 frog rounds OK');
