import {catalog,name as label,description} from './catalog.mjs';
export const slugs={pt:{home:'inicio',dest:'destinos',stay:'hospedagens',act:'experiencias',route:'roteiros',article:'revista',about:'sobre',atlas:'atlas',plan:'planejamento',saved:'favoritos',compare:'comparar',quote:'cotacao',contact:'contato',faq:'perguntas',privacy:'privacidade',terms:'termos',receipt:'confirmacao'},en:{home:'home',dest:'destinations',stay:'stays',act:'experiences',route:'itineraries',article:'journal',about:'about',atlas:'atlas',plan:'planner',saved:'saved',compare:'compare',quote:'quote',contact:'contact',faq:'faq',privacy:'privacy',terms:'terms',receipt:'confirmation'}};
const texts={
 home:['Atlas de viagens | Destinos e roteiros personalizados','Travel atlas | Destinations and tailored itineraries','Explore destinos brasileiros e internacionais, descubra hospedagens e experiências e crie seu próprio roteiro demonstrativo.','Explore Brazilian and international destinations, discover stays and experiences, and build your own demonstration itinerary.'],
 dest:['Destinos de viagem','Travel destinations','Conheça praias, montanhas, culturas e paisagens naturais em 18 destinos do Brasil e do mundo. Explore por região, interesse e investimento.','Discover beaches, mountains, cultures and natural landscapes across 18 destinations in Brazil and worldwide. Explore by region, interest and budget.'],
 stay:['Hospedagens e hospitalidade','Stays and hospitality','Inspire-se em 24 conceitos de hospedagem editorial. Compare estilos, localização, capacidades e estimativas demonstrativas, sem reservas reais.','Discover 24 editorial accommodation concepts. Compare styles, locations, capacities and illustrative estimates, with no real bookings.'],
 act:['Experiências de viagem','Travel experiences','Explore 36 experiências conceituais em natureza, cultura, gastronomia e aventura, com estimativas e requisitos de planejamento.','Explore 36 conceptual nature, culture, food and adventure experiences, with illustrative estimates and planning requirements.'],
 route:['Roteiros de viagem editáveis','Editable travel itineraries','Inspire-se em 12 roteiros demonstrativos, consulte suas etapas e personalize destinos, hospedagens e atividades.','Get inspired by 12 demonstration itineraries, explore their stages and customize destinations, stays and activities.'],
 article:['Revista de viagens','Travel journal','Leia 12 guias editoriais de preparação, turismo responsável, orçamento, gastronomia e cultura para viajar com mais consciência.','Read 12 editorial guides about preparation, responsible travel, budgets, food and culture for more thoughtful journeys.'],
 about:['Sobre o Arribada','About Arribada','Conheça o atlas editorial demonstrativo, sua proposta de exploração geográfica, hospitalidade conceitual e planejamento de viagens.','Learn about this demonstration editorial atlas, geographic exploration, conceptual hospitality and travel planning.'],
 atlas:['Atlas mundial interativo','Interactive world atlas','Explore destinos em um globo geográfico, alterne para mapa ou lista e descubra possibilidades de viagem.','Explore destinations on a geographic globe, switch to a map or list and discover travel possibilities.'],
 plan:['Planejamento de viagem','Travel planner','Organize destinos, datas, hospedagens e experiências em um roteiro personalizado com estimativa demonstrativa.','Arrange destinations, dates, stays and experiences into a personalized demonstration itinerary.'],
 saved:['Favoritos de viagem','Saved travel ideas','Reúna os destinos e experiências que quer explorar depois.','Collect the destinations and experiences you want to explore later.'],
 compare:['Comparar alternativas','Compare alternatives','Compare opções demonstrativas de experiências e hospedagens.','Compare illustrative experience and accommodation options.'],
 quote:['Solicitar cotação demonstrativa','Request a demonstration quote','Solicite uma estimativa para seu roteiro conceitual, sem contratação, cobrança ou reserva real.','Request an estimate for your conceptual itinerary, without a contract, payment or real booking.'],
 contact:['Contato','Contact','Converse sobre seu planejamento e conheça o funcionamento do projeto demonstrativo Arribada.','Explore your travel planning questions and learn how the Arribada demonstration works.'],
 faq:['Perguntas frequentes','Frequently asked questions','Entenda como funcionam o atlas, as estimativas, os roteiros, o planejamento e as solicitações demonstrativas.','Understand the atlas, estimates, itineraries, planning and demonstration requests.'],
 privacy:['Privacidade','Privacy','Entenda o tratamento de dados da demonstração, as preferências locais e como descartar suas próprias solicitações.','Understand demonstration data handling, local preferences and how to discard your own requests.'],
 terms:['Termos de uso','Terms of use','Consulte os limites do projeto demonstrativo, das informações editoriais e das estimativas ilustrativas.','Read the limitations of the demonstration project, editorial information and illustrative estimates.'],
 receipt:['Confirmação','Confirmation','Consulte o recibo da solicitação demonstrativa nesta sessão.','Review your demonstration request receipt in this session.']
};
export const seoPublicPages=new Set(['home','dest','stay','act','route','article','about','atlas','contact','faq']);
const fallbackHost='https://arribada.boundlessanchovy32.chatgpt.site';
export function seoMetadata(lang,page,item=null,origin=fallbackHost,publicMode=false){
 const en=lang==='en',other=en?'pt':'en',code=en?'en':'pt-BR',otherCode=en?'pt-BR':'en';const base=origin.replace(/\/$/,'');
 const valid=!!texts[page]&&(!item||item.kind===page);const p=valid?page:'home',data=texts[p];
 const path=(l,key,obj)=>'/'+l+'/'+slugs[l][key]+(obj?'/'+obj.id:'')+'/';
 const canonical=base+(valid?path(lang,p,item):'/404/'),alternate=base+path(other,p,item);
 const title=valid?(item?label(item,lang)+' | '+data[en?1:0]:data[en?1:0])+' · Arribada':(en?'Page not found':'Página não encontrada')+' · Arribada';
 let desc=valid?(item?description(item,lang)||(en?item.bodyEn:item.body)||label(item,lang):data[en?3:2]):(en?'Find destinations and itineraries in the travel atlas.':'Encontre destinos e roteiros no atlas de viagens.');
 if(item?.kind==='article')desc+=(en?' Read the Arribada editorial guide.':' Leia o guia editorial da Arribada.');
 const img=base+'/media/'+(item?.image||'dest-01.webp');
 const indexable=valid&&seoPublicPages.has(p),robots=publicMode&&indexable?'index,follow':'noindex,nofollow';
 const breadcrumb=[{'@type':'ListItem',position:1,name:en?'Home':'Início',item:base+path(lang,'home',null)}];
 if(p!=='home')breadcrumb.push({'@type':'ListItem',position:2,name:data[en?1:0],item:base+path(lang,p,null)});
 if(item)breadcrumb.push({'@type':'ListItem',position:3,name:label(item,lang),item:canonical});
 let entity={'@type':'WebPage','@id':canonical+'#page',url:canonical,name:title,description:desc,inLanguage:code,isPartOf:{'@id':base+'/#website'}};
 if(item?.kind==='dest')entity.mainEntity={'@type':'TouristDestination',name:label(item,lang),description:desc,geo:{'@type':'GeoCoordinates',latitude:item.lat,longitude:item.lon},image:img};
 if(item?.kind==='article')entity.mainEntity={'@type':'Article',headline:label(item,lang),description:desc,image:img,inLanguage:code,datePublished:item.editorialDate,author:{'@type':'Organization',name:'Arribada editorial'},mainEntityOfPage:canonical};
 if(item?.kind==='route')entity.mainEntity={'@type':'TouristTrip',name:label(item,lang),description:desc,itinerary:{'@type':'ItemList',itemListElement:item.destinations.map((d,i)=>({'@type':'ListItem',position:i+1,item:{'@id':base+path(lang,'dest',catalog.find(x=>x.id===d)),name:label(catalog.find(x=>x.id===d),lang)}}))}};
 if(!item&&['dest','stay','act','route','article'].includes(p)) entity.mainEntity={'@type':'ItemList',itemListElement:catalog.filter(x=>x.kind===p).map((x,i)=>({'@type':'ListItem',position:i+1,name:label(x,lang),url:base+path(lang,p,x)}))};
 const structured={'@context':'https://schema.org','@graph':[{'@type':'WebSite','@id':base+'/#website',url:base+'/',name:'Arribada',inLanguage:['pt-BR','en'],description:'Atlas editorial demonstrativo / Demonstration editorial atlas'},entity,...(breadcrumb.length>1?[{'@type':'BreadcrumbList',itemListElement:breadcrumb}]:[])]};
 return {title,desc,canonical,alternate,code,otherCode,img,robots,indexable,ogType:item?.kind==='article'?'article':'website',structured};
}
export function jsonLd(value){return JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026')}
