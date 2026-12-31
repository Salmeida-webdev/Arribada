import api from '../src/worker.mjs';
export default {fetch(request,env,ctx){
 const path=new URL(request.url).pathname;
 if(!path.startsWith('/api/'))return new Response('Not found',{status:404});
 return api.fetch(request,env,ctx);
}};
