import React from 'react';
import './flight.css';

// All media paths are relative to the served invitation. Mount on bow click,
// then unmount after FLIGHT_MS. The host starts hoho.mp3 in the click gesture.
export const FLIGHT_MS = 5200;
const team = [
  {x:310,y:243,s:142},{x:397,y:300,s:158},
  {x:510,y:180,s:147},{x:605,y:233,s:165},
  {x:715,y:120,s:155},{x:813,y:169,s:173},
  {x:1007,y:85,s:178}
];
const sleigh={x:37,y:285,w:270,h:246};
const harness = d=>[d.x+d.s*.66,d.y+d.s*.54];

export default function Flight({assetBase='./',className=''}) {
 const base=assetBase.endsWith('/')?assetBase:assetBase+'/';
 const trace=team.map(harness);
 const ribbons=[[[207,397],...trace.filter((_,i)=>i%2===0)],[[207,403],...trace.filter((_,i)=>i%2===1),trace.at(-1)]];
 function rein(points,offset) {
  return points.slice(1).reduce((path,[x,y],i)=>{
   const [px,py]=points[i];
   return path+' Q '+((x+px)/2)+' '+(Math.max(y,py)+23+offset)+' '+x+' '+(y+offset);
  },'M '+points[0][0]+' '+(points[0][1]+offset));
 }
 return <div className={'kal-flight '+className} role="img" aria-label="Santa flies past on his sleigh, pulled by seven reindeer.">
  <picture style={{"--city-image":"url("+base+"sky-wide.webp)"}} className="flightCity" aria-hidden="true">
   <source media="(max-aspect-ratio: 7/10)" srcSet={base+'sky-phone.webp'}/>
   <source media="(max-aspect-ratio: 5/4)" srcSet={base+'sky-tablet.webp'}/>
   <img src={base+'sky-wide.webp'} alt="" loading="eager" fetchPriority="high"/>
  </picture>
  <svg className="kal-flight-team" viewBox="0 0 1220 585" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
   <g className="kal-flight-stars" fill="#ffe2a0">{Array.from({length:23},(_,i)=>{
    const x=4+(i*71)%260,y=478-(i*37)%145,s=i%4===0?5:2;return <path key={i} transform={'translate('+x+' '+y+')'} d={'M0 '+(-s)+' Q0 0 '+s+' 0 Q0 0 0 '+s+' Q0 0 '+(-s)+' 0 Q0 0 0 '+(-s)} style={{animationDelay:-(i%6)*.19+'s'}}/>;
   })}</g>
   {ribbons.map((r,i)=><g key={i} fill="none" strokeLinecap="round"><path d={rein(r,0)} stroke="#552719" strokeWidth="3.2"/><path d={rein(r,-1)} stroke="#ddab65" strokeWidth="1.6"/></g>)}
   <g className="kal-sleigh-bob"><image href={base+'santa-sleigh.webp'} x={sleigh.x} y={sleigh.y} width={sleigh.w} height={sleigh.h}/></g>
   {team.map((d,i)=><g key={i} className="kal-deer-bob" style={{animationDelay:-(i*.16)+'s',animationDuration:(.97+i%3*.12)+'s',transformOrigin:(d.x+d.s/2)+'px '+(d.y+d.s/2)+'px'}}>
    <image data-reindeer={i+1} href={base+'reindeer.webp'} x={d.x} y={d.y} width={d.s} height={d.s} opacity={i%2||i===6?1:.94}/>
   </g>)}
  </svg>
 </div>;
}
