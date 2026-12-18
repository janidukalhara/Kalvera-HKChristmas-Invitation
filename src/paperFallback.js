// Low-cost projected highlights for browsers without WebGL2.
export function paperFallback(host, selector) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  host.appendChild(canvas);
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  const brush = sprite.getContext('2d');
  const pearl = brush.createRadialGradient(23,24,2,32,32,32);
  pearl.addColorStop(0,'#ffe6e6');
  pearl.addColorStop(.36,'#ffe6e6ca');
  pearl.addColorStop(.72,'#ffe6e635');
  pearl.addColorStop(.92,'#ffe6e6a5');
  pearl.addColorStop(1,'#ffe6e600');
  brush.fillStyle = pearl;
  brush.fillRect(0,0,64,64);
  let frame, last = 0, hover, pulse;
  const start = performance.now();
  const visible = new Set();
  function draw(now) {
    frame = 0;
    if (!visible.size || document.hidden) return;
    frame = requestAnimationFrame(draw);
    if (now - last < 40) return;
    last = now;
    const {width:w,height:h} = canvas;
    const t = (now-start)/2000, unit = Math.max(19, h/31, w/56);
    ctx.clearRect(0,0,w,h);
    const field = (x,y,a,b) => Math.exp(-((x-a)**2+(y-b)**2)/(.19*h)**2);
    for (let row = -1; row < h/unit*1.5 + 2; row++) {
      const y = row*unit*.67;
      for (let x = (row%2)*unit*.5; x < w+unit; x+=unit) {
        const mx = w*.29*Math.cos(t*.42), my = h*.32*Math.sin(t*.56);
        let height = field(x,y,w/2+mx,h/2+my)+field(x,y,w/2-mx,h/2-my);
        height += .46*Math.max(0,Math.sin(x/unit*.4+Math.cos(y/unit*.23-t))+Math.cos(y/unit*.36-t)-.6);
        if (hover) height+=field(x,y,hover.x,hover.y);
        if (pulse) {
          const age=(now-pulse.time)/1000;
          height+=Math.exp(-(((Math.hypot(x-pulse.x,y-pulse.y)-h*age*.45)/unit)**2)-age);
          if (age>3) pulse=null;
        }
        if (height<.04) continue;
        const k=Math.min(1,height), size=unit*(.6+k*.8);
        ctx.globalAlpha=k*.85*Math.min(1,t);
        ctx.drawImage(sprite,x-size*.5,y-size*(.35+k*.45),size,size*(.65+k*.5));
      }
    }
  }
  function wake(){ if(!frame) frame=requestAnimationFrame(draw); }
  const watch = new IntersectionObserver(entries=>{
    for(const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
    wake();
  });
  document.querySelectorAll(selector).forEach(node=>watch.observe(node));
  const resize=new ResizeObserver(()=>{
    canvas.width=host.clientWidth; canvas.height=host.clientHeight;
    wake();
  });
  resize.observe(host);
  function move(e){
    hover=e.target.closest?.(selector) ? {x:e.clientX,y:e.clientY} : null;
    if(e.type==='pointerdown' && hover) pulse={...hover,time:performance.now()};
  }
  function leave(){hover=null}
  const events={pointermove:move,pointerdown:move,pointerup:leave,pointercancel:leave,blur:leave};
  for(const [name,fn] of Object.entries(events)) window.addEventListener(name,fn,{passive:true});
  document.addEventListener('visibilitychange',wake);
  return ()=>{
    cancelAnimationFrame(frame); resize.disconnect(); watch.disconnect(); canvas.remove();
    for(const [name,fn] of Object.entries(events)) window.removeEventListener(name,fn);
    document.removeEventListener('visibilitychange',wake);
  };
}
