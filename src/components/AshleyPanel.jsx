import { useEffect, useState } from 'react';
import ViewportVideo from './ViewportVideo.jsx';

const MEMORY_PHOTO = '/static/AshleyPenthouseMemory.webp';
const FLIP_INTERVAL_MS = 30000;

export default function AshleyPanel({ active, links }) {
  const [flipped, setFlipped] = useState(false);
  const [photoReady, setPhotoReady] = useState(false);
  const [photoRequested, setPhotoRequested] = useState(false);
  const showPhoto = flipped && photoReady;

  // Fetch the hidden reverse face just before the automatic flip, or immediately on request.
  useEffect(() => {
    if (!active || photoRequested) return;
    const timer = window.setTimeout(() => setPhotoRequested(true), 20000);
    return () => window.clearTimeout(timer);
  }, [active, photoRequested]);

  // A manual flip starts a fresh 30-second interval.
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      setPhotoRequested(true);
      setFlipped(value => !value);
    }, FLIP_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [active, flipped]);

  return (
    <article className="identity-card identity-card--ashley" aria-labelledby="ashley-panel-title">
      <style>{`
        /* Keep this nested grid independent of the generic mobile identity-card rules. */
        .identity-card--ashley .ashley-video-pair > .ashley-video-shell {
          grid-row: 1;
          min-width: 0;
          margin: 0;
          padding: 0;
          align-self: start;
        }
        .identity-card--ashley .ashley-video-pair > .ashley-memory-flip {
          grid-column: 1;
        }
        .identity-card--ashley .ashley-video-pair > .ashley-video-portal {
          grid-column: 2;
        }
        @media (prefers-reduced-motion: reduce) {
          .identity-card--ashley .mini-spinner--two-person .mini-spinner-track > a {
            grid-column: auto;
            grid-row: auto;
          }
        }
        .ashley-memory-flip {
          position: relative;
          display: block;
          padding: 0;
          cursor: pointer;
          appearance: none;
          perspective: 900px;
        }
        .ashley-memory-flip:focus-visible {
          outline: 2px solid #ffe0eb;
          outline-offset: 3px;
        }
        .ashley-memory-flip__inner {
          position: absolute;
          inset: 0;
          transform-style: preserve-3d;
          transition: transform 600ms cubic-bezier(.2,.7,.25,1);
        }
        .ashley-memory-flip[aria-pressed="true"] .ashley-memory-flip__inner {
          transform: rotateY(180deg);
        }
        .ashley-memory-flip__face {
          position: absolute;
          inset: 0;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          pointer-events: none;
          overflow: hidden;
          border-radius: inherit;
        }
        .ashley-memory-flip__back {
          transform: rotateY(180deg);
          background: #100917;
        }
        .ashley-memory-flip__back img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        @media (prefers-reduced-motion: reduce) {
          .ashley-memory-flip__inner { transition: none; }
        }
      `}</style>
      <div className="ashley-video-pair">
        <button
          type="button"
          className="ashley-video-shell ashley-memory-flip"
          aria-label={showPhoto ? "Show Ashley’s introduction video" : "Show Ashley’s memory photograph"}
          aria-pressed={showPhoto}
          onClick={() => { if (active) { setPhotoRequested(true); setFlipped(value => !value); } }}
        >
          <span className="ashley-memory-flip__inner">
            <span className="ashley-memory-flip__face" aria-hidden={showPhoto}>
              {active && (
                <ViewportVideo budgeted className="ashley-video"
                  src="/static/ashley-landing-intro.mp4"
                  fallbackSrc="/static/ashley-landing-intro.webm"
                  poster="/static/ashley-landing-intro.webp"
                  active={!showPhoto} loop aria-label="Ashley introduction" />
              )}
            </span>
            <span className="ashley-memory-flip__face ashley-memory-flip__back" aria-hidden={!showPhoto}>
              {active && photoRequested && (
                <img
                  src={MEMORY_PHOTO}
                  alt="Ashley sharing a celebratory evening with friends"
                  decoding="async"
                  onLoad={() => setPhotoReady(true)}
                  onError={() => { setPhotoReady(false); setFlipped(false); }}
                />
              )}
            </span>
          </span>
        </button>
        <a
          className="ashley-video-shell ashley-video-portal"
          href="/ashley/after-hours"
          aria-label="Open Ashley's Fans Only. Member access required."
        >
          {active && (
            <ViewportVideo budgeted className="ashley-video"
              src="/static/ashley-landing-fans.mp4"
              fallbackSrc="/static/ashley-landing-fans.webm"
              poster="/static/ashley-landing-fans.webp"
              loop aria-hidden="true" />
          )}
          <span className="ashley-video-portal-label" aria-hidden="true">
            <span className="ashley-video-lock">🔒</span>
            FANS ONLY
          </span>
        </a>
      </div>
      <div className="ashley-copy">
        <p className="eyebrow">In loving memory</p>
        <h2 id="ashley-panel-title">Ashley</h2>
        <p>Forever part of our story.</p>
        <div className="ashley-lower-row">
          <div className="ashley-tribute-tile">
            {active && <ViewportVideo budgeted respectReducedMotion
              src="/static/Ashley-Landing-Tribute.mp4"
              poster="/static/Ashley-Landing-Tribute.webp"
              loop aria-label="Ashley tribute video" />}
          </div>
          <div className="ashley-lower-links">{links}</div>
        </div>
      </div>
    </article>
  );
}
