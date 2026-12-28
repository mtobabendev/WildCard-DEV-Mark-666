import {creatorRedirect} from './creator-profile-routes.js';
import { initializePerformance, startAdaptivePerformance } from './components/performance-profile.js';
import './performance.css';
import './responsive-media.css';
import './little-black-book.css';
import './midnight-royalty.css';
import { shouldSkipIntro, rememberIntro, deferAnalytics } from './components/startup-policy.js';
import PennyContactRouter from './components/PennyContactRouter.jsx';
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import MessengerLauncher from './components/MessengerLauncher.jsx';
import AskPenny from './components/AskPenny.jsx';
import pennySaysHelloWebm from '../assets/PennyWildCardIntro-new-mobile-optimized.webm';
import pennyMobileIntro from '../assets/PennyWildCardIntro-mobile-v3.webm';

const performanceProfile = initializePerformance();

const GOOGLE_ANALYTICS_SRC =
  'https://www.googletagmanager.com/gtag/js?id=G-SQ55HQVQXX';
let googleAnalyticsRequested = false;

function loadGoogleAnalytics() {
  if (
    googleAnalyticsRequested
    || document.querySelector(`script[src="${GOOGLE_ANALYTICS_SRC}"]`)
  ) {
    googleAnalyticsRequested = true;
    return;
  }

  googleAnalyticsRequested = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = GOOGLE_ANALYTICS_SRC;
  document.head.append(script);
}

function SiteEntry() {
  const [introFinished, setIntroFinished] = useState(
    () => shouldSkipIntro(performanceProfile, window),
  );
  const [AppComponent, setAppComponent] = useState(null);
  const [appFailed, setAppFailed] = useState(false);
  const [LittleBlackBookComponent, setLittleBlackBookComponent] = useState(null);
  const [bookLoading, setBookLoading] = useState(false);
  const [bookFailed, setBookFailed] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    import('./App.jsx')
      .then(({ default: LoadedApp }) => {
        if (!cancelled) {
          setAppComponent(() => LoadedApp);
        }
      })
      .catch(() => { if (!cancelled) setAppFailed(true); });

    const video = videoRef.current;

    if (!video) {
      if (!cancelled) {
        setIntroFinished(true);
      }
    } else if (
      window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
    ) {
      if (!cancelled) {
        setIntroFinished(true);
      }
    } else {
      video.muted = true;

      try {
        const playAttempt = video.play();

        if (playAttempt?.catch) {
          playAttempt.catch(() => {
            if (!cancelled) {
              setIntroFinished(true);
            }
          });
        }
      } catch {
        if (!cancelled) {
          setIntroFinished(true);
        }
      }
    }

    let stallTimer;
    const clearStall = () => window.clearTimeout(stallTimer);
    const armStall = () => { clearStall(); stallTimer = window.setTimeout(() => setIntroFinished(true), 8000); };
    if (video) {
      armStall();
      video.addEventListener('playing', clearStall);
      video.addEventListener('waiting', armStall);
    }
    return () => {
      cancelled = true;
      clearStall();
      video?.removeEventListener('playing', clearStall);
      video?.removeEventListener('waiting', armStall);
    };
  }, []);

  useEffect(() => {
    if (!introFinished || !AppComponent) return undefined;
    return deferAnalytics(window, loadGoogleAnalytics);
  }, [introFinished, AppComponent]);

  useEffect(() => {
    if (!introFinished || !AppComponent) return undefined;
    return startAdaptivePerformance();
  }, [introFinished, AppComponent]);

  const openBook = () => {
    if (bookLoading) return;
    setBookLoading(true);
    setBookFailed(false);
    import('./LittleBlackBook.jsx')
      .then(({ default: LoadedLittleBlackBook }) => setLittleBlackBookComponent(() => LoadedLittleBlackBook))
      .catch(() => setBookFailed(true))
      .finally(() => setBookLoading(false));
  };

  const finishIntro = () => {
    videoRef.current?.pause();
    rememberIntro(window);
    setIntroFinished(true);
  };

  return (
    <>
      <div style={{ display: 'contents' }}>
        {introFinished ? (
          AppComponent ? <AppComponent /> : appFailed ? (
            <main className="startup-recovery" role="alert">WildCard DEV could not finish loading. <button onClick={() => window.location.reload()}>Retry</button></main>
          ) : <div className="startup-recovery" role="status">Loading WildCard DEV...</div>
        ) : (
          <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100dvh',
            minHeight: '100vh',
            overflow: 'hidden',
            background: '#000',
          }}
        >
          <video
            ref={videoRef}
            muted
            playsInline
            preload="metadata"
            role="button"
            tabIndex={0}
            aria-label="Penny introduction video. Tap, click, Enter, or Space to skip."
            title="Tap or click to skip Penny's intro"
            onClick={finishIntro}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                finishIntro();
              }
            }}
            onEnded={finishIntro}
            onError={() => setIntroFinished(true)}
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
              maxWidth: '100vw',
              maxHeight: '100dvh',
              objectFit: 'contain',
              objectPosition: 'center',
              background: '#000',
              cursor: 'pointer',
            }}
          >
            {!window.matchMedia('(prefers-reduced-motion: reduce)').matches && (
              <>
                {window.matchMedia('(max-width: 600px)').matches && <source src={pennyMobileIntro} type="video/webm" />}
                <source src={pennySaysHelloWebm} type="video/webm" />
              </>
            )}
            </video>
            <button className="startup-skip" type="button" onClick={finishIntro}>Skip intro</button>
          </div>
        )}
      </div>
      {introFinished && <MessengerLauncher />}
      {introFinished && <AskPenny />}
      {introFinished && (LittleBlackBookComponent ? (
        <LittleBlackBookComponent initiallyOpen />
      ) : (
        <div className="lbb-root">
          <button className="lbb-edge-tab" type="button" aria-expanded={false} aria-busy={bookLoading}
            aria-label={bookFailed ? 'Retry opening Penny’s Little Black Book' : 'Open Penny’s Little Black Book'} onClick={openBook}>
            <span className="lbb-edge-glyph" aria-hidden="true">♠</span>
            <span className="lbb-edge-label">{bookLoading ? 'WAIT' : bookFailed ? 'RETRY' : 'BOOK'}</span>
          </button>
        </div>
      ))}
    </>
  );
}

