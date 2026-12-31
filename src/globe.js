import {fallbackGlobe} from './globe-fallback.js';
import * as THREE from 'three';
import {geoPath,geoInterpolate} from 'd3-geo';
import {land,countries,graticule,projection} from './cartography.js';
const rad=Math.PI/180;
const point=(lat,lon,r=1)=>new THREE.Vector3(r*Math.cos(lat*rad)*Math.cos(lon*rad),r*Math.sin(lat*rad),-r*Math.cos(lat*rad)*Math.sin(lon*rad));
function texture(low=false){
 const c=document.createElement('canvas');c.width=low?1024:2048;c.height=c.width/2;const ctx=c.getContext('2d'),path=geoPath(projection(c.width,c.height),ctx);
 ctx.fillStyle='#2647b8';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#eae3ce';ctx.beginPath();path(land);ctx.fill();
 ctx.strokeStyle='rgba(234,227,206,.22)';ctx.lineWidth=1;ctx.beginPath();path(graticule);ctx.stroke();
 ctx.strokeStyle='rgba(23,30,56,.28)';ctx.beginPath();path(countries);ctx.stroke();
 let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
export function createGlobe(el,items,onSelect,initial){
 let renderer,frame,disposed=false,visible=true,contextLost=false,backup=null,drag=false,lastX=0,lastY=0, moved=0, auto=!matchMedia('(prefers-reduced-motion: reduce)').matches, target=null,zoom=3.05,selected=initial||items[0]?.id;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return fallbackGlobe(el,items,onSelect,selected);
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{return fallbackGlobe(el,items,onSelect,selected)}
 const low=matchMedia('(pointer:coarse),(max-width:767px)').matches;renderer.setPixelRatio(Math.min(devicePixelRatio,low?1.15:1.65));renderer.outputColorSpace=THREE.SRGBColorSpace;el.append(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(39,1,.1,50);camera.position.z=zoom;
 const group=new THREE.Group();scene.add(group);
 const sphere=new THREE.Mesh(new THREE.SphereGeometry(1,low?48:devicePixelRatio>2?64:96,low?32:48),new THREE.MeshStandardMaterial({map:texture(low),roughness:.82,metalness:.03}));group.add(sphere);
 const halo=new THREE.Mesh(new THREE.SphereGeometry(1.035,48,32),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,uniforms:{tint:{value:new THREE.Color(0xa8d5d0)}},vertexShader:'varying vec3 n; varying vec3 v; void main(){n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.0);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n;varying vec3 v;uniform vec3 tint;void main(){float a=pow(1.0-abs(dot(n,v)),2.5)*0.35;gl_FragColor=vec4(tint,a);}'}));scene.add(halo);
 scene.add(new THREE.AmbientLight(0xeae3ce,1.65));const light=new THREE.DirectionalLight(0xffffff,2.2);light.position.set(-3,4,5);scene.add(light);
 const markers=new Map();for(let d of items){let m=new THREE.Mesh(new THREE.SphereGeometry(.021,12,10),new THREE.MeshBasicMaterial({color:0xd83d25}));m.position.copy(point(d.lat,d.lon,1.012));m.userData.id=d.id;group.add(m);markers.set(d.id,m)}
 let routeLine=null;
 function route(ids){if(backup){backup.route(ids);return}if(routeLine){group.remove(routeLine);routeLine.geometry.dispose();routeLine.material.dispose();routeLine=null}
 let pts=[];for(let i=1;i<ids.length;i++){let a=items.find(x=>x.id===ids[i-1]),b=items.find(x=>x.id===ids[i]);if(!a||!b)continue;let interp=geoInterpolate([a.lon,a.lat],[b.lon,b.lat]);for(let j=0;j<=60;j++){let t=j/60;let [lon,lat]=interp(t);pts.push(point(lat,lon,1.018+Math.sin(t*Math.PI)*.09))}}
 if(pts.length){routeLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xffb59b}));group.add(routeLine)}}
 function select(id,focus=true){selected=id;if(backup){backup.select(id,focus);return}for(let [k,m] of markers)m.scale.setScalar(k===id?1.65:1);let d=items.find(x=>x.id===id);if(d&&focus){let v=point(d.lat,d.lon);target=new THREE.Quaternion().setFromUnitVectors(v,new THREE.Vector3(0,0,1));auto=false}}
 let resize=()=>{let w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()};let ro=new ResizeObserver(resize);ro.observe(el);resize();
 const ray=new THREE.Raycaster(),mouse=new THREE.Vector2(),pointers=new Map();let pinch=0;
 const down=e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){let [a,b]=pointers.values();pinch=Math.hypot(a.x-b.x,a.y-b.y);moved=100}drag=true;moved=0;lastX=e.clientX;lastY=e.clientY;target=null;auto=false;renderer.domElement.setPointerCapture(e.pointerId)};
 const move=e=>{if(!drag)return;if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){let [a,b]=pointers.values(),n=Math.hypot(a.x-b.x,a.y-b.y);zoom=Math.max(2.55,Math.min(5,zoom-(n-pinch)*.006));pinch=n;moved=100;return}let dx=e.clientX-lastX,dy=e.clientY-lastY;moved+=Math.abs(dx)+Math.abs(dy);group.rotation.y+=dx*.008;group.rotation.x+=dy*.008;lastX=e.clientX;lastY=e.clientY};
 const up=e=>{pointers.delete(e.pointerId);pinch=0;if(!drag)return;drag=false;if(moved>8)return;let b=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));ray.setFromCamera(mouse,camera);let hits=ray.intersectObjects([...markers.values()]);const surface=ray.intersectObject(sphere)[0];if(hits.length&&(!surface||hits[0].distance<surface.distance+.015)){let id=hits[0].object.userData.id;select(id);onSelect(id)}};
 renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',e=>{drag=false;pointers.delete(e.pointerId);pinch=0});
 group.rotation.y=-65*rad;select(selected,false);route([]); const io=new IntersectionObserver(e=>{visible=e.some(x=>x.isIntersecting)},{rootMargin:'100px'});io.observe(el); const lost=e=>{e.preventDefault();contextLost=true;renderer.domElement.style.display='none';backup=fallbackGlobe(el,items,onSelect,selected);backup.select(selected);};renderer.domElement.addEventListener('webglcontextlost',lost);
 function render(){if(disposed)return;frame=requestAnimationFrame(render);if(!visible||document.hidden||contextLost)return;if(target)group.quaternion.slerp(target,.065);else if(auto&&!drag)group.rotation.y+=.0004;camera.position.z+=(zoom-camera.position.z)*.15;renderer.render(scene,camera)}render();
 return {select,route,reset(){if(backup)return backup.reset();target=null;auto=false;zoom=3.05;group.rotation.set(0,-65*rad,0)},scale(n){if(backup)return backup.scale(n);zoom=Math.max(2.55,Math.min(5,n))},zoom(n){if(backup)return backup.zoom(n);zoom=Math.max(2.55,Math.min(5,zoom+n))},toggle(){if(backup)return backup.toggle();auto=!auto;return auto},destroy(){disposed=true;backup?.destroy();cancelAnimationFrame(frame);ro.disconnect();io.disconnect();halo.geometry.dispose();halo.material.dispose();sphere.geometry.dispose();sphere.material.map.dispose();sphere.material.dispose();for(let m of markers.values()){m.geometry.dispose();m.material.dispose()}if(routeLine){routeLine.geometry.dispose();routeLine.material.dispose()}renderer.dispose();el.replaceChildren()}};
}
