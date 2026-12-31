import {execFile} from 'node:child_process'; import {promisify} from 'node:util'; import fs from 'node:fs/promises';
const run=promisify(execFile);
const groups={
dest:['Fernando de Noronha','Lençóis Maranhenses National Park','Chapada Diamantina National Park','Bonito, Mato Grosso do Sul','Pantanal','Paraty','Ouro Preto','Iguaçu National Park','Jalapão State Park','Serra da Capivara National Park','Patagonia','Atacama Desert','Machu Picchu','Kyoto','Dolomites','Cape Town','Maldives','Lofoten'],
stay:['Hotel room','Boutique hotel','Resort','Log cabin','Treehouse','Ryokan','Beach house','Desert lodge','Mountain hut','Patio','Hacienda','Adobe','Tropical garden','Infinity pool','Hotel lobby','Villa','Chalet','Cottage','Eco lodge','Riad','Traditional Japanese architecture','Bungalow','Glass house','Overwater bungalow'],
act:['Snorkeling','Kayaking','Hiking','Birdwatching','Scuba diving','Brazilian cuisine','Capoeira','Cachaça','Coffee plantation','Cerrado','Sandboarding','Caving','Canoeing','Horseback riding','Stargazing','Rock art','Baroque architecture','Sailing','Waterfall','Trekking','Tea ceremony','Sushi','Bamboo forest','Alpine climbing','Paragliding','Whale watching','Botanical garden','Safari','Coral reef','Surfing','Cycling','Hot spring','Traditional weaving','Geology','Desert trekking','Forest bathing'],
edit:['Travel photography','Backpacking (travel)','Travel literature','Packing list','Rail travel','Ecotourism','Travel agency','Cultural tourism','Family travel','Food tourism','National park','Travel journal']};
const query=async(params)=>{let u='https://en.wikipedia.org/w/api.php?'+new URLSearchParams({...params,format:'json'});let {stdout}=await run('curl',['-fsSL','--retry','2','--max-time','35','-A','ArribadaPortfolio/1.0',u],{maxBuffer:12000000});return JSON.parse(stdout)};
let manifest={};
for(let [group,topics] of Object.entries(groups)){
 let result=[];
 for(let start=0;start<topics.length;start+=8){
  let batch=topics.slice(start,start+8);
  let pages=await query({action:'query',titles:batch.join('|'),redirects:'1',prop:'pageimages',piprop:'name',pilimit:'50'});
  let norm=new Map([...(pages.query.normalized||[]),...(pages.query.redirects||[])].map(x=>[x.from,x.to]));
  let mapped=batch.map(t=>{let v=t;for(let n=0;n<5&&norm.has(v);n++)v=norm.get(v);return Object.values(pages.query.pages).find(p=>p.title===v)?.pageimage});
  let names=[...new Set(mapped.filter(Boolean))];
  let info=names.length?await query({action:'query',titles:names.map(n=>'File:'+n).join('|'),redirects:'1',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:1400}):{query:{pages:{}}};
  let fNorm=new Map([...(info.query.normalized||[]),...(info.query.redirects||[])].map(x=>[x.from,x.to]));
  for(let i=0;i<batch.length;i++){
   let title='File:'+mapped[i];for(let n=0;n<5&&fNorm.has(title);n++)title=fNorm.get(title);
   let p=Object.values(info.query.pages).find(p=>p.title===title)?.imageinfo?.[0];let m=p?.extmetadata||{};
   let license=m.LicenseShortName?.value||'';let url=p?.thumburl||p?.url;
   let index=start+i, file=group+'-'+String(index+1).padStart(2,'0')+'.webp';
   if(!url||!/^(CC BY|CC0|Public domain|GFDL)/i.test(license)||! /\.(jpg|jpeg|png|webp)(\?|$)/i.test(url)){console.log('SKIP',group,index+1,batch[i],license);continue}
   try {
    await run('curl',['-fsSL','--retry','2','--max-time','45','-A','ArribadaPortfolio/1.0',url,'-o','/tmp/arribada-image']);
    await run('magick',['/tmp/arribada-image','-auto-orient','-resize','1400x1000>','-strip','-quality','82','public/media/'+file]);
    let clean=s=>(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').slice(0,250);
    result.push({index:index+1,topic:batch[i],file,license,author:clean(m.Artist?.value||m.Credit?.value),source:p.descriptionurl});
    console.log('OK',group,index+1,batch[i]);
   }catch(e){console.log('FAILED',group,index+1,e.message.slice(0,100))}
  }
 }
 manifest[group]=result;
 await fs.writeFile('src/media.json',JSON.stringify(manifest,null,2));
}
