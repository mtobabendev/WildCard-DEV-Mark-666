import ViewportVideo from './ViewportVideo.jsx';
import './PennyKandyReel.css';

const GALLERY = 'https://party.wildcarddev.com/afterhours-members.html?area=penny&view=galleries&collection=Penny%20and%20Kandy';

export default function PennyKandyReel() {
  return (
    <div className="penny-kandy-reel">
      <a className="penny-kandy-reel__teaser" href={GALLERY}
        aria-label="Open Penny and Kandy photoshoot gallery">
        <ViewportVideo src="/static/Penny_Kandy_Featured_Loop.mp4"
          poster="/static/penny-kandy-reel-teaser.webp" width={320} height={406}
          loop respectReducedMotion budgeted aria-hidden="true" />
      </a>
    </div>
  );
}
