import {catalog} from './catalog.mjs';
import {validatePlan} from './rules.mjs';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(n=>n.toString(16).padStart(2,'0')).join('');
const seeding=new WeakMap();
async function prepareCatalog(db){
 let v=await db.prepare("SELECT value FROM app_meta WHERE key='catalog_version'").first();
 if(v?.value==='2')return;
 for(let i=0;i<catalog.length;i+=40)await db.batch(catalog.slice(i,i+40).map(x=>db.prepare('INSERT OR REPLACE INTO catalog(kind,id,payload) VALUES(?,?,?)').bind(x.kind,x.id,JSON.stringify(x))));
 await db.prepare("INSERT OR REPLACE INTO app_meta(key,value) VALUES('catalog_version','2')").run();
}
async function seed(db){let pending=seeding.get(db);if(!pending){pending=prepareCatalog(db).finally(()=>seeding.delete(db));seeding.set(db,pending)}return pending;}
async function load(db){await seed(db);let {results}=await db.prepare('SELECT payload FROM catalog ORDER BY kind,id').all();return results.map(x=>JSON.parse(x.payload))}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname.startsWith('/api/')){
  if(!env.DB)return json({error:'database_unavailable'},503);
  try{
   if(url.pathname==='/api/catalog'&&req.method==='GET')return json({items:await load(env.DB)});
   if(!['/api/quotes','/api/contact','/api/discard'].includes(url.pathname)||req.method!=='POST')return json({error:'not_found'},404);
   if(req.headers.get('origin')!==(env.FRONTEND_ORIGIN||url.origin)||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'origin'},403);
   if(Number(req.headers.get('content-length')||0)>16000)return json({error:'size'},413);
   let reader=req.body?.getReader(),chunks=[],size=0;if(!reader)return json({error:'fields'},400);while(true){let {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>16000){await reader.cancel();return json({error:'size'},413)}chunks.push(value)}let combined=new Uint8Array(size),offset=0;for(let c of chunks){combined.set(c,offset);offset+=c.length}let raw=new TextDecoder().decode(combined);
   let data;try{data=JSON.parse(raw)}catch{return json({error:'json'},400)}
   if(!data||typeof data!=='object'||Array.isArray(data))return json({error:'fields'},400);
   if(url.pathname==='/api/discard'){
     if(typeof data.id!=='string'||!/^ARB-[A-F0-9]{8}$/.test(data.id)||typeof data.key!=='string'||!/^[a-f0-9-]{36}$/i.test(data.key))return json({error:'fields'},400);
     const prior=await env.DB.prepare('SELECT id FROM requests WHERE id=? AND request_key=?').bind(data.id,data.key).first();
     if(!prior)return json({error:'not_found'},404);
     await env.DB.prepare('DELETE FROM requests WHERE id=? AND request_key=?').bind(data.id,data.key).run();return json({status:'discarded'});
   }
   let {name,email,consent,key}=data;
   if(typeof name!=='string'||name.trim().length<2||name.length>100||typeof email!=='string'||email.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||consent!==true||typeof key!=='string'||! /^[a-f0-9-]{36}$/i.test(key))return json({error:'fields'},400);
   const kind=url.pathname.endsWith('quotes')?'quote':'contact';
   let checked=kind==='quote'?validatePlan(data.plan,await load(env.DB)):{errors:[],total:0,lines:[]};
   if(checked.errors.length)return json({error:'plan',details:checked.errors},400);
   if(kind==='contact'&&(typeof data.message!=='string'||data.message.trim().length<10||data.message.length>2000))return json({error:'message'},400);
   const payload={name:name.trim(),email:email.trim().toLowerCase(),consent:true,lang:data.lang==='en'?'en':'pt',...(kind==='quote'?{plan:checked.normalized,lines:checked.lines,budget:typeof data.budget==='string'?data.budget.slice(0,100):'',notes:typeof data.notes==='string'?data.notes.slice(0,1000):''}:{message:data.message.trim()})};
   let fingerprint=await hash(JSON.stringify({kind,payload}));
   let prior=await env.DB.prepare('SELECT id,fingerprint,total FROM requests WHERE request_key=?').bind(key).first();
   if(prior)return prior.fingerprint===fingerprint?json({id:prior.id,total:prior.total,status:'received'}):json({error:'duplicate'},409);
   let now=Math.floor(Date.now()/1000),bucket=await hash((req.headers.get('CF-Connecting-IP')||'unknown')+':'+Math.floor(now/600));
   let rate=await env.DB.prepare('INSERT INTO rate_limits(bucket,count,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count').bind(bucket,now+1200).first();
   if(rate.count>12)return json({error:'rate'},429);
   await env.DB.prepare('DELETE FROM rate_limits WHERE expires<?').bind(now).run();
   let id='ARB-'+crypto.randomUUID().slice(0,8).toUpperCase();
   await env.DB.prepare('INSERT INTO requests(id,request_key,fingerprint,kind,payload,total) VALUES(?,?,?,?,?,?) ON CONFLICT(request_key) DO NOTHING').bind(id,key,fingerprint,kind,JSON.stringify(payload),checked.total).run();
   const saved=await env.DB.prepare('SELECT id,fingerprint,total FROM requests WHERE request_key=?').bind(key).first();if(!saved||saved.fingerprint!==fingerprint)return json({error:'duplicate'},409);return json({id:saved.id,total:saved.total,status:'received'},saved.id===id?201:200);
  }catch(error){console.error('Database operation failed:',String(error?.message||'unknown'));return json({error:'service_unavailable'},503)}
 }
 if(!['GET','HEAD'].includes(req.method))return new Response('Method not allowed',{status:405});
 let res=await env.ASSETS.fetch(req);let headers=new Headers(res.headers);
 headers.set('x-content-type-options','nosniff');headers.set('referrer-policy','strict-origin-when-cross-origin');
 headers.set('permissions-policy','camera=(), microphone=(), geolocation=(), payment=()');
 headers.set('x-frame-options','SAMEORIGIN');
 headers.set('content-security-policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'");
 return new Response(res.body,{status:res.status,headers});
}};
