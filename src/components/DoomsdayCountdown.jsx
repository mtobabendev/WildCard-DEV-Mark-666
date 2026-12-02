import { useCallback, useEffect, useRef, useState } from 'react';
import ViewportVideo from './ViewportVideo.jsx';
import './doomsday-countdown.css';

// Midnight Central Standard Time on the US theatrical release date.
const TARGET = Date.parse('2026-12-18T00:00:00-06:00');
const remaining = () => Math.max(0, Math.ceil((TARGET - Date.now()) / 1000));
const pad = value => String(value).padStart(2, '0');
const parts = seconds => [
  Math.floor(seconds / 86400),
  pad(Math.floor(seconds / 3600) % 24),
  pad(Math.floor(seconds / 60) % 60),
  pad(seconds % 60),
];

export default function DoomsdayCountdown({ isWatch }) {
  const [seconds, setSeconds] = useState(remaining);
  const [opened, setOpened] = useState(false);
  const [failed, setFailed] = useState(false);
  const dialog = useRef(null);
  const fail = useCallback(() => setFailed(true), []);
  useEffect(() => {
    let timer;
    const sync = () => {
      window.clearInterval(timer);
      const update = () => {
        const next = remaining();
        setSeconds(next);
        if (!next) window.clearInterval(timer);
      };
      update();
      if (!document.hidden && remaining()) timer = window.setInterval(update, 1000);
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  const [days, hours, minutes, secs] = parts(seconds);
  const open = () => {
    setFailed(false);
    setOpened(true);
    dialog.current.showModal();
  };
  return <>
    <button type="button" className="doomsday-trigger" onClick={open} aria-haspopup="dialog" aria-controls="doomsday-panel">
      <span className="doomsday-label">Doomsday</span>
      <span role="timer" aria-live="off">{seconds ? `${days}d ${hours}:${minutes}:${secs}` : 'Has arrived'}</span>
    </button>
    <dialog ref={dialog} id="doomsday-panel" className="doomsday-panel" aria-labelledby="doomsday-title" onClose={() => setOpened(false)}>
      <div className="doomsday-panel-heading">
        <h2 id="doomsday-title">{seconds ? 'Countdown to Doomsday' : 'Doomsday has arrived'}</h2>
        <button type="button" className="doomsday-close" onClick={() => dialog.current.close()} aria-label="Close Doomsday countdown">×</button>
      </div>
      {opened && (isWatch || failed
        ? <img className="doomsday-art" src="/static/penny-doomsday.webp" alt="Penny Von Doom" width="320" height="406" />
        : <ViewportVideo className="doomsday-art" src="/static/penny-doomsday.mp4" poster="/static/penny-doomsday.webp" width="320" height="406" loop respectReducedMotion budgeted budgetExempt onPlaybackFailure={fail} aria-label="Penny Von Doom" />)}
      {!!seconds && <div className="doomsday-digits" role="timer" aria-live="off">
        {[[days, 'Days'], [hours, 'Hours'], [minutes, 'Min'], [secs, 'Sec']].map(([value, label]) =>
          <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
      </div>}
      <p className="doomsday-motto">Doom is inevitable.</p>
      <p className="doomsday-date">Avengers: Doomsday · December 18, 2026<br />Countdown to midnight Central Time</p>
    </dialog>
  </>;
}
