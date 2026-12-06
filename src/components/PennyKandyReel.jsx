import { useRef, useState } from 'react';
import ViewportVideo from './ViewportVideo.jsx';
import './PennyKandyReel.css';

const REEL = '/static/Penny_Kandy_Featured_Loop.mp4';
const POSTER = '/static/penny-kandy-reel-teaser.webp';

export default function PennyKandyReel({ onOpenMagazine }) {
  const dialogRef = useRef(null);
  const [open, setOpen] = useState(false);
  const show = () => { dialogRef.current?.showModal(); setOpen(true); };
  const close = () => { dialogRef.current?.close(); setOpen(false); };

  return (
    <div className="penny-kandy-reel">
      <button type="button" className="penny-kandy-reel__teaser" onClick={show}
        aria-haspopup="dialog" aria-label="Open Penny and Kandy video">
        <ViewportVideo src={REEL} poster={POSTER} width={320} height={406}
          active={!open} loop respectReducedMotion budgeted aria-hidden="true" />
      </button>
      <dialog ref={dialogRef} className="penny-spotlight__dialog"
        aria-label="Penny and Kandy video viewer" onClose={() => setOpen(false)}
        onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <div className="penny-spotlight__dialog-header">
          <strong>Penny &amp; Kandy · After Hours</strong>
          <button type="button" onClick={close} aria-label="Close Penny and Kandy video">✕</button>
        </div>
        {open && <ViewportVideo src={REEL} poster={POSTER} loop respectReducedMotion
          disablePictureInPicture className="penny-spotlight__dialog-video" aria-label="Penny and Kandy video" />}
        <div className="penny-kandy-reel__promo">
          <p>See the full Penny &amp; Kandy photoshoot in the October After Hours Magazine on Penny's profile.</p>
          <button type="button" onClick={() => { close(); onOpenMagazine?.(); }}>
            Read the October After Hours Magazine
          </button>
        </div>
      </dialog>
    </div>
  );
}
