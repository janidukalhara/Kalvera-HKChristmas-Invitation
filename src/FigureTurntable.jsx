import React, {useEffect, useRef} from 'react';
import {boundYaw, MAX_YAW, ORBIT_SPEED, orbitYaw, yawPhase} from './figureOrbit';

export default function FigureTurntable({visible, reduced}) {
  const canvas = useRef(null);
  const angle = useRef(0);
  useEffect(() => {
    const node = canvas.current;
    if (!visible) return;
    const ctx = node.getContext('2d');
    if (!ctx) return;
    const sheet = new Image();
    let raf, disposed = false, phase = yawPhase(angle.current), lastTime = 0;
    let resumeAt = performance.now() + 1800, drag = null;
    function paint() {
      if (!sheet.naturalWidth) return;
      const w = sheet.naturalWidth / 7, h = sheet.naturalHeight / 3;
      const frame = 10 - 10 * angle.current / MAX_YAW;
      const lo = Math.floor(frame), hi = Math.min(20,lo+1), mix = frame-lo;
      ctx.clearRect(0,0,w,h);
      function draw(index, opacity) {
        ctx.globalAlpha = opacity;
        ctx.drawImage(sheet,index%7*w,Math.floor(index/7)*h,w,h,0,0,w,h);
      }
      ctx.globalCompositeOperation='source-over';
      draw(lo,1-mix);
      if (mix) {ctx.globalCompositeOperation='lighter';draw(hi,mix);}
      ctx.globalAlpha=1;
      node.setAttribute('aria-valuenow', String(Math.round(angle.current*180/Math.PI)));
    }
    function tick(now) {
      const dt = lastTime ? Math.min(.1,(now-lastTime)/1000) : 0;
      lastTime=now;
      if (!drag && now>=resumeAt) {
        phase+=dt*ORBIT_SPEED;
        angle.current=orbitYaw(phase);
        paint();
      }
      raf=requestAnimationFrame(tick);
    }
    function manual(value) {
      angle.current=boundYaw(value);
      phase=yawPhase(angle.current);
      resumeAt=performance.now()+2000;
      paint();
    }
    function down(e) {
      if (!e.isPrimary || e.button!==0) return;
      drag={id:e.pointerId,x:e.clientX,start:angle.current};
      node.setPointerCapture(e.pointerId);
    }
    function move(e) { if (drag?.id===e.pointerId) manual(drag.start+(e.clientX-drag.x)*.0065); }
    function up(e) { if (drag?.id===e.pointerId) {drag=null;resumeAt=performance.now()+2000;} }
    function key(e) {
      if (!['ArrowLeft','ArrowRight','Home'].includes(e.key)) return;
      e.preventDefault();
      manual(e.key==='Home' ? 0 : angle.current+(e.key==='ArrowRight' ? 1 : -1)*MAX_YAW/10);
    }
    sheet.onload=() => {
      if (disposed) return;
      node.width=sheet.naturalWidth/7;node.height=sheet.naturalHeight/3;
      paint();node.style.opacity='1';node.parentElement.classList.add('turntableLoaded');
      if (!reduced) raf=requestAnimationFrame(tick);
    };
    sheet.src='media/christ-turntable.webp';
    const listeners={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,keydown:key};
    for (const [type,fn] of Object.entries(listeners)) node.addEventListener(type,fn);
    return () => {
      disposed=true; cancelAnimationFrame(raf);
      for (const [type,fn] of Object.entries(listeners)) node.removeEventListener(type,fn);
    };
  }, [visible,reduced]);
  return <canvas ref={canvas} className="statuePoster turntablePoster" tabIndex={0} role="slider"
    aria-label="Turn the Jesus figure left or right" aria-valuemin={-15} aria-valuemax={15} aria-valuenow={0} />;
}
