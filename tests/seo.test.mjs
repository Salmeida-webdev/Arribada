import test from 'node:test';import assert from 'node:assert/strict';
import {seoMetadata,seoPublicPages,slugs,jsonLd} from '../src/seo.mjs';
import {catalog} from '../src/catalog.mjs';
import {mediaInfo,imageAttrs} from '../src/media-utils.mjs';
const origin='https://example.test';
test('each localized route and detail has reciprocal canonical, metadata and valid honest JSON-LD',()=>{
 let count=0;for(const l of ['pt','en'])for(const [key] of Object.entries(slugs[l]))for(const item of [null,...catalog.filter(x=>x.kind===key)]){
  const m=seoMetadata(l,key,item,origin),alt=seoMetadata(l==='pt'?'en':'pt',key,item,origin);
  assert.equal(m.alternate,alt.canonical);assert.equal(alt.alternate,m.canonical);assert.equal(m.robots,'noindex,nofollow');
  assert.ok(m.desc&&m.title&&m.img);assert.equal(JSON.parse(jsonLd(m.structured))['@context'],'https://schema.org');
  assert.ok(m.structured['@graph'].some(x=>x['@type']==='WebPage'&&x.url===m.canonical));
  assert.ok(!jsonLd(m.structured).includes('aggregateRating'));
  assert.ok(!jsonLd(m.structured).includes('"offers"'));count++;
 }
 assert.equal(count,238);
});
test('public mode includes content but excludes personal utility pages',()=>{
 for(const key of Object.keys(slugs.pt))assert.equal(seoMetadata('pt',key,null,origin,true).robots,seoPublicPages.has(key)?'index,follow':'noindex,nofollow');
 assert.equal(seoMetadata('pt','404',null,origin,true).robots,'noindex,nofollow');
});
test('all image variants include correct intrinsic dimensions and high priority for detail image',()=>{
 const m=mediaInfo('dest-01.webp');assert.ok(m.srcset.includes('480w'));assert.ok(m.srcset.includes('640w'));assert.ok(m.srcset.includes('1400w'));assert.equal(m.width,1400);assert.match(imageAttrs('dest-01.webp','Noronha',{eager:true}),/fetchpriority="high"/);
});
