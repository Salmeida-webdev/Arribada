import gsap from 'gsap';import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {destinations} from './catalog.mjs';
gsap.registerPlugin(ScrollTrigger);
export function initMotion(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let stopCompass=()=>{}, globe=null,observer=null,dead=false,el=document.querySelector('#story-globe'),lastDest='d1',compassObs=null;const ce=document.querySelector('#compass-motion');if(ce){compassObs=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){compassObs.disconnect();import('./compass.js').then(({compass})=>{if(!dead&&ce.isConnected)stopCompass=compass(ce)})}},{threshold:.3});compassObs.observe(ce)}
 if(el){el.innerHTML='<img class="globe-poster" src="/media/globe-atlantic.webp" width="500" height="500" loading="lazy" decoding="async" alt="Atlas geográfico">';observer=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting&&x.intersectionRatio>=.25)&&!globe&&scrollY>200){observer.disconnect();import('./globe.js').then(({createGlobe})=>{if(dead||!el.isConnected)return;el.replaceChildren();globe=createGlobe(el,destinations,()=>{},lastDest);globe.select(lastDest);globe.route(['d1','d12','d14'])})}},{threshold:[.25,.5],rootMargin:'0px'});observer.observe(el)}
 const progress=document.querySelector('.chapter-progress');let chapterObs=new IntersectionObserver(entries=>{let v=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(v&&progress){const n=Number(v.target.dataset.chapter);progress.setAttribute('aria-valuenow',n);progress.firstElementChild.style.width=n/8*100+'%'}},{rootMargin:'-25% 0px -30% 0px'});document.querySelectorAll('.chapter').forEach(x=>chapterObs.observe(x));
 const release=()=>{dead=true;stopCompass();compassObs?.disconnect();observer?.disconnect();chapterObs.disconnect();globe?.destroy()};
 if(reduced)return release;
 let ctx=gsap.context(()=>{
  gsap.from('.hero-copy h1,.hero-copy p,.hero-actions',{opacity:0,y:12,duration:.7,stagger:.1,ease:'power2.out'});
  gsap.to('.hero-landscape',{yPercent:12,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.hero-gridlines',{yPercent:5,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.globe-stage',{yPercent:3,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.utils.toArray('.section-head h2,.geo-step h2').forEach(el=>{let text=el.textContent;el.setAttribute('aria-label',text);el.textContent='';for(const word of text.split(' ')){const span=document.createElement('span');span.className='motion-word';span.setAttribute('aria-hidden','true');span.textContent=word;el.append(span,' ')}gsap.from(el.querySelectorAll('span'),{opacity:0,y:14,duration:.55,stagger:.035,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 92%',once:true}})});
  gsap.utils.toArray('.featured-grid,.three-grid').forEach(el=>gsap.from(el.children,{opacity:0,y:16,duration:.5,stagger:.07,scrollTrigger:{trigger:el,start:'top 94%',once:true}}));
  gsap.utils.toArray('.geo-step').forEach((step,i)=>ScrollTrigger.create({trigger:step,start:'top 75%',end:'bottom 35%',onEnter:()=>{lastDest=step.dataset.dest;globe?.select(lastDest)},onEnterBack:()=>{lastDest=step.dataset.dest;globe?.select(lastDest)},onUpdate:self=>{globe?.scale(3.9-.8*self.progress)}}));
  gsap.utils.toArray('[data-count]').forEach(el=>{const n=Number(el.dataset.count),state={value:0};gsap.to(state,{value:n,duration:.9,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 92%',once:true},onUpdate:()=>el.textContent=Math.round(state.value)})});
  if(matchMedia('(min-width: 1000px)').matches&&document.querySelector('.geo-stage')){
    gsap.utils.toArray('.geo-step h2').forEach(h=>gsap.fromTo(h,{y:10,opacity:.7},{y:0,opacity:1,scrollTrigger:{trigger:h,start:'top 85%',end:'top 45%',scrub:true}}));
  }
 });
 const tilt=e=>{const card=e.target.closest('.travel-card');if(!card||!matchMedia('(pointer:fine)').matches)return;let r=card.getBoundingClientRect();card.style.setProperty('--tilt-x',((e.clientY-r.top)/r.height-.5)*-3+'deg');card.style.setProperty('--tilt-y',((e.clientX-r.left)/r.width-.5)*3+'deg')};
 const clear=e=>{const c=e.target.closest('.travel-card');if(c&&!c.contains(e.relatedTarget)){c.style.removeProperty('--tilt-x');c.style.removeProperty('--tilt-y')}};
 document.addEventListener('pointermove',tilt);document.addEventListener('pointerout',clear);
 return ()=>{release();ctx.revert();document.removeEventListener('pointermove',tilt);document.removeEventListener('pointerout',clear)};
}
