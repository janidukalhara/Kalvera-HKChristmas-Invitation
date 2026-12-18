// Low-cost projected highlights for browsers without WebGL2.
export function paperFallback(host, selector) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  host.appendChild(canvas);
  // Prepaint the red and evergreen faces with a white specular highlight.
  const sprites = ['#b3141f','#175436'].map(ink => {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 80;
    const brush = tile.getContext('2d');
    const shine = brush.createRadialGradient(28,22,1,40,40,39);
    shine.addColorStop(0,'#ffffff');
    shine.addColorStop(.22,'#fffffff0');
    shine.addColorStop(.48,ink+'50');
    shine.addColorStop(.72,ink+'cc');
    shine.addColorStop(.83,'#ffffffd0');
    shine.addColorStop(1,ink+'00');
    brush.fillStyle = shine;
    brush.beginPath();
    brush.moveTo(40,1);
    brush.bezierCurveTo(49,1,53,22,72,49);
    brush.bezierCurveTo(104,90,-24,90,8,49);
    brush.bezierCurveTo(27,22,31,1,40,1);
    brush.fill();
    return tile;
  });
  let frame, last = 0, hover, pulse, scrollingUntil = 0;
  function scroll() {
    scrollingUntil = performance.now() + 130;
    hover = null;
  }
  const start = performance.now();
  const visible = new Set();
  function draw(now) {
    frame = 0;
    if (!visible.size || document.hidden) return;
    frame = requestAnimationFrame(draw);
    if (now - last < (now < scrollingUntil ? 64 : 40)) return;
    last = now;
    const {width:w,height:h} = canvas;
    const t = (now-start)/2000, unit = Math.max(19, h/31, w/56);
    ctx.clearRect(0,0,w,h);
    const field = (x,y,a,b) => Math.exp(-((x-a)**2+(y-b)**2)/(.19*h)**2);
    const mx = w*.29*Math.cos(t*.42), my = h*.32*Math.sin(t*.56);
    for (let row = -1; row < h/unit*1.5 + 2; row++) {
      const y = row*unit*.67;
      const curl=Math.cos(y/unit*.23-t), ripple=Math.cos(y/unit*.36-t), phase=1.25*Math.sin(y/h*5+t*.84);
      for (let x = (row%2)*unit*.5; x < w+unit; x+=unit) {

        let height = field(x,y,w/2+mx,h/2+my)+field(x,y,w/2-mx,h/2-my);
        height += .46*Math.max(0,Math.sin(x/unit*.4+curl)+ripple-.6);
        if (hover) height+=field(x,y,hover.x,hover.y);
        if (pulse) {
          const age=(now-pulse.time)/1000;
          height+=Math.exp(-(((Math.hypot(x-pulse.x,y-pulse.y)-h*age*.45)/unit)**2)-age);
          if (age>3) pulse=null;
        }
        if (height<.04) continue;
        const k=Math.min(1,height), size=unit*(.78+k*.74);
        const tint = Math.sin(x/w*5.6+phase);
        const sprite = sprites[tint>0 ? 1 : 0];
        ctx.globalAlpha=Math.sqrt(k)*.59;
        ctx.drawImage(sprite,x-size*.5,y-size*(.35+k*.45),size,size*(.58+k*.54));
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
  const events={scroll,pointermove:move,pointerdown:move,pointerup:leave,pointercancel:leave,blur:leave};
  for(const [name,fn] of Object.entries(events)) window.addEventListener(name,fn,{passive:true});
  document.addEventListener('visibilitychange',wake);
  return ()=>{
    cancelAnimationFrame(frame); resize.disconnect(); watch.disconnect(); canvas.remove();
    for(const [name,fn] of Object.entries(events)) window.removeEventListener(name,fn);
    document.removeEventListener('visibilitychange',wake);
  };
}
