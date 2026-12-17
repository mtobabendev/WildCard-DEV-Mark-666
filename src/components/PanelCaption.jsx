import { useEffect, useRef, useState } from 'react';
import { usePerformance } from './use-performance.js';

// The real text never participates in the reveal. Only the decorative ink does.
export default function PanelCaption({ text, active = false, className = '' }) {
  const ref = useRef(null);
  const played = useRef(false);
  const [inking, setInking] = useState(false);
  const profile = usePerformance();
  useEffect(() => {
    if (!active || played.current || profile.name === 'lightweight' ||
        typeof IntersectionObserver === 'undefined' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const node = ref.current;
    if (!node) return;
    let deadline;
    const observer = new IntersectionObserver(entries => {
      if (played.current || !entries.some(entry => entry.isIntersecting)) return;
      played.current = true;
      observer.disconnect();
      setInking(true);
      deadline = window.setTimeout(() => setInking(false), Math.min(text.length * 24, 1500) + 120);
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(deadline);
      setInking(false);
    };
  }, [active, profile.name, text]);
  return <p ref={ref} className={'wildcard-gothic-label wildcard-panel-caption ' + className}>
    <span className="wildcard-panel-caption__text">{text}</span>
    {active && profile.name !== 'lightweight' && inking && <span className="wildcard-panel-caption__ink" aria-hidden="true">
      {Array.from(text).map((letter, index) => <span key={index} style={{ '--ink-delay': Math.min(index * 24, 1500) + 'ms' }}>{letter}</span>)}
    </span>}
  </p>;
}
