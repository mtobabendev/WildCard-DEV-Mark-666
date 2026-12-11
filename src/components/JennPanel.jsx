import ViewportVideo from './ViewportVideo.jsx';

const TOON = '/static/JennToon.webm';
const TOON_POSTER = '/static/JennToon.webp';
const WEDNESDAY = '/static/JennWednesday.mp4';
const WEDNESDAY_POSTER = '/static/JennWednesday.webp';

// The intro's final scene fills the full 2:3 source. Allow a small
// lead-in so the transition never clips that scene.
function fitJennIntro({ currentTarget: video }) {
  video.toggleAttribute('data-full-frame', video.currentTime >= 29.75);
}

export default function JennPanel({ videoActive, links }) {
  return (
    <article className="identity-card identity-card--jenn" aria-labelledby="jenn-panel-title">
      <style>{`
        article.identity-card.identity-card--jenn {
          --jenn-frame-orange: #ff7900;
          position: relative;
          border-color: var(--jenn-frame-orange);
          box-shadow: 0 0 14px rgba(255,121,0,.36);
        }
        .identity-card--jenn > .jenn-awareness-link {
          position: absolute;
          top: 0;
          right: 0;
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          margin: 0;
          opacity: .72;
          z-index: 3;
          border-radius: .4rem;
        }
        .jenn-awareness-link > svg {
          display: block;
          width: 1.25rem;
          height: 1.5rem;
          pointer-events: none;
        }
        .identity-card--jenn > .jenn-awareness-link:focus-visible {
          outline: 2px solid currentColor;
          outline-offset: -3px;
        }
        .identity-card--jenn .jenn-video-shell,
        .identity-card--jenn .jenn-toon-frame {
          border-color: var(--jenn-frame-orange);
          box-shadow: 0 0 10px rgba(255,121,0,.4);
        }
        .identity-card--jenn .jenn-panel-copy {
          min-width: 0;
          display: grid;
          align-content: start;
          justify-items: center;
          gap: .35rem;
        }
        .identity-card--jenn .jenn-panel-copy > * { grid-column: 1; min-width: 0; }
        .identity-card--jenn .jenn-toon {
          width: 100%;
          max-width: 11rem;
          margin: .1rem auto 0;
          display: grid;
          gap: .2rem;
          justify-items: center;
        }
        .identity-card--jenn .jenn-toon-frame {
          display: block;
          position: relative;
          box-sizing: border-box;
          width: 100%;
          height: auto;
          padding: 0;
          overflow: hidden;
          border: 1px solid var(--jenn-frame-orange);
          border-radius: .8rem;
          background: #0b0715;
          color: #fff;
        }
        .identity-card--jenn .jenn-toon-frame img,
        .identity-card--jenn .jenn-toon-frame video {
          display: block;
          width: 100%;
          height: auto;
          object-fit: contain;
          border-radius: 0;
          margin: 0;
        }
        .identity-card--jenn .jenn-toon-frame video {
          aspect-ratio: auto 25 / 34;
        }
        .identity-card--jenn .jenn-toon-credit {
          margin: 0;
          font-size: .75rem;
          line-height: 1.3;
          font-weight: 700;
          color: #ffb5e8;
        }
        .identity-card--jenn > .jenn-intro-column { display: contents; }
        .identity-card--jenn .jenn-tiger-frame { display: none; }
        @media (min-width: 241px) and (max-width: 600px) {
          .identity-card--jenn > .jenn-intro-column {
            display: grid;
            grid-column: 1;
            grid-row: 1;
            align-self: center;
            gap: .35rem;
            min-width: 0;
          }
          .identity-card--jenn .jenn-tiger-frame {
            display: block;
            width: 100%;
            margin: 0 auto;
            aspect-ratio: 16 / 17;
            overflow: hidden;
            border: 1px solid var(--jenn-frame-orange);
            border-radius: .8rem;
          }
          .identity-card--jenn .jenn-tiger-frame > :is(video, img) {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
          .identity-card--jenn .jenn-intro-column > .jenn-video-shell { grid-row: 2; }
        }
        @media (max-width: 600px) {
          .identity-card--jenn .jenn-video-shell {
            grid-column: 1;
            grid-row: 1;
            align-self: center;
          }
          .identity-card--jenn > .jenn-panel-copy {
            grid-column: 2;
            grid-row: 1;
          }
        }
      `}</style>
      <a className="jenn-awareness-link" href="https://www.nationalmssociety.org/" target="_blank" rel="noopener noreferrer" aria-label="Multiple sclerosis resources — National MS Society">
      <svg className="jenn-awareness-ribbon" viewBox="0 0 100 120" aria-hidden="true" focusable="false">
        <path d="M28 38 C13 1 86 1 72 38 L60 48 C71 16 29 16 40 48 Z" fill="#d65b0b" />
        <path d="M29 23 C15 41 31 59 43 74 L74 113 L88 96 L51 50 C39 36 33 28 36 16 Q31 18 29 23Z" fill="#ef710d" />
        <path d="M64 16 Q83 23 73 46 C65 64 42 90 27 113 L12 96 C30 73 48 53 59 37 Q70 23 64 16Z" fill="#ff891c" />
        <path d="M64 20 Q74 29 62 45 L20 99" stroke="#ffb15c" strokeWidth="1.5" fill="none" opacity=".6" />
      </svg>
      </a>
      <div className="jenn-intro-column">
        <div className="jenn-tiger-frame">
          {videoActive ? (
            <ViewportVideo budgeted src={WEDNESDAY} poster={WEDNESDAY_POSTER} loop respectReducedMotion aria-label="Jenn's Wednesday animation" />
          ) : (
            <img src={WEDNESDAY_POSTER} alt="Jenn's Wednesday artwork" loading="lazy" decoding="async" />
          )}
        </div>
      <div className="jenn-video-shell">
        {videoActive && (
          <ViewportVideo budgeted
            src="/static/JennIntro.webm"
            loop
            onTimeUpdate={fitJennIntro}
            onSeeking={fitJennIntro}
            onLoadedMetadata={fitJennIntro}
            onEmptied={fitJennIntro}
            aria-label="Jenn’s introduction"
          />
        )}
      </div>
      </div>
      <div className="jenn-panel-copy">
        <h2 id="jenn-panel-title">Jenn</h2>
        <a className="jenn-company-email" href="mailto:Jenn@WildCardDEV.com"
          style={{ color: 'inherit', fontSize: '.8rem', overflowWrap: 'anywhere' }}>Jenn@WildCardDEV.com</a>
        <div className="jenn-toon">
          <div className="jenn-toon-frame">
            {videoActive ? (
              <ViewportVideo budgeted
                src={TOON}
                poster={TOON_POSTER}
                loop
                respectReducedMotion
                aria-label="A Jenn Original! AI animation created by Jenn"
              />
            ) : (
              <img src={TOON_POSTER} alt="Jenn’s cyber-goth avatar" loading="lazy" decoding="async" />
            )}
          </div>
          <small className="jenn-toon-credit">✨ A Jenn Original! Check it out! ✨</small>
        </div>
        {links}
      </div>
    </article>
  );
}
