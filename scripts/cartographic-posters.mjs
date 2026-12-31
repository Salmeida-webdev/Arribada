import fs from 'node:fs/promises';
import {geoPath,geoOrthographic,geoDistance} from 'd3-geo';
import {land,countries,graticule,projection} from '../src/cartography.js';
import {destinations} from '../src/catalog.mjs';
const p=geoPath(projection(720,360)).digits(1);
await fs.writeFile('public/media/world-flat.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360"><rect width="720" height="360" fill="#2647b8"/><path d="${p(land)}" fill="#eae3ce" stroke="#b8ac8e" stroke-width=".5"/><path d="${p(graticule)}" fill="none" stroke="#171e38" opacity=".12" stroke-width=".5"/></svg>`);
let lon=-28,lat=4;
for(const [name,lo,la] of [['globe-atlantic',-28,4],['globe-atacama',-68,-23],['globe-kyoto',135,35]]){
 const proj=geoOrthographic().translate([250,250]).rotate([-lo,-la]).scale(201).clipAngle(90).precision(.5),path=geoPath(proj).digits(1);
 const visible=destinations.filter(d=>geoDistance([lo,la],[d.lon,d.lat])<Math.PI/2-.015);
 await fs.writeFile('public/media/'+name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><defs><radialGradient id="o" cx=".32" cy=".25" r=".82"><stop offset="0" stop-color="#5274d9"/><stop offset=".55" stop-color="#2647b8"/><stop offset="1" stop-color="#121e54"/></radialGradient><clipPath id="g"><path d="${path({type:'Sphere'})}"/></clipPath></defs><path d="${path({type:'Sphere'})}" fill="url(#o)" stroke="#a8d5d0" stroke-width="1"/><g clip-path="url(#g)"><path d="${path(land)}" fill="#eae3ce" stroke="#bcb9a8" stroke-width=".65"/><path d="${path(countries)}" fill="none" stroke="#667a9b" stroke-opacity=".65" stroke-width=".7"/><path d="${path(graticule)}" fill="none" stroke="#eae3ce" stroke-opacity=".22" stroke-width=".65"/>${visible.map(d=>{let [x,y]=proj([d.lon,d.lat]);return `<circle cx="${x}" cy="${y}" r="3.5" fill="#d83d25" stroke="#fff" stroke-width="1"/>`}).join('')}</g></svg>`)
}
