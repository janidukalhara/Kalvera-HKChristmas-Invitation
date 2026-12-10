import React, { Children, cloneElement, isValidElement, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

function splitWords(children) {
  return Children.map(children, child => {
    if (isValidElement(child)) return cloneElement(child, {}, splitWords(child.props.children));
    if (typeof child !== 'string' && typeof child !== 'number') return child;
    return String(child).split(/(\s+)/).map((word,i) => word.trim()
      ? <span key={i} className="revealWord">{word}</span> : word);
  });
}

export default function ScrollReveal({ as: Tag = 'p', children, ...attrs }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    const node = root.current;
    const words = node.querySelectorAll('.revealWord');
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const trigger = {trigger:node, start:'clamp(top 98%)', end:'clamp(top 79%)', scrub:true, invalidateOnRefresh:true};
      const timeline = gsap.timeline({scrollTrigger:trigger});
      timeline.fromTo(node,{rotation:3,transformOrigin:'0% 50%'},{rotation:0,duration:1,ease:'none'},0);
      // Blur is costly to repaint while scrolling on touch screens.
      const soft = matchMedia('(pointer: coarse)').matches;
      timeline.fromTo(words,{opacity:.1,...(!soft && {filter:'blur(4px)'})},{opacity:1,...(!soft && {filter:'blur(0px)'}),stagger:.05,duration:.8,ease:'none'},0);
    },node);
    return () => mm.revert();
  }, [children]);
  return <Tag ref={root} {...attrs}><span className="sr">{children}</span><span aria-hidden="true">{splitWords(children)}</span></Tag>;
}
