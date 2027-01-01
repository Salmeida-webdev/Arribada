import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root='dist/client',origin=new URL(process.env.ARRIBADA_SITE_ORIGIN||'https://arribada.netlify.app').origin;
const headers=await fs.readFile(root+'/_headers','utf8');
if(!headers.includes('script-src '+origin+'/assets/;')||headers.includes("'strict-dynamic'"))throw Error('CSP must allow the complete module graph under /assets/');
const app=await fs.readFile(root+'/assets/app.js');
const integrity='sha384-'+createHash('sha384').update(app).digest('base64');
let pages=0;
async function walk(dir){
 for(const e of await fs.readdir(dir,{withFileTypes:true})){
  const f=path.join(dir,e.name);
  if(e.isDirectory())await walk(f);
  else if(e.name.endsWith('.html')){
   const html=await fs.readFile(f,'utf8');
   if(!html.includes('src="/assets/app.js" integrity="'+integrity+'"'))throw Error('Invalid module integrity: '+f);
   pages++;
  }
 }
}
await walk(root);
for(const file of await fs.readdir(root+'/assets')){
 if(!file.endsWith('.js'))continue;
 const source=await fs.readFile(root+'/assets/'+file,'utf8');
 for(const match of source.matchAll(/(?:from\s*|import\s*\(?\s*)["'](\.\/[^"']+\.js)["']/g)){
  await fs.access(path.join(root,'assets',match[1]));
 }
}
console.log('Netlify CSP and module integrity verified:',pages,'HTML files');
