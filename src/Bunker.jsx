import { useEffect, useRef, useState } from 'react';
import './bunker.css';
import { WILDCARD_DISCORD_INVITE, DISCORD_DOWNLOAD_URL } from './components/discord-community.js';
import bunkerVideo from '../assets/LilithPortal-bunker-silent-optimized.webm';
import bunkerFallback from '../assets/LilithPortal.webp';
import pennySpadeLogo from '../assets/wildcard-logo-penny.png';

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => (
    typeof window !== 'undefined'
      ? window.matchMedia(query).matches
      : false
  ));

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const handleChange = () => setMatches(mediaQuery.matches);

    handleChange();
    mediaQuery.addEventListener?.('change', handleChange);

    return () => {
      mediaQuery.removeEventListener?.('change', handleChange);
    };
  }, [query]);

  return matches;
}

export default function Bunker() {
  const videoRef = useRef(null);
  const reducedMotion = useMediaQuery(
    '(prefers-reduced-motion: reduce)',
  );
  const watchWidth = useMediaQuery('(max-width: 240px)');
  const animateWallpaper = !reducedMotion && !watchWidth;

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !animateWallpaper) {
      return undefined;
    }

    const syncPlayback = () => {
      if (document.hidden) {
        video.pause();
        return;
      }

      const playAttempt = video.play();

      if (playAttempt?.catch) {
        playAttempt.catch(() => {});
      }
    };

    syncPlayback();

    document.addEventListener(
      'visibilitychange',
      syncPlayback,
    );

    return () => {
      document.removeEventListener(
        'visibilitychange',
        syncPlayback,
      );
      video.pause();
    };
  }, [animateWallpaper]);

  return (
    <main
      className="bunker-page"
      style={{
        '--bunker-fallback':
          `url("${bunkerFallback}")`,
      }}
    >
      {animateWallpaper && (
        <video
          ref={videoRef}
          className="bunker-wallpaper"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={bunkerFallback}
          aria-hidden="true"
        >
          <source
            src={bunkerVideo}
            type="video/webm"
          />
        </video>
      )}

      <div
        className="bunker-scrim"
        aria-hidden="true"
      />

      <section
        className="bunker-panel"
        aria-labelledby="bunker-title"
      >
        <img
          className="bunker-spade"
          src={pennySpadeLogo}
          alt=""
          aria-hidden="true"
        />

        <p className="bunker-eyebrow">
          PENNY’S LITTLE BLACK BOOK
        </p>

        <h1 id="bunker-title">
          PENNY’S DISCORD BUNKER
        </h1>

        <p>
          The door is open. Come hang out with Penny and the WildCard DEV crew. Talk tech, gaming, AI, art, and whatever delightful madness we’re cooking up next. Free to join.
        </p>

        <nav className="bunker-actions" aria-label="Bunker destinations">
          <a
            className="bunker-enter"
            href={WILDCARD_DISCORD_INVITE}
            target="_blank"
            rel="noopener noreferrer"
          >
            JOIN THE DISCORD BUNKER ↗
          </a>

          <a className="bunker-return" href={DISCORD_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">
            DOWNLOAD DISCORD ↗
          </a>

          <a className="bunker-return" href="/">
            RETURN TO WILDCARD DEV
          </a>
        </nav>
      </section>
    </main>
  );
}
