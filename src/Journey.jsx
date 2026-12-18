import React,{useRef} from 'react';
import {motion,useScroll,useTransform,useReducedMotion} from 'framer-motion';
const road='M50 0 C90 60 90 190 50 250 S10 440 50 500 S90 690 50 750 S10 940 50 1000';
export default function Journey({children}){
  const ref=useRef(null),reduced=useReducedMotion();
  const {scrollYProgress}=useScroll({target:ref,offset:['start 75%','end 65%']});
  const clipPath=useTransform(scrollYProgress,v=>'inset(0 0 '+(100-v*100)+'% 0)');
  const line=cls=><svg className={cls} viewBox="0 0 100 1000" preserveAspectRatio="none"><path d={road}/></svg>;
  return <div className="journey" ref={ref}><div className="road" aria-hidden="true">{line('roadBase')}
    <motion.div style={{clipPath:reduced?'none':clipPath}}>{line('roadLit')}</motion.div></div><ol>{children}</ol></div>;
}

// The stationary list item supplies the measurement even as the event slides in.
export function JourneyStop({index,children}){
  const ref=useRef(null);
  const reduced=useReducedMotion();
  const {scrollYProgress}=useScroll({target:ref,offset:['start 94%','start 76%']});
  const x=useTransform(scrollYProgress,[0,1],[index%2 ? 22 : -22,0]);
  const y=useTransform(scrollYProgress,[0,1],[30,0]);
  return <li ref={ref}>
    <motion.div className="stopContent" style={reduced ? {} : {opacity:scrollYProgress,x,y}}>
      {children}
    </motion.div>
  </li>;
}