const root = createRoot(document.getElementById('root'));
const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';

const legacyCreatorRoute = creatorRedirect(normalizedPath,window.location.search,window.location.hash);
if (legacyCreatorRoute) {
  window.location.replace(legacyCreatorRoute);
} else if (normalizedPath === '/creators') {
  import('./CreatorDirectory.jsx')
    .then(({default: CreatorDirectory})=>root.render(<StrictMode><CreatorDirectory/><MessengerLauncher/><AskPenny/><PennyContactRouter videoSource="/static/PennyContactAssistVideo.webm"/></StrictMode>))
    .catch(()=>window.location.replace('/'));
} else if (normalizedPath === '/jenn/after-hours') {
  import('./components/AfterHoursPublicProfile.jsx')
    .then(({ default: AfterHoursPublicProfile }) => {
      root.render(<StrictMode><AfterHoursPublicProfile area="jenn"/><MessengerLauncher/><PennyContactRouter videoSource="/static/PennyContactAssistVideo.webm"/></StrictMode>);
    })
    .catch(() => window.location.replace('/'));
} else if (normalizedPath === '/penny/after-hours') {
  Promise.all([import('./PennyAfterHours.jsx'), import('./components/AfterHoursGate.jsx')])
    .then(([{ default: PennyAfterHours }, { default: AfterHoursGate }]) => {
      root.render(
        <StrictMode>
          <AfterHoursGate area="penny"><PennyAfterHours /></AfterHoursGate>
          <MessengerLauncher />
        <PennyContactRouter videoSource="/static/PennyContactAssistVideo.webm" /></StrictMode>,
      );
    })
    .catch(() => {
      window.location.replace('/');
    });
} else if (['/kandy/after-hours', '/ashley/after-hours', '/lucy/after-hours', '/erica/after-hours', '/beth/after-hours', '/jenna/after-hours', '/annie/after-hours', '/ling/after-hours'].includes(normalizedPath)) {
  const area = normalizedPath.split('/')[1];
  Promise.all([import('./AfterHoursPrivateArea.jsx'), import('./components/AfterHoursGate.jsx')])
    .then(async ([{ default: AfterHoursPrivateArea }, { default: AfterHoursGate }]) => {
      if (area === 'erica' || area === 'lucy') {
        try {
          const { playCreatorEntrance } = await import('./components/creator-entrance.js');
          await playCreatorEntrance(area === 'erica' ? 'Erica' : 'Lucy', '/static/' + area + '-entrance.mp4');
        } catch { /* Never prevent access to the existing profile. */ }
      }
      root.render(
        <StrictMode>
          <AfterHoursGate area={area}><AfterHoursPrivateArea area={area} /></AfterHoursGate>
          <MessengerLauncher />
          <PennyContactRouter videoSource="/static/PennyContactAssistVideo.webm" />
        </StrictMode>,
      );
    })
    .catch(() => { window.location.replace('/'); });
} else if (normalizedPath === '/bunker') {
  import('./Bunker.jsx')
    .then(({ default: Bunker }) => {
      root.render(
        <StrictMode>
          <Bunker />
          <AskPenny />
          <MessengerLauncher />
        <PennyContactRouter videoSource="/static/PennyContactAssistVideo.webm" /></StrictMode>,
      );

      deferAnalytics(window, loadGoogleAnalytics);
    })
    .catch(() => {
      window.location.replace('/');
    });
} else {
  root.render(
    <StrictMode>
      <SiteEntry />
    <PennyContactRouter videoSource="/static/PennyContactAssistVideo.webm" /></StrictMode>,
  );
}
