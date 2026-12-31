import {geoEquirectangular,geoPath,geoInterpolate} from 'd3-geo';
const projection=geoEquirectangular().scale(720/(2*Math.PI)).translate([360,180]).precision(.25),path=geoPath(projection);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function routeGeometry(items,ids){
 const coords=ids.map(id=>items.find(x=>x.id===id)).filter(Boolean).map(d=>[d.lon,d.lat]);
 return {type:'MultiLineString',coordinates:coords.slice(1).map((p,i)=>{const interp=geoInterpolate(coords[i],p);return Array.from({length:61},(_,j)=>interp(j/60))})};
}
export function mapSVG(items,selected='',route=[],lang=document.documentElement.lang==='en'?'en':'pt'){
 const line=path(routeGeometry(items,route))||'';
 return `<svg viewBox="0 0 720 360" role="group" aria-label="${lang==='en'?'Geographic map of destinations':'Mapa geográfico dos destinos'}" class="flat-map"><rect width="720" height="360" fill="#2647b8"/><image href="/media/world-flat.svg" width="720" height="360" pointer-events="none"/><path class="svg-route" pathLength="1" d="${line}" fill="none" stroke="#a62115" stroke-width="3" stroke-linecap="round"/>${items.map(d=>{const [x,y]=projection([d.lon,d.lat]);return `<g role="button" tabindex="0" data-map="${esc(d.id)}" aria-label="${esc(lang==='en'?d.en:d.name)}" class="map-marker ${selected===d.id?'selected':''}"><circle cx="${x}" cy="${y}" r="11" fill="transparent"/><circle class="map-pin" cx="${x}" cy="${y}" r="${selected===d.id?5:3.5}" fill="#b42e1d" stroke="#fff" stroke-width="1.5"/><title>${esc(lang==='en'?d.en:d.name)}</title></g>`}).join('')}</svg>`;
}
