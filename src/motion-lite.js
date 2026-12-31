/* Lightweight mobile scrollytelling retains chapter progression, geographic
   transitions and reduced-motion support without loading the desktop engines. */
import {destinations} from './catalog.mjs';
export function initLiteMotion(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clean=[],progress=document.querySelector('.chapter-progress'),stage=document.querySelector('#story-globe'),hero=document.querySelector('.hero');
 const figures={d1:'globe-atlantic.webp',d12:'globe-atacama.webp',d14:'globe-kyoto.webp'};
 let current='d1',interactive=null,disposed=false;
 if(stage){
 const en=document.documentElement.lang==='en';
 stage.innerHTML='<img class="globe-poster" src="/media/globe-atlantic.webp" width="500" height="500" loading="lazy" decoding="async" alt="'+(en?'Geographic atlas':'Atlas geográfico')+'">';
 if(!reduced){let b=document.createElement('button');b.type='button';b.className='button outline globe-activate';b.textContent=en?'Activate journey globe':'Ativar globo da jornada';stage.append(b);b.addEventListener('click',async()=>{b.disabled=true;try{const {createGlobe}=await import('./globe.js');if(disposed||!stage.isConnected)return;stage.replaceChildren();interactive=createGlobe(stage,destinations,()=>{},current);interactive.select(current);interactive.route(['d1','d12','d14'])}catch{b.disabled=false}},{once:true})}
 }
 const obs=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;const v=e.target;
  if(v.classList.contains('chapter')&&progress){const n=Number(v.dataset.chapter);progress.setAttribute('aria-valuenow',n);progress.firstElementChild.style.width=n/8*100+'%'}
  if(v.classList.contains('geo-step')&&stage&&!reduced&&current!==v.dataset.dest){current=v.dataset.dest;if(interactive){interactive.select(current);return}const img=stage.querySelector('img');if(img){img.src='/media/'+(figures[current]||figures.d1);img.alt=destinations.find(x=>x.id===current)?.name||'Atlas';}}
  if(!reduced){v.classList.add('motion-visible');const counts=v.querySelectorAll('[data-count]');for(const el of counts){if(el.dataset.count)el.textContent=el.dataset.count}}
 }},{threshold:.15,rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('.chapter,.geo-step,.section-head,.featured-grid,.three-grid').forEach(x=>obs.observe(x));
 if(!reduced){const tick=()=>{if(hero)hero.style.setProperty('--scroll-depth',Math.min(15,(scrollY/window.innerHeight)*13)+'px')};let scheduled=false;const scroll=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;tick()})};addEventListener('scroll',scroll,{passive:true});clean.push(()=>removeEventListener('scroll',scroll));}
 return ()=>{disposed=true;interactive?.destroy();obs.disconnect();clean.forEach(f=>f())};
}
