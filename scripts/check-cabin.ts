import assert from 'node:assert/strict';
import { CABIN_PLAN } from '../src/lib/brickPlan';
import { PARTS } from '../src/data/cabin-data.js';
import { stepContents } from '../src/lib/plan/contents';

const plan=CABIN_PLAN;
assert.equal(plan.items.length,47);
assert.equal(plan.steps.length,12);
assert.equal(plan.parts.length,17);
assert.equal(plan.parts.reduce((sum,p)=>sum+p.qty,0),47);
assert.equal(new Set(plan.items.map(p=>p.key)).size,47);
assert.deepEqual(plan.steps.map((_,i)=>stepContents(plan,i).parts.reduce((sum,p)=>sum+p.count,0)),[1,2,6,7,8,5,4,3,2,1,2,6]);
for(const item of plan.items){
 assert.equal(item.kind,'part');
 if(item.kind!=='part')continue;
 assert(plan.parts.some(p=>p.id===item.ref));
 assert.equal(item.states.length,1);
 assert.deepEqual(item.states[0].pos,item.final.pos);
 assert(item.states[0].step>=0&&item.states[0].step<12);
 assert.equal(item.states[0].from?.[1],32);
}
for(const type of plan.parts){
 assert(type.pieces?.length);
 assert(type.size.every(n=>n>0));
 const studs=type.pieces!.filter(p=>p.shape==='cyl');
 assert.equal(studs.length,Math.round(type.size[0]/8)*Math.round(type.size[2]/8));
}
const epsilon=1e-6;
const overlaps=(a:typeof PARTS[number],b:typeof PARTS[number],axis:'x'|'y'|'z',size:'w'|'h'|'d')=>Math.min(a[axis]+a[size],b[axis]+b[size])-Math.max(a[axis],b[axis])>epsilon;
for(const p of PARTS){
 if(p.y>epsilon)assert(PARTS.some(q=>q.id<p.id&&q.step<=p.step&&Math.abs(q.y+q.h-p.y)<epsilon&&overlaps(p,q,'x','w')&&overlaps(p,q,'z','d')),`Unsupported body ${p.id}`);
 for(const q of PARTS.filter(q=>q.id>p.id))assert(!(overlaps(p,q,'x','w')&&overlaps(p,q,'y','h')&&overlaps(p,q,'z','d')),`Intersecting bodies ${p.id}, ${q.id}`);
}
console.log('Passed: native Bygga plan, 47 placed bricks, 17 part types, 12 step inventories, stud geometry, no body intersections, and support by preceding bricks. Physical assembly is not certified.');
