import React, { useEffect } from 'react';
import { motion, useScroll } from 'framer-motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function ScrollLine() {
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    let frame;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    observer.observe(document.querySelector('main'));
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return <div className="scrollTrack" aria-hidden="true"><motion.div style={{scaleX:scrollYProgress}} /></div>;
}
