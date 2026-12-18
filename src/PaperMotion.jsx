import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import Ferrofluid from './Ferrofluid';
import './paper.css';

const paper = 'main > :is(.welcome,.date,.story,.meaning,.words,.venue)';

export default function PaperMotion() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(false);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (reduced) return;
    // Preserve native touch momentum, pinch zoom, and keyboard scrolling.
    const smooth = matchMedia('(pointer: fine)').matches ? new Lenis({
      autoRaf: true, smoothWheel: true, syncTouch: false, lerp: .13,
      anchors: true, prevent: node => node.isContentEditable
    }) : null;
    // Prepare the shader while idle instead of compiling during the first scroll.
    const prepare = () => setStarted(true);
    const idle = window.requestIdleCallback?.(prepare, {timeout: 1400});
    const timer = idle == null ? setTimeout(prepare, 700) : null;
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio > 0) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setActive(visible.size > 0);
      if (visible.size) setStarted(true);
    }, { threshold: [0, .001] });
    document.querySelectorAll(paper).forEach(node => observer.observe(node));
    return () => {
      if (idle != null) window.cancelIdleCallback(idle);
      clearTimeout(timer);
      observer.disconnect();
      smooth?.destroy();
    };
  }, [reduced]);
  if (reduced || !started) return null;
  return <Ferrofluid className="paperMotion" data-paused={active ? undefined : ''} aria-hidden="true" surfaceSelector={paper}
    colors={['#b3141f','#175436','#ffffff']} spikeHeight={1} sharpness={2.5}
    tilt={48} magnets={2} mouseInteraction clickPulse brightness={1} scale={1.6}
    turbulence={1} fluidity={.5} speed={.5} magnetism={1.22} variation={0}
    flowDirection="down" mouseStrength={1} mouseRadius={.22} intro={false}
    lightMode={false} paused={!active}/>;
}
