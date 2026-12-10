import React, { useEffect, useRef, useState } from 'react';

const phoneQuery = '(max-width: 599px), (max-height: 540px) and (max-width: 950px) and (pointer: coarse)';

export default function HeroMedia({ active, reduced }) {
  const [phone, setPhone] = useState(() => matchMedia(phoneQuery).matches);
  const [paused, setPaused] = useState(Boolean(reduced));
  const [blocked, setBlocked] = useState(false);
  const [visible, setVisible] = useState(true);
  const video = useRef(null);
  const asset = phone ? 'media/hero-phone' : 'media/hero-wide';
  useEffect(() => {
    const mq = matchMedia(phoneQuery);
    const change = () => setPhone(mq.matches);
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(video.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => { setPaused(Boolean(reduced)); }, [reduced]);
  useEffect(() => {
    let live = true;
    const player = video.current;
    player.muted = true;
    if (active && visible && !paused) {
      player.play().then(() => { if (live) setBlocked(false); }).catch(() => { if (live) setBlocked(true); });
    } else player.pause();
    return () => { live = false; };
  }, [asset, active, visible, paused]);
  function toggle() {
    if (blocked) {
      video.current.play().then(() => { setPaused(false); setBlocked(false); }).catch(() => {});
    } else setPaused(!paused);
  }
  return <><video className="heroMovie" ref={video} muted playsInline loop preload="metadata" aria-hidden="true"
    poster={asset + '.webp'} src={asset + '.mp4'} />
    <button className="movieControl" aria-label={paused || blocked ? 'Play background video' : 'Pause background video'} onClick={toggle}>
      <span className={paused || blocked ? 'playGlyph' : 'pauseGlyph'} aria-hidden="true" /></button></>;
}
