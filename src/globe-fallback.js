import {geoOrthographic,geoPath,geoGraticule10,geoDistance} from 'd3-geo';import {feature} from 'topojson-client';import world from 'world-atlas/countries-110m.json';
const land=feature(world,world.objects.land),countries=feature(world,world.objects.countries),grid=geoGraticule10();let serial=0;
export function fallbackGlobe(el,items,onSelect,initial){
 let routeIds=[];let uid='atlas-shade-'+(++serial),lon=-28,lat=4,radius=201,selected=initial||items[0]?.id,drag=false,x=0,y=0,moved=0,auto=false,frame=0,last=0,dead=false;
 let projection=geoOrthographic().translate([250,250]).clipAngle(90).precision(.4),path=geoPath(projection);
 function draw(){
  projection.rotate([-lon,-lat]).scale(radius);
  let sphere=path({type:'Sphere'}),l=path(land),c=path(countries),g=path(grid);
  let visible=items.filter(d=>geoDistance([lon,lat],[d.lon,d.lat])<Math.PI/2-.015);
  let route=routeIds.length>1?path({type:'LineString',coordinates:routeIds.map(id=>items.find(d=>d.id===id)).filter(Boolean).map(d=>[d.lon,d.lat])}):'';
  el.innerHTML=`<svg class="fallback-globe" viewBox="0 0 500 500" role="img" aria-label="Globo geográfico interativo"><defs>
  <radialGradient id="${uid}-sea" cx="32%" cy="25%" r="82%"><stop offset="0" stop-color="#5274d9"/><stop offset=".55" stop-color="#2647b8"/><stop offset="1" stop-color="#121e54"/></radialGradient>
  <radialGradient id="${uid}-light" cx="32%" cy="25%" r="78%"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".77" stop-color="#171e38" stop-opacity=".12"/><stop offset="1" stop-color="#101733" stop-opacity=".64"/></radialGradient>
  <clipPath id="${uid}-clip"><path d="${sphere}"/></clipPath></defs>
  <path d="${sphere}" fill="url(#${uid}-sea)" stroke="#a8d5d0" stroke-opacity=".55" stroke-width="1"/>
  <g clip-path="url(#${uid}-clip)"><path d="${l}" fill="#eae3ce" stroke="#bcb9a8" stroke-width=".65"/>
  <path d="${c}" fill="none" stroke="#667a9b" stroke-opacity=".65" stroke-width=".7"/>
  <path d="${g}" fill="none" stroke="#eae3ce" stroke-opacity=".22" stroke-width=".65"/>
  <path d="${sphere}" fill="url(#${uid}-light)" pointer-events="none"/>
  ${route?`<path d="${route}" fill="none" stroke="#f7b198" stroke-width="2" stroke-dasharray="5 3"/>`:''}
  ${visible.map(d=>{let [px,py]=projection([d.lon,d.lat]);return `<circle data-globe-id="${d.id}" cx="${px}" cy="${py}" r="${selected===d.id?5:3}" fill="#d83d25" stroke="#f5e7d4" stroke-width="1"><title>${d.name}</title></circle>`}).join('')}</g></svg>`;
 }
 function animate(t){if(dead||!auto)return; if(document.hidden||!el.getBoundingClientRect().height){frame=requestAnimationFrame(animate);return;}if(!last)last=t;let dt=Math.min(50,t-last);last=t;if(!drag){lon=(lon+dt*.001+180)%360-180;draw()}frame=requestAnimationFrame(animate)}
 function down(e){drag=true;moved=0;x=e.clientX;y=e.clientY;auto=false;cancelAnimationFrame(frame);last=0;el.setPointerCapture(e.pointerId)}
 function move(e){if(!drag)return;let dx=e.clientX-x,dy=e.clientY-y;moved+=Math.abs(dx)+Math.abs(dy);lon-=dx*.35;lat=Math.max(-80,Math.min(80,lat+dy*.35));x=e.clientX;y=e.clientY;if(moved>3)draw()}
 function up(e){if(!drag)return;drag=false;if(moved>8)return;let box=el.getBoundingClientRect(),scale=Math.min(box.width,box.height)/500,ox=(box.width-500*scale)/2,oy=(box.height-500*scale)/2,px=(e.clientX-box.left-ox)/scale,py=(e.clientY-box.top-oy)/scale;
  let hit=items.filter(d=>geoDistance([lon,lat],[d.lon,d.lat])<Math.PI/2).map(d=>({d,p:projection([d.lon,d.lat])})).find(o=>Math.hypot(o.p[0]-px,o.p[1]-py)<12);
  if(hit){selected=hit.d.id;draw();onSelect(selected)}
 }
 const cancel=()=>drag=false;el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',cancel);draw();
 return {route(ids){routeIds=ids;draw()},reset(){lon=-28;lat=4;radius=201;auto=false;cancelAnimationFrame(frame);draw()},scale(n){radius=Math.max(150,Math.min(220,201+(3.05-n)*40));draw()},select(id,focus=true){selected=id;let d=items.find(x=>x.id===id);if(d&&focus){lon=d.lon;lat=d.lat;auto=false;cancelAnimationFrame(frame)}draw()},zoom(n){radius=Math.max(150,Math.min(220,radius-n*40));draw()},toggle(){auto=!auto;last=0;cancelAnimationFrame(frame);if(auto)frame=requestAnimationFrame(animate);return auto},destroy(){dead=true;cancelAnimationFrame(frame);el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',cancel);el.replaceChildren()}};
}
