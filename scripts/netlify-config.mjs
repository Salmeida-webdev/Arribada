import fs from 'node:fs/promises';
const api=process.env.ARRIBADA_API_ORIGIN;
if(!api||new URL(api).protocol!=='https:'||new URL(api).origin!==api)throw Error('Set ARRIBADA_API_ORIGIN to the HTTPS Worker origin');
await fs.writeFile('dist/client/_redirects',`/api/* ${api}/api/:splat 200\n`);
await fs.writeFile('dist/client/_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  X-Frame-Options: SAMEORIGIN
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'
/assets/*
  Cache-Control: public, max-age=0, must-revalidate
/media/*
  Cache-Control: public, max-age=86400
`);
