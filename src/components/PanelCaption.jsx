import { useEffect, useRef, useState } from 'react';
import { usePerformance } from './use-performance.js';

// Reserve the complete caption's layout, but render only the typed prefix.
function TypedCaption({ text, className }) {
  const ref = useRef(null);
  const [count, setCount] = useState(0);
  const letters = Array.from(text);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const length = Array.from(text).length;
    const duration = Math.min(5000, Math.max(650, length * 32));
    let observer, timer, deadline, started = false, disposed = false;
    const finish = () => {
      window.clearInterval(timer);
      window.clearTimeout(deadline);
      observer?.disconnect();
      if (!disposed) setCount(length);
    };
    const start = () => {
      if (started || disposed) return;
      started = true;
      observer?.disconnect();
      if (media.matches) { finish(); return; }
      const began = performance.now();
      timer = window.setInterval(() => {
        const next = Math.min(length, Math.floor((performance.now() - began) * length / duration));
        if (next >= length) finish();
        else if (!disposed) setCount(next);
      }, 32);
      deadline = window.setTimeout(finish, duration + 80);
    };
    const motionChange = () => { if (media.matches) finish(); };
    media.addEventListener?.('change', motionChange);
    if (media.matches) finish();
    else if (typeof IntersectionObserver === 'undefined') start();
    else {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) start();
      }, { threshold: 0.15 });
      observer.observe(node);
    }
    return () => {
      disposed = true;
      observer?.disconnect();
      window.clearInterval(timer);
      window.clearTimeout(deadline);
      media.removeEventListener?.('change', motionChange);
    };
  }, [text]);
  return <p ref={ref} className={className + ' wildcard-panel-caption--typing'}>
    <span className="wildcard-panel-caption__measure">{text}</span>
    <span className="wildcard-panel-caption__text" aria-hidden="true">{letters.slice(0, count).join('')}</span>
  </p>;
}

export default function PanelCaption({ text, active = false, className = '' }) {
  const profile = usePerformance();
  const classes = 'wildcard-gothic-label wildcard-panel-caption ' + className;
  const motionAllowed = typeof window !== 'undefined' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (active && profile.name !== 'lightweight' && motionAllowed) {
    return <TypedCaption key={text} text={text} className={classes} />;
  }
  return <p className={classes}><span className="wildcard-panel-caption__text">{text}</span></p>;
}
