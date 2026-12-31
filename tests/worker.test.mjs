import test from 'node:test';import assert from 'node:assert/strict';import worker from '../src/worker.mjs';import {localDB} from '../scripts/local-db.mjs';
test('catalog, quote persistence, idempotency and origin protection',async()=>{let DB=localDB();let env={DB};let base='https://example.test';let c=await worker.fetch(new Request(base+'/api/catalog'),env);assert.equal(c.status,200);assert.equal((await c.json()).items.length,102);
let data={name:'Tester',email:'test@example.com',consent:true,key:crypto.randomUUID(),lang:'pt',plan:{start:'2027-02-01',end:'2027-02-06',adults:2,children:0,destinations:['d1'],stay:'h1',rooms:1,activities:[{id:'e1',day:1,hour:10}]}};
let send=(origin=base)=>worker.fetch(new Request(base+'/api/quotes',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)}),env);
assert.equal((await send('https://evil.test')).status,403);let a=await send();assert.equal(a.status,201);let result=await a.json();assert.equal(result.total,1770);let b=await send();assert.equal((await b.json()).id,result.id);assert.equal((await DB.prepare('SELECT count(*) AS n FROM requests').first()).n,1);DB.close()});
test('invalid payloads, concurrency and data isolation',async()=>{
 const DB=localDB(),env={DB},base='https://example.test';
 const send=(value,path='/api/quotes')=>worker.fetch(new Request(base+path,{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify(value)}),env);
 assert.equal((await send(null)).status,400);assert.equal((await send([])).status,400);
 assert.equal((await send('x'.repeat(20000))).status,413);
 const value={name:'Fictício',email:'qa@example.test',consent:true,key:crypto.randomUUID(),lang:'pt',plan:{start:'2027-02-01',end:'2027-02-06',adults:2,children:0,destinations:['d1'],stay:'h1',rooms:1,activities:[]}};
 const copies=await Promise.all([send(value),send(value)]);const [a,b]=await Promise.all(copies.map(r=>r.json()));assert.equal(a.id,b.id);assert.equal((await DB.prepare('SELECT count(*) AS n FROM requests').first()).n,1);
 assert.equal((await send({...value,name:'Other'})).status,409);
 assert.equal((await worker.fetch(new Request(base+'/api/quotes'),env)).status,404);
 DB.close();
});
test('discard requires exact request ownership key',async()=>{
 const DB=localDB(),env={DB},base='https://example.test';
 const send=(value,path)=>worker.fetch(new Request(base+path,{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify(value)}),env);
 const key=crypto.randomUUID(),r=await send({name:'Demonstração',email:'qa@example.test',consent:true,key,message:'Mensagem ficcional para teste'},'/api/contact');assert.equal(r.status,201);const {id}=await r.json();
 assert.equal((await send({id,key:crypto.randomUUID()},'/api/discard')).status,404);
 assert.equal((await send({id,key},'/api/discard')).status,200);
 assert.equal((await DB.prepare('SELECT count(*) AS n FROM requests').first()).n,0);
 DB.close();
});
