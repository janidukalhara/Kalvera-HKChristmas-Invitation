import React, { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

import FigureTurntable from './FigureTurntable';
import { ORBIT_SPEED } from './figureOrbit';
import ScrollReveal from './ScrollReveal';

const Viewer = lazy(() => import('./ModelViewer'));
const sayings = [
  ['Peace I leave with you, my peace I give unto you', 'John 14:27'],
  ['Ye are the light of the world.', 'Matthew 5:14'],
  ['Blessed are the peacemakers: for they shall be called the children of God.', 'Matthew 5:9'],
  ['That ye love one another, as I have loved you.', 'John 15:12'],
];

class ViewerBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Words() {
  const section = useRef(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [useFallback,setUseFallback] = useState(false);
  const [portrait, setPortrait] = useState(true);
  const [verse, setVerse] = useState(0);
  const reduced = useReducedMotion();
  const [line, reference] = sayings[verse];
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin: '350px' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {threshold:.18});
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    document.body.classList.toggle('readingVerses', inView);
    return () => document.body.classList.remove('readingVerses');
  }, [inView]);
  useEffect(() => {
    if (paused || !inView || reduced) return;
    const timer = setInterval(() => {
      if (!document.hidden) setVerse(v => (v + 1) % sayings.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [paused, inView, reduced, verse]);
  return <section className="words" id="words" ref={section} aria-labelledby="wordsTitle">
    <div className="verseFrame">
      <div className={"statueStage" + (portrait ? " portraitView" : "")} role="group" aria-label="Sacred Heart of Jesus wearing an ivory robe and red mantle">
        <img className={'statuePoster' + (ready ? ' loaded' : '')} alt="" loading="lazy" src="media/christ-portrait.webp" />
        {useFallback && <FigureTurntable visible={inView} reduced={reduced}/>}
        {near && !useFallback && <ViewerBoundary onFailure={() => {setReady(false);setUseFallback(true);}}><Suspense fallback={null}><Viewer url="media/christ-statue.glb" width="100%" height="100%"
          className="statueViewer" environment="studio" autoRotate portrait={portrait} environmentIntensity={1} exposure={1}
          intro="none" autoRotateSpeed={ORBIT_SPEED} autoRotateDelay={2} dragRotate turntable zoom
          hoverTilt={0} float={0} shadow shadowOpacity={0.45} fit={0.93} offsetX={0} offsetY={0}
          startAngle={0} tilt={0} resetOnDoubleClick onModelLoaded={() => setReady(true)} /></Suspense></ViewerBoundary>}
        <div className="figureControls"><button onClick={() => setPortrait(value => !value)}>{portrait ? 'Full figure' : 'Portrait view'}</button></div>
      </div>
      <div className="versePanel"><ScrollReveal as="b" className="kicker">WORDS OF JESUS</ScrollReveal><ScrollReveal as="h2" id="wordsTitle">A moment of <i>peace.</i></ScrollReveal>
        <div className="verseLines" aria-live={paused || reduced ? "polite" : "off"} aria-atomic="true">
          <motion.blockquote key={verse} initial={reduced ? false : {opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{duration:.35}}>
            <p>“{line}”</p><cite>{reference} · KJV</cite>
          </motion.blockquote>
        </div>
        <div className="verseControls"><button aria-label="Previous verse" onClick={() => setVerse((verse+3)%4)}>←</button>
          <span>{verse + 1} / 4</span><button aria-label="Next verse" onClick={() => setVerse((verse+1)%4)}>→</button>{!reduced && <button className="quotePlay" aria-label={paused ? "Resume automatic verses" : "Pause automatic verses"} onClick={() => setPaused(p => !p)}><span aria-hidden="true" className={paused ? "playGlyph" : "pauseGlyph"}/></button>}</div>
      </div>
    </div>
  </section>;
}
