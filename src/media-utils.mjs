import manifest from './media.json' with {type:'json'};
export const mediaByFile=new Map(Object.values(manifest).flat().map(m=>[m.file,m]));
export const DETAIL_SIZES='(max-width: 768px) 95vw, (max-width:1200px) 48vw, 600px';
export function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
export function mediaInfo(file){
 let m=mediaByFile.get(file);if(!m)return {src:'/media/'+file,srcset:'',width:null,height:null};
 let variants=[];if(m.tiny)variants.push(['/media/'+m.tiny,m.tinyWidth||480]);if(m.small){let sw=Math.min(640,m.width,Math.round(m.width*640/Math.max(m.width,m.height)));variants.push(['/media/'+m.small,sw])}variants.push(['/media/'+file,m.width]);
 const unique=new Map(variants.map(([p,w])=>[w,p]));return {src:'/media/'+(m.tiny||m.small||file),srcset:unique.size>1?[...unique].sort((a,b)=>a[0]-b[0]).map(([w,p])=>p+' '+w+'w').join(', '):'',width:m.width,height:m.height,position:m.position,license:m.license};
}
export function imageAttrs(file,alt,{eager=false,sizes=DETAIL_SIZES}={}){
 const m=mediaInfo(file),esc=escapeHtml;return `src="${esc(m.src)}" ${m.width?`width="${m.width}" height="${m.height}"`:''} ${m.srcset?`srcset="${esc(m.srcset)}" sizes="${esc(sizes)}"`:''} ${m.position?`style="object-position:${esc(m.position)}"`:''} alt="${esc(alt)}" loading="${eager?'eager':'lazy'}" ${eager?'fetchpriority="high"':''} decoding="async"`;
}
