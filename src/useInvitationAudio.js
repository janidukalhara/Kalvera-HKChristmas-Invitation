import { useEffect, useRef, useState } from 'react';

const greeting = 'media/santa-greeting.mp3';
const carol = 'media/jingle-bells.mp3';

export default function useInvitationAudio() {
  const audio = useRef(null);
  const opened = useRef(false);
  const enabled = useRef(true);
  const attempt = useRef(0);
  const [sound, setSound] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const fade = useRef(0);
  const ducked = useRef(false);
  function duck() { ducked.current = true; ++attempt.current; cancelAnimationFrame(fade.current); audio.current.pause(); }
  function unduck() { if (!ducked.current) return; ducked.current = false; startMusic(); }

  function startMusic() {
    const player = audio.current;
    if (!player || !opened.current || !enabled.current || ducked.current) return;
    if (player.getAttribute('src') !== carol) player.src = carol;
    const ticket = ++attempt.current;
    player.loop = true;
    player.muted = false;
    player.volume = 0;
    cancelAnimationFrame(fade.current);
    player.play().then(() => {
      if (ticket !== attempt.current) return;
      setBlocked(false);
      const start = performance.now();
      function fadeIn(now) {
        if (ticket !== attempt.current) return;
        const progress = Math.min(1, (now - start) / 1000);
        player.volume = .82 * progress;
        if (progress < 1) fade.current = requestAnimationFrame(fadeIn);
      }
      fade.current = requestAnimationFrame(fadeIn);
    }).catch(() => { if (ticket === attempt.current) setBlocked(true); });
  }

  function reset() {
    opened.current = false;
    ducked.current = false;
    ++attempt.current;
    cancelAnimationFrame(fade.current);
    const player = audio.current;
    player.pause();
    player.loop = false;
    player.src = greeting;
    player.volume = 1;
    player.muted = !enabled.current;
    setBlocked(false);
  }
  function greet() {
    reset();
    if (enabled.current) audio.current.play().catch(() => {});
  }
  function enter() {
    opened.current = true;
    const player = audio.current;
    if (player.ended || player.paused || player.error) startMusic();
  }
  function toggle() {
    if (blocked && enabled.current) { startMusic(); return; }
    enabled.current = !enabled.current;
    setSound(enabled.current);
    if (enabled.current && opened.current) startMusic();
    else if (!enabled.current) {
      ++attempt.current;
      cancelAnimationFrame(fade.current);
      audio.current.muted = true;
      audio.current.pause();
      setBlocked(false);
    }
  }
  useEffect(() => () => { ++attempt.current; cancelAnimationFrame(fade.current); }, []);
  return {duck, unduck, audio, sound, blocked, greet, enter, reset, toggle, startMusic, greeting};
}
