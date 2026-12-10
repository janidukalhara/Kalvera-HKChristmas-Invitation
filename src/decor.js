// Hand-built ornament meshes are projected and shaded in camera space.
const TAU = Math.PI * 2;
const gold = [216, 158, 64];
const paleGold = [247, 211, 132];
const spruce = [38, 107, 78];
const oxblood = [157, 42, 50];
const ivory = [238, 219, 178];
const dark = [49, 45, 37];
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const offset = (c, n) => c.map(v => clamp(v + n, 0, 255));

function makeScene() {
  const faces = [];
  function polygon(points, color, metal = 0) {
    const [a,b,c] = points;
    const u = b.map((v,i) => v-a[i]), v = c.map((val,i) => val-a[i]);
    const normal = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const size = Math.hypot(...normal);
    if (size < .000001) return;
    faces.push({points,normal:normal.map(n => n/size),color,metal});
  }

  function lathe(x,y,z,profile,color,segments = 24,metal = 0) {
    const row = ([r,h,depth = r]) => Array.from({length:segments},(_,i) => {
      const a = i / segments * TAU;
      return [x + r*Math.cos(a), y+h, z+depth*Math.sin(a)];
    });
    let low = row(profile[0]);
    for (const item of profile.slice(1)) {
      const high = row(item);
      for (let i=0;i<segments;i++) {
        const j=(i+1)%segments;
        polygon([low[i],high[i],high[j],low[j]],color,metal);
      }
      low = high;
    }
  }

  function ball(x,y,z,r,color,metal = 0,wide = 1) {
    const profile = [];
    const rings = r < .1 ? 5 : 9;
    for (let i=0;i<=rings;i++) {
      const a = Math.PI*i/rings;
      profile.push([Math.max(.0003,r*Math.sin(a))*wide,-r*Math.cos(a),Math.max(.0003,r*Math.sin(a))]);
    }
    lathe(x,y,z,profile,color,r < .1 ? 8 : 14,metal);
  }

  function box(x,y,z,w,h,d,color) {
    const pts = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]
      .map(([i,j,k])=>[x+i*w/2,y+j*h/2,z+k*d/2]);
    for(const face of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[5,1,2,6],[3,7,6,2],[0,1,5,4]])
      polygon(face.map(i=>pts[i]),color,.08);
  }
  function ribbon(x,y,z,dir,scale) {
    for(let i=0;i<20;i++) {
      const f=t=>{
        const a=t*TAU;
        return [x+dir*scale*(1-Math.cos(a))*.5,y+scale*(.38-.38*Math.cos(a)+.23*Math.sin(a)),z+.12*Math.sin(a)];
      };
      const a=f(i/20),b=f((i+1)/20);
      polygon([[a[0],a[1],a[2]-.07],[b[0],b[1],b[2]-.07],[b[0],b[1],b[2]+.07],[a[0],a[1],a[2]+.07]],paleGold,.75);
    }
  }
  function star(x,y,z,r) {
    const ring = Array.from({length:10},(_,i)=>{
      const a=Math.PI/2+i*TAU/10, radius=i%2?r*.45:r;
      return [x+radius*Math.cos(a),y+radius*Math.sin(a),z];
    });
    for(let i=0;i<10;i++) {
      const j=(i+1)%10;
      polygon([[x,y,z+.16],ring[i],ring[j]],i%2?paleGold:gold,.94);
      polygon([[x,y,z-.12],ring[j],ring[i]],gold,.80);
    }
  }
  function bauble(x,y,z,r,color) {
    ball(x,y,z,r,color,.82);
    lathe(x,y+r*.92,z,[[r*.20,0],[r*.25,.015],[r*.25,r*.22],[r*.15,r*.25],[.001,r*.25]],gold,10,.8);
  }
  // Thin lacquered plinth with a double gilt rim.
  lathe(0,0,0,[[.001,-.19],[2.99,-.19,1.14],[3.07,-.12,1.21],[3.07,-.03,1.21],[3.00,0,1.18],[.001,0]], [46,76,65],60,.15);
  lathe(0,0,0,[[3.06,-.135,1.2],[3.08,-.115,1.215],[3.08,-.095,1.215]],gold,60,.68);

  // Spruce boughs; their alternating tips and overlapping skirts retain a tree silhouette.
  const tx=-.34,tz=-.36;
  lathe(tx,0,tz,[[.16,0],[.15,.62]], [108,67,46],12);
  const layers=[[.30,.99,1.46],[.68,.87,1.69],[1.03,.74,1.91],[1.36,.60,2.13],[1.66,.49,2.35],[1.93,.37,2.58],[2.19,.24,2.73]];
  layers.forEach(([base,r,peak],level)=>{
    const n=30,phase=level*.14;
    const ring = Array.from({length:n},(_,i)=>{
      const a=i*TAU/n+phase, tip=i%2===0,rad=r*(tip?1:.81);
      return [tx+Math.cos(a)*rad,base+(tip?0:.12),tz+Math.sin(a)*rad];
    });
    for(let i=0;i<n;i++) {
      let j=(i+1)%n;
      polygon([ring[i],[tx,peak,tz],ring[j]],offset(spruce,level*3+(i%2?5:-6)),.10);
      polygon([ring[j],[tx,base+.09,tz],ring[i]], [36,71,53]);
    }
  });
  const accents=[[214,160,69],[220,91,73],[223,196,141],[162,47,55]];
  for(let i=0;i<19;i++) {
    const y=.43+i*.108,t=i*1.55,r=.94*(1-(y-.32)/2.9);
    const x=tx+Math.cos(t)*r,z=tz+Math.sin(t)*r;
    ball(x,y,z,.044+.012*(i%3),accents[i%4],.68);
  }
  star(tx,2.87,tz,.38);

  // Wrapped ruby parcel with pale gold ribbon meeting in a real raised bow.
  const gx=-1.79, gz=.22, gw=.99,gd=.77,gh=.74;
  box(gx,gh/2,gz,gw,gh,gd,oxblood);
  box(gx,.735,gz,gw+.055,.19,gd+.048,[186,53,58]);
  box(gx,.421,gz,.139,.847,gd+.065,gold);
  box(gx,.421,gz,gw+.07,.847,.132,paleGold);
  ribbon(gx,.842,gz,1,.37);ribbon(gx,.842,gz,-1,.37);
  ball(gx,.91,gz,.103,paleGold,.70);

  // Polished brass bell with flared lip, contrasting clapper and a ribbon eye.
  const bx=1.14,bz=-.02;
  lathe(bx,.13,bz,[[.001,.15],[.36,.13],[.45,.048],[.51,.067],[.52,.14],[.45,.19],[.36,.31],[.30,.53],[.28,.79],[.22,.91],[.12,.98],[.001,1.00]],gold,30,.88);
  lathe(bx,.13,bz,[[.515,.105],[.527,.117],[.513,.148]],paleGold,30,1);
  ball(bx,.14,bz+.07,.13,[132,78,34],.8);
  const torus=(rad,t)=>{
    const a=t*TAU,rr=.034;
    return Array.from({length:7},(_,i)=>{const b=i*TAU/7;return [bx+(rad+rr*Math.cos(b))*Math.cos(a),1.19+(rad+rr*Math.cos(b))*Math.sin(a),bz+rr*Math.sin(b)]});
  };
  for(let i=0;i<18;i++){const a=torus(.116,i/18),b=torus(.116,(i+1)/18);for(let j=0;j<7;j++)polygon([a[j],a[(j+1)%7],b[(j+1)%7],b[j]],paleGold,.7)}

  bauble(2.05,.37,.42,.37,[161,44,55]);
  bauble(1.64,.22,.71,.22,[215,166,80]);
  bauble(.45,.19,.79,.19,[79,143,134]);
  return faces;
}

