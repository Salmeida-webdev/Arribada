import test from 'node:test';import assert from 'node:assert/strict';import {catalog} from '../src/catalog.mjs';import {validatePlan} from '../src/rules.mjs';
let p={start:'2027-02-01',end:'2027-02-06',adults:2,children:0,destinations:['d1'],stay:'h1',rooms:1,activities:[{id:'e1',day:1,hour:10}]};
test('authoritative pricing',()=>{let r=validatePlan(p,catalog);assert.deepEqual(r.errors,[]);assert.equal(r.total,340*5+70)});
test('invalid dates, capacity and overlap',()=>{let r=validatePlan({...p,end:'2027-01-01',adults:20},catalog);assert.ok(r.errors.includes('dates'));assert.ok(r.errors.includes('capacity'));let o=validatePlan({...p,activities:[...p.activities,...p.activities]},catalog);assert.ok(o.errors.includes('overlap'))});
test('catalog volume and unique ids',()=>{assert.equal(catalog.length,102);assert.equal(new Set(catalog.map(x=>x.id)).size,102)});
test('rejects invalid geography, malformed activity, duplicate destinations and past periods',()=>{
 for(const [v,code] of [[{...p,stay:'h14'},'relationship'],[{...p,activities:[{id:'e21',day:1,hour:10}]},'relationship'],[{...p,destinations:['d1','d14'],activities:[{id:'e1',day:1,hour:8},{id:'e21',day:1,hour:15}]},'relationship'],[{...p,destinations:['d1','d1']},'destinations'],[{...p,activities:[null]},'activity'],[{...p,stay:'',rooms:-2},'capacity'],[{...p,start:'2020-01-01',end:'2020-01-06'},'dates']])assert.ok(validatePlan(v,catalog,{today:'2026-12-31'}).errors.includes(code),code);
});
test('every suggested route has coherent days, stays, activities and price',()=>{
 for(const r of catalog.filter(x=>x.kind==='route')){
  const end=new Date(Date.parse('2027-02-01')+r.days*86400000).toISOString().slice(0,10);
  const v=validatePlan({...p,end,destinations:r.destinations,stay:r.stay,daily:r.daily,activities:r.activities},catalog,{today:'2026-12-31'});
  assert.deepEqual(v.errors,[],r.id);assert.equal(v.total,r.price,r.id);
 }
});
test('normalizes permitted fields and does not store arbitrary client values',()=>{
 const v=validatePlan({...p,unexpected:'no',activities:[{id:'e1',day:1,hour:10,secret:'no'}]},catalog);
 assert.equal(v.normalized.unexpected,undefined);assert.equal(v.normalized.activities[0].secret,undefined);
});
