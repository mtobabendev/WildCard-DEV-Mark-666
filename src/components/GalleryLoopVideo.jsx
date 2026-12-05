import { useEffect, useState } from 'react';
import ViewportVideo from './ViewportVideo.jsx';

// An opened gallery video is intentional: play when visible, with no native chrome.
// Tap or use Enter/Space to pause. Reduced-motion visitors start paused.
export default function GalleryLoopVideo({ label, active = true, ...props }) {
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const changed = event => { if (event.matches) setPaused(true); };
    motion.addEventListener?.('change', changed);
    return () => motion.removeEventListener?.('change', changed);
  }, []);
  const toggle = () => setPaused(value => !value);
  return <ViewportVideo {...props} active={active && !paused} loop
    role="button" tabIndex={0} aria-label={(paused ? 'Resume ' : 'Pause ') + label}
    onClick={toggle}
    onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault(); event.stopPropagation(); toggle();
      }
    }} />;
}