export function mountDecor(canvas) {
  if(!canvas) return ()=>{};
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','A three-dimensional Christmas keepsake: a star-topped pine, a ribboned present, a brass bell and lacquered baubles.');
  const ctx=canvas.getContext('2d');
  if(!ctx) return ()=>{};
  const faces=makeScene(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let w=0,h=0,frame=0,seen=true,released=false,angle=.03,target=.03,elapsed=0,last=0;
  const tilt=.22,cv=Math.cos(tilt),sv=Math.sin(tilt);
  function paint() {
    if (!w||!h) return;
    const cx=Math.cos(angle),sx=Math.sin(angle),scale=Math.min(w/6.65,h/4.02);
    const midY=h*.53;
    function project([x,y,z]){
      const a=cx*x+sx*z,b=-sx*x+cx*z,z1=sv*(y-1.26)+cv*b,k=9/(9-z1);
      return [w/2+a*k*scale,midY-(cv*(y-1.26)-sv*b)*scale*k,z1];
    }
    ctx.clearRect(0,0,w,h);
    const sh=ctx.createRadialGradient(w/2,midY+scale*1.28,0,w/2,midY+scale*1.28,scale*2.75);
    sh.addColorStop(0,'rgba(5,12,9,.27)');sh.addColorStop(1,'rgba(5,12,9,0)');
    ctx.save();ctx.translate(w/2,midY+scale*1.28);ctx.scale(1,.11);ctx.translate(-w/2,-midY-scale*1.28);
    ctx.fillStyle=sh;ctx.fillRect(0,midY-scale*2,w,h*3);ctx.restore();
    const batch=[];
    for(const f of faces) {
      const [nx,ny,nz]=f.normal,ax=cx*nx+sx*nz,az=-sx*nx+cx*nz,ay=cv*ny-sv*az,depth=sv*ny+cv*az;
      const points=f.points.map(project);
      const nzView=depth;
      const light=Math.max(0,-.47*ax+.73*ay+.5*nzView);
      const spec=f.metal*Math.pow(Math.max(0,-.22*ax+.38*ay+.898*nzView),18);
      const rim=f.metal*Math.pow(1-Math.abs(depth),2)*.12;
      const col=f.color.map(k=>Math.round(clamp(k*(.56+.52*light+rim)+spec*106,0,255)));
      batch.push({p:points,z:points.reduce((s,a)=>s+a[2],0)/points.length,c:'rgb('+col.join(',')+')'});
    }
    batch.sort((a,b)=>a.z-b.z);
    for(const f of batch){
      ctx.beginPath();ctx.moveTo(f.p[0][0],f.p[0][1]);for(let i=1;i<f.p.length;i++)ctx.lineTo(f.p[i][0],f.p[i][1]);
      ctx.closePath();ctx.fillStyle=ctx.strokeStyle=f.c;ctx.fill();ctx.lineWidth=.42;ctx.stroke();
    }
  }
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0}
  function loop(now){
    frame=0;
    if(released||!seen||document.hidden||reduced.matches)return;
    if(!last||now-last>=60){
      const dt=last?Math.min((now-last)/1000,.13):0;
      elapsed+=dt;last=now;angle+=(target+.066*Math.sin(elapsed*.37)-angle)*.27;paint();
    }
    frame=requestAnimationFrame(loop);
  }
  function play(){
    if(released||!seen||document.hidden){stop();return}
    if(reduced.matches){stop();angle=.03;paint();return}
    if(!frame)frame=requestAnimationFrame(loop);
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();
    if(rect.width<=0||rect.height<=0)return;
    w=rect.width;h=rect.height;
    const dpr=Math.min(window.devicePixelRatio||1,1.75);
    canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    paint();play();
  }
  const move=e=>{if(!reduced.matches){const r=canvas.getBoundingClientRect();target=clamp((e.clientX-r.left)/r.width-.5,-.5,.5)*.44+.03}};
  const leave=()=>{target=.03};
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{seen=entries[0].isIntersecting;play()}):null;
  observer?.observe(canvas);
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  if(ro)ro.observe(canvas);else window.addEventListener('resize',resize);
  canvas.addEventListener('pointermove',move,{passive:true});canvas.addEventListener('pointerleave',leave);
  document.addEventListener('visibilitychange',play);reduced.addEventListener?.('change',play);
  resize();return ()=>{
    released=true;stop();observer?.disconnect();ro?.disconnect();
    window.removeEventListener('resize',resize);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerleave',leave);
    document.removeEventListener('visibilitychange',play);reduced.removeEventListener?.('change',play);
  };
}
