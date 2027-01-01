import fs from 'node:fs/promises';import {createHash} from 'node:crypto';import path from 'node:path';
const api=process.env.ARRIBADA_API_ORIGIN;
if(!api||new URL(api).protocol!=='https:'||new URL(api).origin!==api)throw Error('Set ARRIBADA_API_ORIGIN to the HTTPS Worker origin');
await fs.writeFile('dist/client/_redirects',`/api/* ${api}/api/:splat 200\n`);
const scriptOrigin=new URL(process.env.ARRIBADA_SITE_ORIGIN||'https://arribada.netlify.app').origin;
const integrity='sha384-'+createHash('sha384').update(await fs.readFile('dist/client/assets/app.js')).digest('base64');
async function secureHtml(dir){for(const entry of await fs.readdir(dir,{withFileTypes:true})){let file=path.join(dir,entry.name);if(entry.isDirectory())await secureHtml(file);else if(entry.name.endsWith('.html')){let html=await fs.readFile(file,'utf8');html=html.replaceAll('<script type="module" src="/assets/app.js">',`<script type="module" src="/assets/app.js" integrity="${integrity}" crossorigin="anonymous">`);await fs.writeFile(file,html)}}}
await secureHtml('dist/client');
await fs.writeFile('dist/client/_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  X-Frame-Options: SAMEORIGIN
  Content-Security-Policy: default-src 'self'; script-src ${scriptOrigin}/assets/; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'
/assets/*
  Cache-Control: public, max-age=0, must-revalidate
/media/*
  Cache-Control: public, max-age=86400
`);
