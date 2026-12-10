import { useEffect, useMemo } from 'react';
import {
  BufferGeometry, Float32BufferAttribute, Color, CanvasTexture,
  LinearFilter
} from 'three';

function makeStone(){
  const positions=[],colors=[],uvs=[],indices=[];
  const count=96, rings=13, color=new Color();
  const stoneTone=new Color('#b6a28b'), shadeTone=new Color('#857867');
  const read=(x,y)=>.46*Math.sin(3.71*x+1.48*y)+.34*Math.cos(5.95*y-2.63*x)+.2*Math.sin(12.09*x+7.17*y);
  // A low, softly feathered rocky surface, open at its edge so it merges with the location plate.
  for(let j=0;j<=rings;j++){
    const r=j/rings;
    for(let i=0;i<=count;i++){
      const theta=2*Math.PI*i/count;
      const x=r*Math.cos(theta),z=r*Math.sin(theta),field=read(x,z);
      const y=.004+(.010+r*r*.027)*field-.025*Math.pow(r,3);
      positions.push(x,y,z);
      color.copy(stoneTone).lerp(shadeTone,.15+.24*(field*.5+.5));
      colors.push(color.r,color.g,color.b);
      uvs.push(x*.5+.5,z*.5+.5);
      if(j<rings&&i<count){
        const a=j*(count+1)+i,b=a+count+1;
        indices.push(a,a+1,b, b,a+1,b+1);
      }
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uvs,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}
function groundMap(mode){
  const side=128,canvas=document.createElement('canvas');
  canvas.width=canvas.height=side;
  const ctx=canvas.getContext('2d'),bytes=ctx.createImageData(side,side);
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const u=((x+.5)/side-.5)*2,v=((y+.5)/side-.5)*2,r=Math.hypot(u,v);
    const n=Math.sin(u*18.7+v*4.1)*Math.cos(v*13.1-u*7.5);
    const a=Math.max(0,Math.min(1,(1-r+n*.012)/.38));
    const j=(y*side+x)*4;
    const value=mode==='shadow'?Math.round(255*Math.exp(-r*r*4.6)*Math.max(0,1-r*r)):Math.round(255*a*a*(3-2*a));
    bytes.data[j]=bytes.data[j+1]=bytes.data[j+2]=value;bytes.data[j+3]=255;
  }
  ctx.putImageData(bytes,0,0);
  const map=new CanvasTexture(canvas);
  map.magFilter=LinearFilter;return map;
}
/**
 * Place as a sibling of the turntable/model inside <Canvas gl={{alpha:true}}>.
 * radius is the footprint in world units, groundY is the resting height of the figure.
 * Apply CSS background: url(olive-grove.webp) center center/cover to the canvas wrapper.
 * Light suggestion: hemisphere cream/slate and a soft upper-left key.
 */
export function OliveTerrace({radius=1.35,groundY=0,depth=.83,opacity=.78,contactShadow=true}){
  const resources=useMemo(()=>({geometry:makeStone(),edge:groundMap('edge'),shadow:groundMap('shadow')}),[]);
  useEffect(()=>()=>{resources.geometry.dispose();resources.edge.dispose();resources.shadow.dispose()},[resources]);
  return <group position={[0,groundY-.02*radius,0]}>
    <mesh scale={[radius,radius,depth*radius]} geometry={resources.geometry} receiveShadow renderOrder={-2}>
      <meshStandardMaterial vertexColors roughness={1} metalness={0} alphaMap={resources.edge} opacity={opacity} transparent depthWrite={false} />
    </mesh>
    {contactShadow&&<mesh position={[0,.027*radius,0]} rotation={[-Math.PI/2,0,0]} renderOrder={-1}>
      <planeGeometry args={[radius*.98,radius*.65]}/>
      <meshBasicMaterial color="#3c342c" alphaMap={resources.shadow} opacity={.4} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1}/>
    </mesh>}
  </group>;
}
