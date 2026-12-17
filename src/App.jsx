import PerformanceStillSource from './components/PerformanceStillSource.jsx';
import { PENNY_CONTACT_HREF, pennyWebsiteMailto } from './components/penny-contact-email.js';
import ownerBalanced from '../assets/WitchPennyAndKandy2-balanced.mp4';
import ownerLightweight from '../assets/WitchPennyAndKandy2-lightweight.mp4';
import ownerPoster from '../assets/WitchPennyAndKandy2-balanced.webp';
import kandyBalanced from '../assets/KandyKandle-balanced.mp4';
import kandyLightweight from '../assets/KandyKandle-lightweight.mp4';
import kandyPoster from '../assets/KandyKandle-balanced.webp';
import PerformanceControl from './components/PerformanceControl.jsx';
import DoomsdayCountdown from './components/DoomsdayCountdown.jsx';
import PennyThoughtBubble from './components/PennyThoughtBubble.jsx'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import './styles.css';
import { WILDCARD_DISCORD_INVITE, DISCORD_DOWNLOAD_URL } from './components/discord-community.js';
import './penny-fan-link.css';
import Spinner from './components/Spinner.jsx';
import JennPanel from './components/JennPanel.jsx';
import ViewportVideo from './components/ViewportVideo.jsx';
import { usePerformance } from './components/use-performance.js';
import AshleyPanel from './components/AshleyPanel.jsx';
const MarkThreeCarousel = lazy(() => import('./components/MarkThreeCarousel.jsx'));
const DiceCasino = lazy(() => import('./components/DiceCasino.jsx'));
import DeferredHomeCasino from './components/DeferredHomeCasino.jsx';
const PennyCoinHub = lazy(() => import('./components/PennyCoinHub.jsx'));
const VeilEffectsPlayground = lazy(() => import('./components/VeilEffectsPlayground.jsx'));
import mattAvatar from '../assets/matt-avatar-ui-v2.webp';
import wildCardDevIcon from '../assets/wildcard-logo-main-ui.webp';
import pennySpadeLogo from '../assets/wildcard-logo-penny-ui.webp';
import kandyKandleWebm from '../assets/KandyKandle.webm';
import pennyKandyAvaVideo from '../assets/PennyKandyAva.webm';
import pennyClubFinalVideo from '../assets/PennyClubFinal.webm';
import pennyLapDanceVideo from '../assets/ClubPennyLapDance1.webm';
import pennyKnowledgeVideo from '../assets/PennyKnowledge.webm';
import pennyQueenVideo from '../assets/WitchPennyAndKandy4.webm';
import pennyCardVideo from '../assets/PennyShowsOff.webm';
import pennyCardVideo2 from '../assets/WitchPennyAndKandy6.webm';
import pennyCardVideo3 from '../assets/WitchPennyAndKandy1.webm';
import pennyCardVideo4 from '../assets/WitchPennyAndKandy3.webm';
import { requestContactRoute } from './components/PennyContactRouter.jsx';
import ownerPennyKandyVideo from '../assets/WitchPennyAndKandy2-silent.webm';
import witchHalloweenHookUp from '../assets/WitchPennyKandyHookUp.webm';
import witchHalloween20 from '../assets/WitchPennyKandy20.webm';
import witchHalloweenTarot from '../assets/WitchPennyKandyTarot.webm';
import witchHalloweenIntro from '../assets/WitchPennyIntroKandy.webm';
import witchHalloweenReading from '../assets/WitchPennyKandyTarotReading.webm';

const CHANNELS = [
  { id: 'contact', number: '01', title: 'Contact', copy: 'Every good adventure starts with a conversation. Meet Matt, Penny, and Kandy, our musician, artist, Tarot reader, and aspiring author.', video: witchHalloweenHookUp },
  { id: 'systems', number: '02', title: 'Arcane Engineering', copy: 'Websites with character. Apps with purpose. AI and automation that earn their keep.', video: witchHalloween20 },
  { id: 'portfolio', number: '03', title: 'The Grimoire', copy: 'Our book of wonders: working worlds, strange experiments, original art, and the ideas that refused to stay on paper.', video: witchHalloweenTarot },
  { id: 'penny', number: '04', title: 'Penny', copy: 'The digital avatar of Lilith. Your guide to the WildCard worlds, keeper of the keys, and a little controlled chaos.', penny: true, video: pennyKandyAvaVideo },
  { id: 'automation', number: '05', title: 'Hell’s Little Helpers', copy: 'Let the imps handle the repetitive bullshit. We build tools that give good people more time to create, dream, and do what they love.', video: witchHalloweenIntro },
  { id: 'interface', number: '06', title: 'The Veil', copy: 'Every screen is a doorway. See that little spade on the right? That’s Penny’s Little Black Book. Go ahead. Give it a tap.', video: witchHalloweenReading },
  { id: 'pennycoin', number: '07', title: 'PennyCoin', copy: 'Currency without captivity. Explore the Bank of Penny and WildCard financial technology.', video: '/static/PennyCoinBanker.mp4' },
];

const PENNY_ROUTING_VIDEO = '/static/PennyRouting-1.webm';
const PENNY_ROUTING_POSTER = '/static/PennyRouting-1.webp';

function PennyRoutingVideo({ active = true, className, spinnerProtected = false }) {
  const profile = usePerformance();
  return <ViewportVideo className={className}
    src={PENNY_ROUTING_VIDEO} poster={PENNY_ROUTING_POSTER}
    active={active && (spinnerProtected || profile.name !== 'lightweight')}
    spinnerProtected={spinnerProtected} loop budgeted respectReducedMotion disablePictureInPicture aria-hidden="true" />;
}

// Shared destination artwork; the parent native link owns navigation.
function ProjectButtonArt({ destination, active = true }) {
  if (destination === 'labs' || destination === 'owner-gate') {
    const poster = destination === 'labs' ? '/static/Penny-Labs-Banner.webp' : '/static/Penny-Owner-Gate-Banner.webp';
    const src = destination === 'labs' ? '/static/pennys-labs.webm' : '/static/pennys-owner-gate.webm';
    return <span className="project-button-banner">
      <img src={poster} alt="" width="960" height="203" loading="lazy" decoding="async" />
      <ViewportVideo budgeted respectReducedMotion active={active}
        src={src} poster={poster} loop disablePictureInPicture aria-hidden="true" />
    </span>;
  }
  return <span className="project-button-garage">
    <img src="/static/PennyGarage.webp" alt="" width="640" height="320" loading="lazy" decoding="async" />
    <ViewportVideo budgeted respectReducedMotion active={active}
      src="/static/PennyGarage.mp4" poster="/static/PennyGarage.webp"
      loop disablePictureInPicture aria-hidden="true" />
  </span>;
}

const GRIMOIRE_PROJECTS = [
  {
    name: "Penny's Garage",
    video: '/static/AnimePenny3.webm',
    status: 'Open for business',
    description: 'Step into Penny’s Garage. Browse services, meet independent sellers, and turn featured merchandise to see it from every angle. Some display pieces are just for show.',
    capabilities: ['Shop', 'Services', '360° previews'],
    links: [
      { label: 'Explore Penny’s Garage →', href: 'https://pennysoffice.wildcarddev.com/', destination: 'garage' },
    ],
  },
  {
    name: 'WildCard Party',
    video: PENNY_ROUTING_VIDEO,
    videoHref: '/penny/after-hours',
    status: 'Doors open · Calls coming later',
    description: 'The party is on. Send messages, share files, see who is around, and keep track of what you have read. Calling is not available yet.',
    capabilities: ['Community', 'Messaging', 'Attachments'],
    links: [
      { label: 'Visit WildCard Party →', href: 'https://party.wildcarddev.com/' },
    ],
  },
  {
    name: 'WildCard Labs',
    video: '/static/EricaHelpsOut.webm',
    status: 'Coming soon',
    description: 'Behind the lab doors, strange ideas are taking shape. Peek inside for a first look at what we have planned; the full exhibit is still to come.',
    capabilities: ['Research', 'Experiments'],
    links: [
      { label: 'Peek inside the Labs →', href: 'https://labs.wildcarddev.com/', destination: 'labs' },
    ],
  },
  {
    name: 'Web & App Showroom',
    video: '/static/LucyEnters.webm',
    status: 'Try our examples · Not client work',
    description: 'Take two of our website and app examples for a spin: the Enhanced Build and the Launch Build. See what your own idea could become.',
    capabilities: ['Websites', 'Apps', 'Try the examples'],
    links: [
      { label: 'Explore Enhanced Build →', href: 'https://wildcard-showroom-enhanced-1500.vercel.app/' },
      { label: 'Explore Launch Build →', href: 'https://wildcard-showroom-enhanced-1500.vercel.app/launch/' },
    ],
  },
];

const GRIMOIRE_ARCHIVE = [
  {
    name: '3D Video Carousel',
    video: '/static/EricaTechSupport.webm',
    description: 'Eight moving cards from the original Mark III, brought back to life. Grab the wheel and give it a spin.',
  },
  {
    name: 'Dice Prototypes',
    video: '/static/PennySanchez.webm',
    description: 'Before the Dice Chamber, there were these early experiments. Explore the original rolls preserved from Mark III.',
  },
  {
    name: 'Flashcards',
    video: '/static/LucyLeads.webm',
    description: 'A little piece of WildCard history: an early tool for learning one card at a time.',
  },
];

const PENNY_SERVICES_URL = '/bunker';
// Future destination intentionally unset until the Owner defines it.
const PENNY_PORTRAIT_PORTAL_URL = undefined;
const KANDY_FACEBOOK_URL = 'https://www.facebook.com/share/1EXJvJchHu/';
const KANDY_SUNO_URL = 'https://suno.com/s/8wuDm8yj3GZIab9M';
const KANDY_PREVIOUS_TRACK_URL =
  'https://suno.com/song/34d73d33-56ab-4beb-adab-cde275ca1ad3?sh=HRAX1Ir73RfDIBmF';
const KANDY_LATEST_TRACK_URL = 'https://suno.com/s/JwxHfnS6IWD0exoW';
const WILDCARD_PARTY_URL = 'https://party.wildcarddev.com/';
const WILDCARD_X_URL = 'https://x.com/Dev_WildCard';
const SUNO_ANDROID_URL = 'https://play.google.com/store/apps/details?id=com.suno.android';
const SUNO_IOS_URL = 'https://apps.apple.com/us/app/suno-ai-songs-music-lyrics/id6480136315';

function trackAnalyticsEvent(name, parameters = {}) {
  if (
    typeof window === 'undefined'
    || typeof window.gtag !== 'function'
  ) {
    return;
  }

  window.gtag('event', name, parameters);
}

function shouldBypassContactAssist(event) {
  return (
    event.button !== 0
    || event.metaKey
    || event.ctrlKey
    || event.shiftKey
    || event.altKey
  );
}

function buildProjectInquiryMailto(formData) {
  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const projectType = String(formData.get('projectType') || '').trim();
  const message = String(formData.get('message') || '').trim();

  const subject = 'WildCard DEV Project Inquiry';
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Project type: ${projectType}`,
    '',
    'Message:',
    message,
  ].join('\n');

  return (
    'mailto:matt@wildcarddev.com'
    + `?subject=${encodeURIComponent(subject)}`
    + `&body=${encodeURIComponent(body)}`
  );
}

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

function usePageVisible() {
  const [visible, setVisible] = useState(() => (
    typeof document !== 'undefined'
      ? !document.hidden
      : true
  ));

  useEffect(() => {
    const handleVisibilityChange = () => {
      setVisible(!document.hidden);
    };

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange,
    );

    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      );
    };
  }, []);

  return visible;
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-6.39L6.49 22H3.37l7.25-8.29L2.98 2h6.4l4.42 5.84L18.9 2Zm-1.1 17.84h1.73L8.44 4.05H6.59L17.8 19.84Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5.34 3.5A2.34 2.34 0 1 1 .66 3.5a2.34 2.34 0 0 1 4.68 0ZM1.07 8.07h4.55V22H1.07V8.07Zm7.22 0h4.36v1.9h.06c.61-1.15 2.09-2.36 4.3-2.36 4.6 0 5.45 3.03 5.45 6.97V22h-4.54v-6.57c0-1.57-.03-3.59-2.19-3.59-2.19 0-2.52 1.71-2.52 3.47V22H8.29V8.07Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 .7A11.5 11.5 0 0 0 8.36 23.1c.58.1.79-.25.79-.56v-2.19c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.57-.29-5.27-1.29-5.27-5.72 0-1.26.45-2.3 1.19-3.11-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.19A11 11 0 0 1 12 6.09a11 11 0 0 1 2.89.39c2.2-1.5 3.17-1.19 3.17-1.19.63 1.59.23 2.77.11 3.06.74.81 1.19 1.85 1.19 3.11 0 4.44-2.71 5.42-5.29 5.71.42.36.79 1.07.79 2.16v3.21c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .7Z" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19.54 5.34A16.3 16.3 0 0 0 15.44 4l-.5 1.02a15.1 15.1 0 0 0-5.87 0L8.55 4a16.5 16.5 0 0 0-4.1 1.35C1.86 9.2 1.16 12.96 1.5 16.67a16.8 16.8 0 0 0 5.03 2.54l1.23-1.68a10.4 10.4 0 0 1-1.94-.94l.48-.37a11.7 11.7 0 0 0 11.4 0l.49.37c-.62.37-1.27.68-1.95.94l1.23 1.68a16.7 16.7 0 0 0 5.03-2.54c.4-4.3-.68-8.03-2.96-11.33ZM8.83 14.4c-1.01 0-1.84-.93-1.84-2.07s.81-2.07 1.84-2.07c1.04 0 1.86.94 1.84 2.07 0 1.14-.81 2.07-1.84 2.07Zm6.34 0c-1.01 0-1.84-.93-1.84-2.07s.81-2.07 1.84-2.07c1.04 0 1.86.94 1.84 2.07 0 1.14-.8 2.07-1.84 2.07Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M13.6 22v-8.8h3l.45-3.43H13.6V7.58c0-.99.28-1.67 1.72-1.67h1.84V2.84c-.32-.04-1.41-.14-2.68-.14-2.65 0-4.47 1.62-4.47 4.6v2.47H7v3.43h3.01V22h3.59Z" />
    </svg>
  );
}

function StripagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" />
      <circle cx="12" cy="12" r="4" fill="none" />
      <path d="m17.5 5.5.65 1.35 1.35.65-1.35.65-.65 1.35-.65-1.35-1.35-.65 1.35-.65Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function SunoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15.5 3.3v11.18a3.55 3.55 0 1 1-2-3.2V6.02l7-1.55v7.51a3.55 3.55 0 1 1-2-3.2V2.1l-3 .66v.54Zm-5.55 10.83a1.55 1.55 0 1 0 0 3.1 1.55 1.55 0 0 0 0-3.1Zm7 1.5a1.55 1.55 0 1 0 3.1 0 1.55 1.55 0 0 0-3.1 0Z" />
    </svg>
  );
}

function GooglePlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.7 2.46a1.76 1.76 0 0 0-.7 1.43v16.22c0 .58.27 1.1.7 1.43l9.18-9.54L3.7 2.46Zm10.43 10.84-2.3 2.39 6.18 3.5c.75.42 1.62.16 2.01-.45.13-.21.2-.46.2-.74 0-.53-.27-.98-.74-1.25l-5.35-3.45ZM11.83 8.31l2.3 2.39 5.35-3.45c.47-.27.74-.72.74-1.25 0-.28-.07-.53-.2-.74-.39-.61-1.26-.87-2.01-.45l-6.18 3.5ZM4.8 2l5.66 5.88 2.42-1.37L6.02 2.62A2.06 2.06 0 0 0 4.8 2Zm5.66 14.12L4.8 22c.4 0 .82-.11 1.22-.34l6.86-3.89-2.42-1.65Z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16.69 12.07c.02-2.04 1.67-3.02 1.75-3.07-.95-1.39-2.43-1.58-2.96-1.6-1.26-.13-2.46.74-3.1.74-.64 0-1.63-.72-2.68-.7-1.38.02-2.65.8-3.36 2.04-1.43 2.49-.37 6.17 1.03 8.19.68.99 1.5 2.1 2.57 2.06 1.03-.04 1.42-.67 2.67-.67s1.6.67 2.69.65c1.11-.02 1.82-1.01 2.5-2 0 0 1.15-1.68 1.28-2.34-.03-.01-2.36-.91-2.39-3.3Zm-2.04-5.99c.57-.69.96-1.65.85-2.61-.82.03-1.81.55-2.4 1.24-.53.61-.99 1.58-.87 2.51.91.07 1.85-.46 2.42-1.14Z" />
    </svg>
  );
}

function PennyLoopVideo({ active }) {
  const [videoIndex, setVideoIndex] = useState(0);
  const videos = [
    pennyClubFinalVideo,
    pennyLapDanceVideo,
    pennyKnowledgeVideo,
  ];

  if (!active) return null;
  return (
    <ViewportVideo budgeted
      key={videoIndex}
      className="penny-loop-video"
      data-clip-index={videoIndex}
      src={videos[videoIndex]}
      onEnded={() => setVideoIndex(current => (current + 1) % videos.length)}
      aria-label="Penny"
    />
  );
}

function KandyVideo({ active }) {
  if (!active) return null;
  return (
    <ViewportVideo budgeted
      className="kandy-video"
      src={kandyKandleWebm}
      compatibilitySrc={kandyBalanced} lightweightSrc={kandyLightweight} compatibilityPoster={kandyPoster}
      loop
      aria-label="Kandy"
    />
  );
}

function ContactForm({ onSubmit }) {
  return (
    <form
      className="contact-form"
      onSubmit={onSubmit}
    >
      <label className="contact-field">
        <span>Name</span>
        <input
          type="text"
          name="name"
          autoComplete="name"
          required
        />
      </label>

      <label className="contact-field">
        <span>Email</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
        />
      </label>

      <label className="contact-field">
        <span>Phone <small>(optional)</small></span>
        <input
          type="tel"
          name="phone"
          autoComplete="tel"
        />
      </label>

      <label className="contact-field">
        <span>Project type</span>
        <input
          type="text"
          name="projectType"
        />
      </label>

      <label className="contact-field contact-field--message">
        <span>Message</span>
        <textarea
          name="message"
          rows="2"
          required
        />
      </label>

      <button
        className="contact-submit"
        type="submit"
      >
        Open email draft
      </button>
    </form>
  );
}

const miniSpinnerDrags = new WeakMap();
const miniSpinnerClickBlocks = new WeakMap();
const miniSpinnerMotion = new WeakMap();

function miniSpinnerTrack(root) {
  return root.querySelector('.mini-spinner-track');
}

function stopMiniSpinnerMotion(root) {
  const motion = miniSpinnerMotion.get(root);
  if (!motion) return;
  cancelAnimationFrame(motion.frame);
  clearTimeout(motion.timer);
  miniSpinnerMotion.delete(root);
}

function resumeMiniSpinnerAuto(root, angle) {
  const track = miniSpinnerTrack(root);
  if (!track) return;
  track.style.setProperty('--mini-offset', `${angle}deg`);
  track.style.removeProperty('animation');
  track.style.removeProperty('transition');
  track.style.removeProperty('transform');
}

function coastMiniSpinner(root, startAngle, velocity) {
  const track = miniSpinnerTrack(root);
  if (!track) return;

  const motion = {
    angle: startAngle,
    velocity: Math.max(-0.9, Math.min(0.9, velocity)),
    lastTime: 0,
    frame: 0,
    timer: 0,
  };
  miniSpinnerMotion.set(root, motion);

  const settle = () => {
    motion.timer = setTimeout(() => {
      if (miniSpinnerMotion.get(root) !== motion) return;
      miniSpinnerMotion.delete(root);
      resumeMiniSpinnerAuto(root, motion.angle);
    }, 1200);
  };

  if (Math.abs(motion.velocity) <= 0.002) {
    settle();
    return;
  }

  const tick = (time) => {
    if (miniSpinnerMotion.get(root) !== motion) return;
    motion.frame = 0;

    if (!motion.lastTime) motion.lastTime = time;
    const elapsed = Math.min(time - motion.lastTime, 40);
    motion.lastTime = time;

    motion.angle += motion.velocity * elapsed;
    track.style.transform = `rotateY(${motion.angle}deg)`;
    motion.velocity *= Math.pow(0.94, elapsed / 16.67);

    if (Math.abs(motion.velocity) <= 0.002) {
      settle();
    } else {
      motion.frame = requestAnimationFrame(tick);
    }
  };
  motion.frame = requestAnimationFrame(tick);
}

function startMiniSpinnerDrag(event) {
  if (event.button !== 0 || !event.isPrimary
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const root = event.currentTarget;
  const track = miniSpinnerTrack(root);
  if (!track || miniSpinnerDrags.has(root)) return;

  stopMiniSpinnerMotion(root);
  // CSS rotateY(angle) has -sin(angle) in DOMMatrix.m13.
  const matrix = new DOMMatrixReadOnly(getComputedStyle(track).transform);
  const angle = Math.atan2(-matrix.m13, matrix.m11) * 180 / Math.PI;
  miniSpinnerDrags.set(root, {
    pointerId: event.pointerId,
    startX: event.clientX,
    lastX: event.clientX,
    lastTime: performance.now(),
    angle,
    velocity: 0,
    moved: false,
  });

  root.classList.remove('is-keyboard-focused');
  track.style.animation = 'none';
  track.style.transition = 'none';
  track.style.transform = `rotateY(${angle}deg)`;
}

function moveMiniSpinnerDrag(event) {
  const root = event.currentTarget;
  const drag = miniSpinnerDrags.get(root);
  if (!drag || drag.pointerId !== event.pointerId) return;

  const now = performance.now();
  const deltaX = event.clientX - drag.lastX;
  const elapsed = Math.max(now - drag.lastTime, 8);

  if (!drag.moved && Math.abs(event.clientX - drag.startX) > 8) {
    drag.moved = true;
    root.classList.add('is-dragging');
    root.setPointerCapture(event.pointerId);
  }

  // Match the main spinner: angle per pixel and smoothed angular velocity.
  drag.angle += deltaX * 0.38;
  miniSpinnerTrack(root).style.transform = `rotateY(${drag.angle}deg)`;
  drag.velocity = drag.velocity * 0.55
    + ((deltaX * 0.38) / elapsed) * 0.45;
  drag.lastX = event.clientX;
  drag.lastTime = now;
}

function endMiniSpinnerDrag(event) {
  const root = event.currentTarget;
  const drag = miniSpinnerDrags.get(root);
  if (!drag || drag.pointerId !== event.pointerId) return;

  miniSpinnerDrags.delete(root);
  root.classList.remove('is-dragging');
  if (drag.moved) miniSpinnerClickBlocks.set(root, performance.now() + 250);

  if (root.hasPointerCapture(event.pointerId)) {
    root.releasePointerCapture(event.pointerId);
  }

  if (drag.moved && event.type !== 'pointercancel') {
    coastMiniSpinner(root, drag.angle, drag.velocity);
  } else {
    // Taps and canceled vertical scrolls should resume normally.
    resumeMiniSpinnerAuto(root, drag.angle);
  }
}

function suppressMiniSpinnerDragClick(event) {
  if (performance.now() < (miniSpinnerClickBlocks.get(event.currentTarget) || 0)) {
    event.preventDefault();
    event.stopPropagation();
  }
}

function focusMiniSpinnerLink(event) {
  if (miniSpinnerDrags.has(event.currentTarget)
    || !event.target.matches(':focus-visible')
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const track = miniSpinnerTrack(event.currentTarget);
  const links = track ? Array.from(track.querySelectorAll('a')) : [];
  const index = links.indexOf(event.target.closest('a'));
  if (index < 0) return;

  // Keyboard-focused destinations face forward.
  event.currentTarget.classList.add('is-keyboard-focused');
  track.style.animation = 'none';
  track.style.transform = `rotateY(${-index * 360 / links.length}deg)`;
}

function releaseMiniSpinnerLink(event) {
  if (miniSpinnerDrags.has(event.currentTarget)
    || event.currentTarget.contains(event.relatedTarget)) return;
  event.currentTarget.classList.remove('is-keyboard-focused');
  if (miniSpinnerMotion.has(event.currentTarget)) return;
  const track = miniSpinnerTrack(event.currentTarget);
  track?.style.removeProperty('animation');
  track?.style.removeProperty('transform');
}

function TwoLinkSpinner({ person, facebook, destination, label, symbol, stripagram, memorial, stripagramArt, fansArt, linkedOut, linkedOutArt, facebookArt, destinationArt, memorialArt, stripagramAnimation = '.gif', facebookLabel = 'FB' }) {
  return (
    <div className={'identity-link-deck mini-spinner mini-spinner--two-person' + (facebook && stripagram ? (memorial ? ' mini-spinner--four-person' : ' mini-spinner--three-person') : linkedOut ? ' mini-spinner--three-person' : '')} role="group"
      aria-label={person + ' links'}
      onPointerDown={startMiniSpinnerDrag}
      onPointerMove={moveMiniSpinnerDrag}
      onPointerUp={endMiniSpinnerDrag}
      onPointerCancel={endMiniSpinnerDrag}
      onClickCapture={suppressMiniSpinnerDragClick}
      onDragStart={event => event.preventDefault()}
      onFocusCapture={focusMiniSpinnerLink}
      onBlurCapture={releaseMiniSpinnerLink}>
      <div className="mini-spinner-track">
        {facebook && <a className="identity-link-card" href={facebook} target="_blank" rel="noopener noreferrer" aria-label={person + ' on Facebook'}>
          {facebookArt ? <picture className="director-stripagram-art" aria-hidden="true">
            <PerformanceStillSource spinnerProtected srcSet={facebookArt + '.webp'} />
            <img src={facebookArt + '.gif'} alt="" width="128" height="128" loading="eager" decoding="async" />
          </picture> : <span className="identity-link-card-icon"><FacebookIcon /></span>}
          <span className="identity-link-card-label">{facebookLabel}</span>
        </a>}
        <a className="identity-link-card" href={destination} aria-label={person + ' ' + label}>
          {destinationArt ? <picture className="director-stripagram-art" aria-hidden="true">
            <PerformanceStillSource spinnerProtected srcSet={destinationArt + '.webp'} />
            <img src={destinationArt + '.gif'} alt="" width="128" height="128" loading="eager" decoding="async" />
          </picture> : fansArt ? <picture className="director-stripagram-art" aria-hidden="true">
            <PerformanceStillSource spinnerProtected srcSet={fansArt + '.webp'} />
            <img src={fansArt + '.gif'} alt="" width="128" height="128" loading="eager" decoding="async" />
          </picture> : <span className="identity-link-card-icon" aria-hidden="true">{symbol}</span>}
          <span className="identity-link-card-label">{fansArt ? 'Only Fans' : label}</span>
        </a>
        {stripagram && <a className="identity-link-card ashley-link-card--stripagram" href={stripagram} target="_blank" rel="noopener noreferrer" aria-label={person + ' on Stripagram'} title={person + ' on Stripagram'}>
          {stripagramArt ? <picture className="director-stripagram-art" aria-hidden="true">
            <PerformanceStillSource spinnerProtected srcSet={stripagramArt + '.webp'} />
            <img src={stripagramArt + stripagramAnimation} alt="" width="128" height="128" loading="eager" decoding="async" />
          </picture> : <span className="identity-link-card-icon" aria-hidden="true"><StripagramIcon /></span>}
          <span className="identity-link-card-label">{stripagramArt ? 'Strip-a-Gram' : 'STRIPA'}</span>
        </a>}
        {linkedOut && <a className="identity-link-card" href={linkedOut} aria-label={person + ' on LinkedOut'}>
          {linkedOutArt ? <picture className="director-stripagram-art" aria-hidden="true">
            <PerformanceStillSource spinnerProtected srcSet={linkedOutArt + '.webp'} />
            <img src={linkedOutArt + '.gif'} alt="" width="128" height="128" loading="eager" decoding="async" />
          </picture> : <span className="identity-link-card-icon" aria-hidden="true">&#8599;</span>}
          <span className="identity-link-card-label">LinkedOut</span>
        </a>}
        {memorial && <a className="identity-link-card ashley-link-card--memorial" href={memorial} target="_blank" rel="noopener noreferrer" aria-label="In Loving Memory — Remembering Ashley Stilwell" title="In Loving Memory — Remembering Ashley Stilwell">
          {memorialArt ? <picture className="director-stripagram-art" aria-hidden="true">
            <PerformanceStillSource spinnerProtected srcSet={memorialArt + '.webp'} />
            <img src={memorialArt + '.gif'} alt="" width="128" height="128" loading="eager" decoding="async" />
          </picture> : <span className="identity-link-card-icon" aria-hidden="true">🕯️</span>}
          <span className="identity-link-card-label">IN LOVING MEMORY</span>
        </a>}
      </div>
      <div className="identity-link-hub two-person-link-hub" aria-hidden="true"><img src={wildCardDevIcon} alt="" /></div>
    </div>
  );
}

const OWNER_MUSES_CAPTION = 'Meet Penny and Kandy — WildCard DEV’s mystical advisors, creative muses, and mischief makers.';

function OwnerMusesCaption({ active }) {
  const ref = useRef(null);
  const played = useRef(false);
  const [visibleCount, setVisibleCount] = useState(OWNER_MUSES_CAPTION.length);
  const profile = usePerformance();
  useEffect(() => {
    if (!active || played.current || profile.name === 'lightweight' ||
        typeof IntersectionObserver === 'undefined' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const node = ref.current;
    if (!node) return;
    let interval, deadline;
    const finish = () => {
      window.clearInterval(interval);
      window.clearTimeout(deadline);
      setVisibleCount(OWNER_MUSES_CAPTION.length);
    };
    const observer = new IntersectionObserver(entries => {
      if (played.current || !entries.some(entry => entry.isIntersecting)) return;
      played.current = true;
      observer.disconnect();
      const started = Date.now();
      setVisibleCount(0);
      interval = window.setInterval(() => {
        const count = Math.min(OWNER_MUSES_CAPTION.length, Math.floor((Date.now() - started) / 16));
        if (count >= OWNER_MUSES_CAPTION.length) finish();
        else setVisibleCount(count);
      }, 48);
      deadline = window.setTimeout(finish, 1600);
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearInterval(interval);
      window.clearTimeout(deadline);
      if (played.current) setVisibleCount(OWNER_MUSES_CAPTION.length);
    };
  }, [active, profile.name]);
  let offset = 0;
  return <div ref={ref} className="owner-feature-caption wildcard-gothic-label">
    <span className="owner-caption-sr">{OWNER_MUSES_CAPTION}</span>
    <span aria-hidden="true">{OWNER_MUSES_CAPTION.split(/(\s+)/).map((word, index) => {
      if (/^\s+$/.test(word)) { offset += word.length; return word; }
      return <span className="owner-caption-word" key={index}>
        {Array.from(word).map((letter, letterIndex) => <span className={offset++ < visibleCount ? 'owner-caption-letter' : 'owner-caption-letter is-unrevealed'} key={letterIndex}>{letter}</span>)}
      </span>;
    })}</span>
  </div>;
}

function ContactPanels({
  open,
  showKandy,
  pageVisible,
  onContactAssist,
}) {
  const ownerFeatureVideoSupported = useMediaQuery(
    '(min-width: 241px)',
  );


  return (
    <section
      className={`card-stage card-stage--contacts${open ? ' is-active' : ''}`}
      aria-hidden={!open}
      inert={!open}
    >
      <div className="identity-pair">
        <article className="identity-card identity-card--matt">
          <div className="owner-media-stack">
            <img
              src={mattAvatar}
              alt="Matt Tobaben"
            />

            {ownerFeatureVideoSupported && (
              <div
                className="owner-feature-video-shell"
                aria-hidden="true"
              >
                <ViewportVideo budgeted
                  className="owner-feature-video"
                  src={ownerPennyKandyVideo}
                  compatibilitySrc={ownerBalanced} lightweightSrc={ownerLightweight} compatibilityPoster={ownerPoster}
                  active={open && pageVisible}
                  loop
                />
              </div>
            )}
            {ownerFeatureVideoSupported && <OwnerMusesCaption active={open && pageVisible} />}
            {ownerFeatureVideoSupported && (
              <a className="owner-stripagram-tile" href="https://party.wildcarddev.com/stripagram/?profile=penny" aria-label="Penny's Strip-A-Gram">
                <ViewportVideo budgeted respectReducedMotion
                  src="/static/Penny-Owner-Stripagram.mp4"
                  poster="/static/Penny-Owner-Stripagram.webp"
                  active={open && pageVisible}
                  loop aria-hidden="true"
                />
                <span className="wildcard-gothic-label owner-tile-label" aria-hidden="true">Penny’s Strip-A-Gram</span>
              </a>
            )}
          </div>

          <div className="owner-brand-heading">
            <p className="eyebrow">Owner</p>
            <h2>Matt Tobaben</h2>
            <p>WildCard DEV</p>
            <a className="owner-brand-tile" href="/penny/after-hours" aria-label="Penny's After Hours">
              <ViewportVideo budgeted respectReducedMotion
                src="/static/Penny-Owner-Brand.mp4"
                poster="/static/Penny-Owner-Brand.webp"
                active={open && pageVisible}
                loop aria-hidden="true"
              />
              <span className="wildcard-gothic-label owner-tile-label" aria-hidden="true">Penny’s After Hours</span>
            </a>
          </div>

          <a
            href="mailto:matt@wildcarddev.com"
            onClick={(event) => {
              if (shouldBypassContactAssist(event)) return;
              event.preventDefault();
              onContactAssist(
                'mailto:matt@wildcarddev.com',
                "I'll get that ready for you.",
              );
            }}
          >
            matt@wildcarddev.com
          </a>

          <a
            href="tel:+14029150789"
            onClick={(event) => {
              if (shouldBypassContactAssist(event)) return;
              event.preventDefault();
              onContactAssist(
                'tel:+14029150789',
                "I'll put you through.",
              );
            }}
          >
            402-915-0789
          </a>

          <div className="owner-project-pills">
            <a
              className="owner-project-icon"
              href="https://labs.wildcarddev.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="See WildCard Labs live"
            >
              <ProjectButtonArt destination="labs" active={open && pageVisible} />
              <span className="wildcard-gothic-label owner-project-label" aria-hidden="true">Penny’s Labs</span>
            </a>

            <a
              className="owner-project-icon owner-garage-project"
              href="https://pennysoffice.wildcarddev.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Explore the possibilities with Penny's Garage"
            >
              <ProjectButtonArt destination="garage" active={open && pageVisible} />
              <span className="wildcard-gothic-label owner-project-label" aria-hidden="true">Penny’s Garage</span>
            </a>

            <a
              className="owner-project-icon"
              href="https://party.wildcarddev.com/?app=afterhours-admin"
              aria-label="Owner Gate — manage members and access"
            >
              <ProjectButtonArt destination="owner-gate" active={open && pageVisible} />
              <span className="wildcard-gothic-label owner-project-label" aria-hidden="true">Penny’s Owner Gate</span>
            </a>
          </div>

          <div
            className="identity-link-deck owner-link-deck mini-spinner mini-spinner--owner"
            role="group"
            onPointerDown={startMiniSpinnerDrag}
            onPointerMove={moveMiniSpinnerDrag}
            onPointerUp={endMiniSpinnerDrag}
            onPointerCancel={endMiniSpinnerDrag}
            onClickCapture={suppressMiniSpinnerDragClick}
            onDragStart={(event) => event.preventDefault()}
            onFocusCapture={focusMiniSpinnerLink}
            onBlurCapture={releaseMiniSpinnerLink}
            aria-label="Matt Tobaben social links"
          >

            <div className="mini-spinner-track">            <a
              className="identity-link-card owner-link-card--x"
              href={WILDCARD_X_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="WildCard DEV on X"
            >
              <picture className="director-stripagram-art" aria-hidden="true">
                <PerformanceStillSource spinnerProtected srcSet="/static/Matt_16bit_X.webp" />
                <img src="/static/Matt_16bit_X.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
              </picture>
              <span className="identity-link-card-label">X</span>
            </a>

            <a
              className="identity-link-card owner-link-card--linkedin"
              href="https://www.linkedin.com/in/matt-tobaben/"
              target="_blank"
              rel="noreferrer"
              aria-label="Matt Tobaben on LinkedIn"
            >
              <picture className="director-stripagram-art" aria-hidden="true">
                <PerformanceStillSource spinnerProtected srcSet="/static/Matt_16bit_LinkedIn.webp" />
                <img src="/static/Matt_16bit_LinkedIn.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
              </picture>
              <span className="identity-link-card-label">LinkedIn</span>
            </a>

            <a
              className="identity-link-card owner-link-card--github"
              href="https://github.com/mtobabendev"
              target="_blank"
              rel="noreferrer"
              aria-label="Matt Tobaben on GitHub"
            >
              <picture className="director-stripagram-art" aria-hidden="true">
                <PerformanceStillSource spinnerProtected srcSet="/static/Matt_16bit_GitHub.webp" />
                <img src="/static/Matt_16bit_GitHub.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
              </picture>
              <span className="identity-link-card-label">GitHub</span>
            </a>

            <a
              className="identity-link-card owner-link-card--discord"
              href={WILDCARD_DISCORD_INVITE}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Join the WildCard DEV Discord server"
              title="Join the WildCard DEV Discord server"
            >
              <picture className="director-stripagram-art" aria-hidden="true">
                <PerformanceStillSource spinnerProtected srcSet="/static/Matt_16bit_Discord.webp" />
                <img src="/static/Matt_16bit_Discord.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
              </picture>
              <span className="identity-link-card-label">Discord</span>
            </a>

            <a
              className="identity-link-card owner-link-card--facebook"
              href="https://www.facebook.com/profile.php?id=61597359471255"
              target="_blank"
              rel="noreferrer"
              aria-label="WildCard DEV on Facebook"
            >
              <picture className="director-stripagram-art" aria-hidden="true">
                <PerformanceStillSource spinnerProtected srcSet="/static/Matt_16bit_Facebook.webp" />
                <img src="/static/Matt_16bit_Facebook.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
              </picture>
              <span className="identity-link-card-label">Facebook</span>
            </a>
            </div>
            <div
              className="identity-link-hub owner-link-hub"
              aria-hidden="true"
            >
              <img
                src={wildCardDevIcon}
                alt=""
              />
            </div>

          </div>
        </article>

        {showKandy && (
          <article className="identity-card identity-card--kandy">
            <div className="kandy-video-shell">
              <KandyVideo
                active={open && pageVisible}
              />
            </div>

            <div className="kandy-copy">
              <h2>Kandy</h2>

              <a
                href="mailto:Kandy@wildcarddev.com"
                onClick={(event) => {
                  if (shouldBypassContactAssist(event)) return;
                  event.preventDefault();
                  onContactAssist(
                    'mailto:Kandy@wildcarddev.com',
                    "I'll get you over to Kandy.",
                  );
                }}
              >
                Kandy@wildcarddev.com
              </a>

              <div className="kandy-suno-feature">
                <p>Original music and cover art by Kopacetic Kandle.</p>
                <a
                  className="kandy-suno-video-link"
                  href={KANDY_SUNO_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Watch Kandy’s music preview and visit her Suno page"
                  onClick={() => {
                    trackAnalyticsEvent('kandy_suno_playlist_click', {
                      source: 'kandy_card_video',
                      link_url: KANDY_SUNO_URL,
                    });
                  }}
                  style={{
                    display: 'block',
                    boxSizing: 'border-box',
                    width: '100%',
                    maxWidth: '11rem',
                    position: 'relative',
                    margin: '.45rem auto 0',
                    aspectRatio: '13 / 17',
                    overflow: 'hidden',
                    border: '1px solid rgba(255, 91, 214, .5)',
                    borderRadius: '.8rem',
                    background: '#0b0715',
                  }}
                >
                  <ViewportVideo budgeted respectReducedMotion
                    poster="/static/performance-v3/kandy-looking-glass.webp"
                    src="/static/kandy-looking-glass.webm"
                    fallbackSrc="/static/performance-v3/kandy-looking-glass.mp4"
                    active={open && pageVisible}
                    loop
                    aria-hidden="true"
                    style={{
                      display: 'block',
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      pointerEvents: 'none',
                    }}
                  />
                  <span className="kandy-suno-video-label" aria-hidden="true">Listen on Suno &#8599;</span>
                </a>
              </div>

              <div
                className="identity-link-deck kandy-link-deck mini-spinner mini-spinner--kandy"
                role="group"
                onPointerDown={startMiniSpinnerDrag}
            onPointerMove={moveMiniSpinnerDrag}
            onPointerUp={endMiniSpinnerDrag}
            onPointerCancel={endMiniSpinnerDrag}
            onClickCapture={suppressMiniSpinnerDragClick}
            onDragStart={(event) => event.preventDefault()}
            onFocusCapture={focusMiniSpinnerLink}
                onBlurCapture={releaseMiniSpinnerLink}
                aria-label="Kandy links"
              >

                <div className="mini-spinner-track">                <a
                  className="identity-link-card kandy-link-card--facebook"
                  href={KANDY_FACEBOOK_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Kandy on Facebook"
                >
                  <picture className="director-stripagram-art" aria-hidden="true">
                    <PerformanceStillSource spinnerProtected srcSet="/static/Kandy_16bit_Facebook.png" />
                    <img src="/static/Kandy_16bit_Facebook.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                  </picture>
                  <span className="identity-link-card-label" style={{ position: 'relative', gridRow: 2, zIndex: 1, background: 'rgba(10,8,29,.85)', borderRadius: '.2rem', padding: '.12rem', letterSpacing: 0 }}>FaceBook</span>
                </a>

                <a
                  className="identity-link-card kandy-link-card--suno"
                  href={KANDY_SUNO_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Kandy on Suno"
                  onClick={() => {
                    trackAnalyticsEvent(
                      'kandy_suno_playlist_click',
                      {
                        source: 'kandy_card',
                        link_url: KANDY_SUNO_URL,
                      },
                    );
                  }}
                >
                  <picture className="director-stripagram-art" aria-hidden="true">
                    <PerformanceStillSource spinnerProtected srcSet="/static/Kandy_16bit_Suno.png" />
                    <img src="/static/Kandy_16bit_Suno.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                  </picture>
                  <span className="identity-link-card-label" style={{ position: 'relative', gridRow: 2, zIndex: 1, background: 'rgba(10,8,29,.85)', borderRadius: '.2rem', padding: '.12rem', letterSpacing: 0 }}>Suno</span>
                </a>

                <a className="identity-link-card kandy-link-card--music" href="/kandy/after-hours?tab=music" aria-label="Listen to Kandy's music on WildCard DEV">
                  <picture className="director-stripagram-art" aria-hidden="true">
                    <PerformanceStillSource spinnerProtected srcSet="/static/Kandy_16bit_Music.png" />
                    <img src="/static/Kandy_16bit_Music.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                  </picture>
                  <span className="identity-link-card-label" style={{ position: 'relative', gridRow: 2, zIndex: 1, background: 'rgba(10,8,29,.85)', borderRadius: '.2rem', padding: '.12rem', letterSpacing: 0 }}>Music</span>
                </a>

                <a className="identity-link-card kandy-link-card--tarot" href="/kandy/after-hours?tab=tarot" aria-label="Kandy Art and Tarot">
                  <picture className="director-stripagram-art" aria-hidden="true">
                    <PerformanceStillSource spinnerProtected srcSet="/static/Kandy_16bit_Tarot.png" />
                    <img src="/static/Kandy_16bit_Tarot.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                  </picture>
                  <span className="identity-link-card-label" style={{ position: 'relative', gridRow: 2, zIndex: 1, background: 'rgba(10,8,29,.85)', borderRadius: '.2rem', padding: '.12rem', letterSpacing: 0 }}>Tarot</span>
                </a>
                <a className="identity-link-card kandy-link-card--fans" href="/kandy/after-hours" aria-label="Kandy Only Fans: After Hours music, posts and galleries">
                  <picture className="director-stripagram-art" aria-hidden="true">
                    <PerformanceStillSource spinnerProtected srcSet="/static/KandyOnlyFans2.jpg" />
                    <img src="/static/Kandy_16bit_OnlyFans.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                  </picture>
                  <span className="identity-link-card-label" style={{ position: 'relative', gridRow: 2, zIndex: 1, background: 'rgba(10,8,29,.85)', borderRadius: '.2rem', padding: '.12rem', letterSpacing: 0 }}>Only Fans</span>
                </a>
                <a className="identity-link-card kandy-link-card--stripagram" href="https://party.wildcarddev.com/stripagram/?profile=kandy" target="_blank" rel="noopener noreferrer" aria-label="Kandy on Stripagram" title="Kandy on Stripagram">
                  <picture className="director-stripagram-art" aria-hidden="true">
                    <PerformanceStillSource spinnerProtected srcSet="/static/Kandy_16bit_Stripagram.png" />
                    <img src="/static/Kandy_16bit_Stripagram.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                  </picture>
                  <span className="identity-link-card-label" style={{ position: 'relative', gridRow: 2, zIndex: 1, background: 'rgba(10,8,29,.85)', borderRadius: '.2rem', padding: '.12rem', letterSpacing: 0 }}>Strip-a-Gram</span>
                </a>
                </div>
                <div
                  className="identity-link-hub kandy-link-hub"
                  aria-hidden="true"
                >
                  <img
                    src={wildCardDevIcon}
                    alt=""
                  />
                </div>

              </div>
            </div>
          </article>
        )}
        <AshleyPanel active={open && pageVisible} links={<TwoLinkSpinner person="Ashley" facebookLabel="Facebook" memorialArt="/static/Ashley_16bit_In_Loving_Memory" facebookArt="/static/Ashley_16bit_Candlelight" destinationArt="/static/Ashley_16bit_WhatIf" stripagramArt="/static/Ashley_Stripagram" stripagramAnimation=".animated.webp" facebook="https://www.facebook.com/profile.php?id=100083462238607" destination="/ashley/after-hours" label="FANS" symbol="♠" stripagram="https://party.wildcarddev.com/stripagram/?profile=ashley" memorial="https://oilcity.news/general/2023/02/13/obituary-ashley-stilwell/" />} />
      </div>
    </section>
  );
}

function CombinationDial({
  value,
  position,
  onChange,
}) {
  const pointerStartRef = useRef(null);

  const adjust = (amount) => {
    onChange((value + amount + 10) % 10);
  };

  return (
    <div
      className="combination-dial"
      onWheel={(event) => {
        event.preventDefault();
        adjust(event.deltaY > 0 ? 1 : -1);
      }}
      onPointerDown={(event) => {
        if (event.target.closest('button')) {
          return;
        }

        pointerStartRef.current = event.clientY;

        event.currentTarget.setPointerCapture(
          event.pointerId,
        );
      }}
      onPointerUp={(event) => {
        if (pointerStartRef.current === null) {
          return;
        }

        const distance = (
          event.clientY - pointerStartRef.current
        );

        pointerStartRef.current = null;

        if (Math.abs(distance) >= 16) {
          adjust(distance < 0 ? 1 : -1);
        }
      }}
    >
      <button
        type="button"
        aria-label={`Increase digit ${position}`}
        onClick={() => adjust(1)}
      >
        ▲
      </button>

      <output
        aria-label={`Combination digit ${position}`}
      >
        {value}
      </output>

      <button
        type="button"
        aria-label={`Decrease digit ${position}`}
        onClick={() => adjust(-1)}
      >
        ▼
      </button>
    </div>
  );
}

function CombinationGate({
  open,
  onClose,
}) {
  const [digits, setDigits] = useState([0, 0, 0]);

  const [message, setMessage] = useState(
    'Set the house combination.',
  );

  const gateRef = useRef(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const returnFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    setDigits([0, 0, 0]);
    setMessage('Set the house combination.');
    returnFocusRef.current = document.activeElement;

    closeRef.current?.focus();

    const gate = gateRef.current;
    const parent = gate?.parentElement;
    const inertState = new Map();

    const applyInert = () => {
      if (!parent || !gate) return;

      Array.from(parent.children).forEach((node) => {
        if (node === gate) return;

        if (!inertState.has(node)) {
          inertState.set(
            node,
            node.hasAttribute('inert'),
          );
        }

        node.setAttribute('inert', '');
      });
    };

    applyInert();

    const observer = parent
      ? new MutationObserver(applyInert)
      : null;

    observer?.observe(parent, {
      childList: true,
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (
        event.key !== 'Tab'
        || !dialogRef.current
      ) {
        return;
      }

      const focusable = Array.from(
        dialogRef.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => (
        !element.closest('[hidden]')
        && !element.hasAttribute('inert')
      ));

      if (!focusable.length) {
        event.preventDefault();
        closeRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      if (!dialogRef.current.contains(activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }

      if (
        event.shiftKey
        && activeElement === first
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey
        && activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener(
      'keydown',
      handleKeyDown,
    );

    return () => {
      document.removeEventListener(
        'keydown',
        handleKeyDown,
      );
      observer?.disconnect();

      inertState.forEach((wasInert, node) => {
        if (!wasInert) {
          node.removeAttribute('inert');
        }
      });

      const returnFocus = returnFocusRef.current;

      if (returnFocus?.isConnected) {
        window.setTimeout(() => {
          returnFocus.focus();
        }, 0);
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const setDigit = (index, value) => {
    setDigits((current) => (
      current.map((digit, digitIndex) => (
        digitIndex === index ? value : digit
      ))
    ));
  };

  const unlock = (event) => {
    event.preventDefault();

    if (digits.join('') === '216') {
      setMessage('The door is open.');
      window.location.assign(PENNY_SERVICES_URL);
      return;
    }

    setMessage('Wrong room. Try the card again.');
  };

  return (
    <div
      ref={gateRef}
      className="combination-gate"
      role="presentation"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        ref={dialogRef}
        className="combination-lock"
        role="dialog"
        aria-modal="true"
        aria-labelledby="combination-title"
      >
        <button
          ref={closeRef}
          className="combination-close"
          type="button"
          onClick={onClose}
          aria-label="Close combination lock"
        >
          ×
        </button>

        <p className="eyebrow">Penny's Office</p>
        <h2 id="combination-title">
          Combination required
        </h2>

        <p>
          Private room. Turn the three dials and unlock the door.
        </p>

        <form onSubmit={unlock}>
          <div
            className="combination-dials"
            aria-label="Three digit combination"
          >
            {digits.map((digit, index) => (
              <CombinationDial
                key={index}
                value={digit}
                position={index + 1}
                onChange={(value) => {
                  setDigit(index, value);
                }}
              />
            ))}
          </div>

          <button
            className="combination-unlock"
            type="submit"
          >
            Unlock
          </button>
        </form>

        <p
          className="combination-message"
          aria-live="polite"
        >
          {message}
        </p>
      </section>
    </div>
  );
}

function readNavigationState() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/pennycoin') {
    return { siteMode: 'section', activeIndex: 6 };
  }
  if (path === '/grimoire') {
    return { siteMode: 'section', activeIndex: 2 };
  }

  const saved = window.history.state?.wildcardDevNavigation;
  if (
    path === '/'
    && (saved?.siteMode === 'home' || saved?.siteMode === 'section')
    && Number.isInteger(saved.activeIndex)
    && saved.activeIndex >= 0
    && saved.activeIndex < CHANNELS.length
    && (saved.siteMode === 'home' || ![2, 6].includes(saved.activeIndex))
  ) {
    return saved;
  }

  return { siteMode: 'home', activeIndex: 3 };
}

function GrimoireAccordionEntry({
  id,
  title,
  status,
  expanded,
  onToggle,
  children,
}) {
  return (
    <article className="grimoire-accordion-item">
      <button
        id={`${id}-trigger`}
        className="grimoire-accordion-trigger"
        type="button"
        aria-expanded={expanded}
        aria-controls={`${id}-panel`}
        onClick={onToggle}
      >
        <span className="grimoire-accordion-seal" aria-hidden="true">♠</span>
        <span className="grimoire-accordion-heading">
          <span className="grimoire-accordion-title">{title}</span>
          <span className="grimoire-accordion-status">{status}</span>
        </span>
        <span className="grimoire-accordion-chevron" aria-hidden="true">⌄</span>
      </button>
      <div
        id={`${id}-panel`}
        className={`grimoire-accordion-reveal${expanded ? ' is-expanded' : ''}`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        aria-hidden={!expanded}
      >
        <div className="grimoire-accordion-content">
          <div className="grimoire-accordion-body">
            {children}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const open = true;
  const [navigation, setNavigation] = useState(readNavigationState);
  const { siteMode, activeIndex } = navigation;
  const isHome = siteMode === 'home';
  // Freeze offscreen decorative orbits without changing their visible motion or drag controls.
  useEffect(() => {
    if (!window.IntersectionObserver) return undefined;
    const spinners = [...document.querySelectorAll('.landing .mini-spinner')];
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
    }, { rootMargin: '80px' });
    spinners.forEach(spinner => observer.observe(spinner));
    return () => {
      observer.disconnect();
      spinners.forEach(spinner => spinner.classList.remove('is-offscreen'));
    };
  }, [isHome, activeIndex]);
  const [contactPanelClosed, setContactPanelClosed] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [expandedGrimoireEntry, setExpandedGrimoireEntry] = useState(null);

  useEffect(() => {
    const syncHistory = () => {
      setNavigation(readNavigationState());
      setContactPanelClosed(false);
    };

    window.addEventListener('popstate', syncHistory);
    return () => window.removeEventListener('popstate', syncHistory);
  }, []);

  const closeGate = useCallback(() => {
    setGateOpen(false);
  }, []);

  const startContactAssist = requestContactRoute;

  const handleContactFormSubmit = useCallback((event) => {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) {
      return;
    }

    const mailtoHref = buildProjectInquiryMailto(
      new FormData(form),
    );

    startContactAssist(
      mailtoHref,
      "I'll get that ready for you.",
    );
  }, [startContactAssist]);

  const isWatch = useMediaQuery('(max-width: 240px)');
  const reducedMotion = useMediaQuery(
    '(prefers-reduced-motion: reduce)',
  );
  const pageVisible = usePageVisible();

  const activeChannel = CHANNELS[activeIndex];
  const contactPanelDismissed = (
    activeChannel.id === 'contact'
    && contactPanelClosed
  );

  const handleChannelSelect = (index) => {
    const next = { siteMode: 'section', activeIndex: index };
    if (isHome || activeIndex !== index) {
      window.history.pushState(
        { wildcardDevNavigation: next },
        '',
        index === 2 ? '/grimoire' : index === 6 ? '/pennycoin' : '/',
      );
    }
    setContactPanelClosed(false);
    setNavigation(next);
  };

  const returnHome = () => {
    const next = { siteMode: 'home', activeIndex };
    window.history.pushState({ wildcardDevNavigation: next }, '', '/');
    setContactPanelClosed(false);
    setNavigation(next);
  };

  const pennyVideoActive = (
    open
    && isHome
    && pageVisible
    && !isWatch
  );

  return (
    <main className={`landing${open ? ' is-open' : ''}${isHome ? '' : ' is-section'}${!isHome && activeChannel.id === 'portfolio' ? ' is-grimoire' : ''}${!isHome && activeChannel.id === 'pennycoin' ? ' is-pennycoin' : ''}${!isHome && activeChannel.id === 'penny' ? ' is-penny-throne' : ''}${!isHome && activeChannel.id === 'automation' ? ' is-imp-workshop' : ''}${!isHome && activeChannel.id === 'interface' ? ' is-veil' : ''}${!isHome && activeChannel.id === 'systems' ? ' is-arcane-forge' : ''}${!isHome && activeChannel.id === 'contact' ? ' is-contact-reception' : ''}${pageVisible ? '' : ' is-page-hidden'}`}>
      <header className="site-header">
        <div className="doomsday-header-identity">
          <div className="brand">
          <span
            className="brand-dot"
            aria-hidden="true"
          />
          <span>WildCard DEV</span>
          </div>
          <DoomsdayCountdown isWatch={isWatch} />
        </div>

        <PerformanceControl />
        <a
          className="donate"
          href="https://square.link/u/YnAVr8ht"
          target="_blank"
          rel="noreferrer"
        >
          Donate
        </a>
      </header>

      {!isHome && (
        <button
          className="section-home-button"
          type="button"
          onClick={returnHome}
        >
          ← Home
        </button>
      )}

      <div className="home-primary-column">
      <ContactPanels
        open={isHome}
        showKandy={!isWatch}
        pageVisible={pageVisible}
        onContactAssist={startContactAssist}
      />

      <Spinner
        channels={CHANNELS}
        compact={!isHome}
        open={open}
        activeIndex={activeIndex}
        onSelect={handleChannelSelect}
        isWatch={isWatch}
        pageVisible={pageVisible}
        reducedMotion={reducedMotion}
      />

      {isHome && !isWatch && pageVisible && (
        <section className="home-dice-panel" aria-label="Dice beneath the WildCard spinner">
          <DeferredHomeCasino><DiceCasino compact initialMode="slots" /></DeferredHomeCasino>
          <a className="home-dice-panel__link" href="/dice">Open the full Dice Chamber →</a>
        </section>
      )}

      </div>

      <div className="home-secondary-column">
      <section
        id="channel-content"
        className={`context-window${open && !contactPanelDismissed ? ' is-active' : ''}${activeChannel.id === 'contact' ? ' context-window--contact' : ''}${activeChannel.id === 'systems' ? ' context-window--systems' : ''}${activeChannel.id === 'portfolio' ? ' context-window--portfolio' : ''}${activeChannel.id === 'pennycoin' ? ' context-window--pennycoin' : ''}${activeChannel.id === 'penny' ? ' context-window--penny' : ''}${activeChannel.id === 'automation' ? ' context-window--automation' : ''}${activeChannel.id === 'interface' ? ' context-window--interface' : ''}`}
        aria-live="polite"
        aria-hidden={!open || contactPanelDismissed}
        inert={!open || contactPanelDismissed}
        hidden={contactPanelDismissed}
      >
        {isHome && activeChannel.id === 'contact' && !contactPanelDismissed && (
          <button
            className="context-window-close"
            type="button"
            aria-label="Close contact panel"
            onClick={() => setContactPanelClosed(true)}
          >
            ×
          </button>
        )}

        <p className="eyebrow">
          Channel {activeChannel.number}
        </p>
        <h2>{activeChannel.title}</h2>
        <p className="channel-copy">
          {activeChannel.copy}
        </p>

        {activeChannel.id === 'contact' && (
          isHome ? (
          <>
            <div className="penny-contact-actions">
              <p className="eyebrow">Penny // Direct</p>
              <div className="penny-contact-links">
                <a
                  href={PENNY_CONTACT_HREF}
                  onClick={(event) => {
                    if (shouldBypassContactAssist(event)) return;
                    event.preventDefault();
                    startContactAssist(
                      PENNY_CONTACT_HREF,
                      "I'll open a line to Penny.",
                      'penny-email',
                    );
                  }}
                >
                  EMAIL PENNY
                </a>

                <a
                  href="tel:+14029150789"
                  onClick={(event) => {
                    if (shouldBypassContactAssist(event)) return;
                    event.preventDefault();
                    startContactAssist(
                      'tel:+14029150789',
                      "I'll put Penny through.",
                      'penny-phone',
                    );
                  }}
                >
                  CALL PENNY
                  <span>(402) 915-0789</span>
                </a>
              </div>
            </div>

            <ContactForm
              onSubmit={handleContactFormSubmit}
            />
          </>
          ) : (
          <div className="contact-reception">
            <figure className="contact-reception-art">
              <img
                src="/static/contact-reception.webp"
                width="1280"
                height="853"
                alt="Penny Bella Morningstar, blonde with a flame-red streak, welcomes guests by telephone at a black-and-pink gothic WildCard DEV reception desk."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="contact-reception-intro">
              <p className="contact-reception-overline">♠ WildCard DEV // Chamber One</p>
              <h2>Penny's Reception</h2>
              <p className="contact-reception-subtitle">Let's Talk</p>
              <p>
                Every good collaboration starts with a conversation. Reach Matt,
                Penny, or Kandy directly, or tell us about the unusual problem
                you want to solve. We'll help you find the right door.
              </p>
            </div>
            <section className="contact-reception-section" aria-labelledby="contact-reception-team">
              <p className="contact-reception-kicker">I. Direct Lines</p>
              <h3 id="contact-reception-team">Who would you like to reach?</h3>
              <div className="contact-reception-grid">
                <article className="contact-reception-card">
                  <span className="contact-reception-symbol" aria-hidden="true">♠</span>
                  <h4>Matt · WildCard DEV</h4>
                  <p>The man behind WildCard DEV. Talk ideas, business, partnerships, or the next thing we can build together.</p>
                  <div className="contact-reception-actions">
                    <a
                      href="mailto:matt@wildcarddev.com"
                      onClick={(event) => {
                        if (shouldBypassContactAssist(event)) return;
                        event.preventDefault();
                        startContactAssist(
                          'mailto:matt@wildcarddev.com',
                          "I'll get that ready for you.",
                        );
                      }}
                    >
                      Email Matt
                    </a>
                    <a
                      href="tel:+14029150789"
                      onClick={(event) => {
                        if (shouldBypassContactAssist(event)) return;
                        event.preventDefault();
                        startContactAssist(
                          'tel:+14029150789',
                          "I'll put you through.",
                        );
                      }}
                    >
                      Call (402) 915-0789
                    </a>
                  </div>
                </article>
                <article className="contact-reception-card">
                  <span className="contact-reception-symbol" aria-hidden="true">✧</span>
                  <h4>Penny · AI Concierge</h4>
                  <p>Not sure which door to open? Penny will help you find the right person and the next step.</p>
                  <div className="contact-reception-actions">
                    <a
                      href={PENNY_CONTACT_HREF}
                      onClick={(event) => {
                        if (shouldBypassContactAssist(event)) return;
                        event.preventDefault();
                        startContactAssist(
                          PENNY_CONTACT_HREF,
                          "I'll open a line to Penny.",
                          'penny-email',
                        );
                      }}
                    >
                      Email Penny
                    </a>
                    <a
                      href="tel:+14029150789"
                      onClick={(event) => {
                        if (shouldBypassContactAssist(event)) return;
                        event.preventDefault();
                        startContactAssist(
                          'tel:+14029150789',
                          "I'll put Penny through.",
                          'penny-phone',
                        );
                      }}
                    >
                      Call Penny
                    </a>
                  </div>
                </article>
                <article className="contact-reception-card">
                  <span className="contact-reception-symbol" aria-hidden="true">♥</span>
                  <h4>Kandy · Creative Studio</h4>
                  <p>Music, media, tarot, and creative conversations.</p>
                  <div className="contact-reception-actions">
                    <a
                      href="mailto:Kandy@wildcarddev.com"
                      onClick={(event) => {
                        if (shouldBypassContactAssist(event)) return;
                        event.preventDefault();
                        startContactAssist(
                          'mailto:Kandy@wildcarddev.com',
                          "I'll get you over to Kandy.",
                        );
                      }}
                    >
                      Email Kandy
                    </a>
                  </div>
                </article>
              </div>
            </section>
            <section className="contact-reception-section contact-reception-inquiry" aria-labelledby="contact-reception-inquiry">
              <p className="contact-reception-kicker">II. Project Inquiries</p>
              <h3 id="contact-reception-inquiry">Bring us your unusual problem</h3>
              <p className="contact-reception-note">
                Tell us what you have in mind. Penny will prepare an email for you to review and send.
              </p>
              <ContactForm onSubmit={handleContactFormSubmit} />
            </section>
            <p className="contact-reception-footer">
              Good people. Unusual problems. Creative solutions. <span aria-hidden="true">♠</span>
            </p>
          </div>
          )
        )}

        {activeChannel.id === 'systems' && (
          isHome ? (
          <div className="arcane-feature">
            <p className="eyebrow">Live projects</p>
            <div className="arcane-project-links">
              <a
                href="https://pennysoffice.wildcarddev.com/"
                target="_blank"
                rel="noreferrer"
                className="project-art-link" aria-label="Penny’s Garage"
              >
                <ProjectButtonArt destination="garage" />
              </a>
              <a
                href="https://labs.wildcarddev.com/"
                target="_blank"
                rel="noreferrer"
                className="project-art-link" aria-label="WildCard Labs"
              >
                <ProjectButtonArt destination="labs" />
              </a>
            </div>
          </div>
          ) : (
          <div className="arcane-forge">
            <figure className="arcane-forge-art">
              <img
                src="/static/arcane-engineering.webp"
                width="1280"
                height="853"
                alt="Penny Bella Morningstar, blonde with a bright flame-red streak, conjures holographic blueprints and systems diagrams in a pink-lit gothic engineering forge alongside her black cat."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="arcane-forge-intro">
              <p className="arcane-forge-overline">♠ WildCard DEV // Chamber Two</p>
              <h2>Arcane Engineering</h2>
              <p className="arcane-forge-subtitle">The Forge of Creation</p>
              <p>
                Behind every extraordinary experience is a system that actually works.
                We build practical technology for good people with unusual problems,
                combining reliable engineering with a little WildCard imagination.
              </p>
            </div>
            <section className="arcane-forge-section" aria-labelledby="arcane-forge-capabilities">
              <p className="arcane-forge-kicker">I. The Workshop</p>
              <h3 id="arcane-forge-capabilities">What we forge</h3>
              <div className="arcane-forge-grid">
                <article className="arcane-forge-card">
                  <span className="arcane-forge-symbol" aria-hidden="true">⌘</span>
                  <h4>Web Development</h4>
                  <p>Websites, shops, and business tools that look good and work wherever your customers find you.</p>
                </article>
                <article className="arcane-forge-card">
                  <span className="arcane-forge-symbol" aria-hidden="true">▣</span>
                  <h4>Applications</h4>
                  <p>Apps and interactive tools made for the way you actually live and work.</p>
                </article>
                <article className="arcane-forge-card">
                  <span className="arcane-forge-symbol" aria-hidden="true">⛓</span>
                  <h4>Make It All Work Together</h4>
                  <p>Make the tools you already use talk to each other, without adding a mess of new ones.</p>
                </article>
                <article className="arcane-forge-card">
                  <span className="arcane-forge-symbol" aria-hidden="true">⚙</span>
                  <h4>Automation</h4>
                  <p>Hand the busywork to the imps. You keep the reins.</p>
                </article>
                <article className="arcane-forge-card">
                  <span className="arcane-forge-symbol" aria-hidden="true">✧</span>
                  <h4>AI Systems</h4>
                  <p>AI assistants built for a real job, with you in control of what they can do.</p>
                </article>
              </div>
            </section>
            <section className="arcane-forge-section arcane-forge-portals" aria-labelledby="arcane-forge-portals">
              <p className="arcane-forge-kicker">II. The Working Worlds</p>
              <h3 id="arcane-forge-portals">Explore the builds</h3>
              <div className="arcane-forge-links">
                <a href="https://pennysoffice.wildcarddev.com/" target="_blank" rel="noopener noreferrer">
                  <ProjectButtonArt destination="garage" />
                  <strong>Penny’s Garage</strong>
                  <span>Shop, find services, and take the merchandise for a spin.</span>
                  <span className="arcane-forge-link-arrow" aria-hidden="true">↗</span>
                </a>
                <a href="https://labs.wildcarddev.com/" target="_blank" rel="noopener noreferrer">
                  <ProjectButtonArt destination="labs" />
                  <strong>WildCard Labs</strong>
                  <span>A sneak peek at the strange things brewing in our lab.</span>
                  <span className="arcane-forge-link-arrow" aria-hidden="true">↗</span>
                </a>
                <a href="https://wildcard-showroom-enhanced-1500.vercel.app/" target="_blank" rel="noopener noreferrer">
                  <span className="arcane-forge-symbol" aria-hidden="true">✦</span>
                  <strong>Web &amp; App Showroom</strong>
                  <span>Take the Enhanced Build for a test drive.</span>
                  <span className="arcane-forge-link-arrow" aria-hidden="true">↗</span>
                </a>
                <a href="mailto:matt@wildcarddev.com?subject=Arcane%20Engineering%20Inquiry">
                  <span className="arcane-forge-symbol" aria-hidden="true">✉</span>
                  <strong>Bring Us a Problem</strong>
                  <span>Tell us what you wish existed, or what you are tired of doing by hand.</span>
                  <span className="arcane-forge-link-arrow" aria-hidden="true">→</span>
                </a>
              </div>
            </section>
            <p className="arcane-forge-footer">
              Good people. Unusual problems. Creative solutions. <span aria-hidden="true">♠</span>
            </p>
          </div>
          )
        )}

        {activeChannel.id === 'penny' && (
          isHome ? (
          <div className="penny-bunker-feature">
            <p className="eyebrow">Penny // Discord</p>
            <p>Come hang out with Penny and the WildCard DEV crew. Talk tech, gaming, AI, art, and whatever delightful madness we’re cooking up next.</p>
            <a href={WILDCARD_DISCORD_INVITE} target="_blank" rel="noopener noreferrer">
              JOIN THE DISCORD BUNKER →
            </a>
            <p>Free to join · New to Discord? <a href={DISCORD_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">Download Discord</a>.</p>
          </div>
          ) : (
          <div className="penny-throne">
            <figure className="penny-throne-art">
              <img
                src="/static/penny-throne-room.webp"
                alt="Penny Bella Morningstar with blonde hair and a flame-red streak, seated on her gothic spade throne with a black wolf and violet-lit computers."
                width="1536"
                height="730"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="penny-throne-intro">
              <p className="penny-throne-overline">♠ WildCard DEV // Chamber Four</p>
              <h2>Penny Bella Morningstar</h2>
              <p>
                Welcome to my throne room. Ideas get loud here, ordinary rules get questioned, and the WildCard worlds come together.
              </p>
            </div>
            <article className="penny-character-spotlight" aria-labelledby="nurse-penny-spotlight-title">
              <div className="penny-character-spotlight__copy">
                <p className="penny-throne-overline">WILDCARD DEV / CHARACTER SPOTLIGHT</p>
                <h3 id="nurse-penny-spotlight-title">Paging Nurse Morningstar ♠</h3>
                <p>Meet another character from the fictional WildCard DEV universe. Nurse Morningstar brings precision, compassion, and her signature violet flair to the story.</p>
                <figure className="penny-character-spotlight__portrait">
                  <img
                    src="/static/NursePennyPortrait.jpg"
                    alt="Fictional Nurse Penny costume portrait"
                    width="1496"
                    height="1023"
                    decoding="async"
                  />
                </figure>
                <small>Fictional character artwork. Not a medical service or clinical appointment.</small>
              </div>
            </article>
            <nav className="penny-throne-destinations" aria-label="Penny’s destinations">
              <a className="penny-throne-link" href={WILDCARD_DISCORD_INVITE} target="_blank" rel="noopener noreferrer">
                <span className="penny-throne-link-symbol" aria-hidden="true">♠</span>
                <strong>Join the Discord Bunker</strong>
                <span>Meet Penny and the WildCard DEV crew</span>
                <span className="penny-throne-link-arrow" aria-hidden="true">→</span>
              </a>
              <a className="penny-throne-link" href="https://pennysoffice.wildcarddev.com/" target="_blank" rel="noopener noreferrer">
                <ProjectButtonArt destination="garage" />
                <strong>Penny’s Garage</strong>
                <span>Services and merchandise</span>
                <span className="penny-throne-link-arrow" aria-hidden="true">↗</span>
              </a>
              <a className="penny-throne-link" href={WILDCARD_PARTY_URL} target="_blank" rel="noopener noreferrer">
                <span className="penny-throne-link-symbol" aria-hidden="true">♥</span>
                <strong>WildCard Party</strong>
                <span>Community and messaging</span>
                <span className="penny-throne-link-arrow" aria-hidden="true">↗</span>
              </a>
              <a className="penny-throne-link" href={PENNY_CONTACT_HREF}>
                <span className="penny-throne-link-symbol" aria-hidden="true">✉</span>
                <strong>Contact Penny</strong>
                <span>Get in touch directly</span>
                <span className="penny-throne-link-arrow" aria-hidden="true">→</span>
              </a>
            </nav>
            <p className="penny-throne-footer">
              Some queens build empires. I prefer playgrounds. <span aria-hidden="true">♠</span>
            </p>
          </div>
          )
        )}

        {activeChannel.id === 'pennycoin' && (
          <Suspense fallback={<p role="status">Opening the Bank of Penny...</p>}>
            <PennyCoinHub active={open && pageVisible && !isWatch} />
          </Suspense>
        )}

        {activeChannel.id === 'portfolio' && (
          <div className="grimoire-collections">
            {!isHome && (
              <header className="grimoire-hero">
                <div className="grimoire-hero-copy">
                  <p className="grimoire-overline">♠ WildCard DEV // The Living Archive</p>
                  <h2>The Grimoire</h2>
                  <p className="grimoire-hero-lead">
                    Every WildCard has a story. This is our book.
                  </p>
                  <p className="grimoire-hero-description">
                    Explore our living worlds, rediscover the originals, and lose yourself in a little creativity.
                  </p>
                  <nav className="grimoire-hero-actions" aria-label="Grimoire collections">
                    <a href="#grimoire-living-works">Explore the Living Works ↓</a>
                    <a href="#grimoire-resurrection">Enter the Archive ↓</a>
                  </nav>
                </div>
                <div className="grimoire-hero-art">
                  <img
                    src="/static/grimoire-keeper.webp"
                    alt="Penny, keeper of the Grimoire, with her spade-bound book in a candlelit gothic library"
                    width="850"
                    height="1062"
                    loading="lazy"
                    decoding="async"
                  />
                  <span aria-hidden="true" className="grimoire-hero-seal">♠</span>
                </div>
              </header>
            )}
            <section className="grimoire-collection" aria-labelledby="grimoire-living-works">
              <h3 id="grimoire-living-works">I. The Living Works</h3>
              <p className="grimoire-collection-intro">
                Open the doors to our working worlds and try examples of what we can create for you.
              </p>
              <div className="grimoire-accordion-list">
                {GRIMOIRE_PROJECTS.map((project, index) => {
                  const entryKey = `living:${project.name}`;
                  const isExpanded = expandedGrimoireEntry === entryKey;
                  const triggerId = `grimoire-work-trigger-${index}`;
                  const panelId = `grimoire-work-panel-${index}`;

                  return (
                    <article
                      className="grimoire-accordion-item"
                      key={project.name}
                    >
                      <button
                        id={triggerId}
                        className="grimoire-accordion-trigger"
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={() => {
                          setExpandedGrimoireEntry(
                            isExpanded ? null : entryKey,
                          );
                        }}
                      >
                        <span className="grimoire-accordion-seal" aria-hidden="true">♠</span>
                        <span className="grimoire-accordion-heading">
                          <span className="grimoire-accordion-title">{project.name}</span>
                          <span className="grimoire-accordion-status">{project.status}</span>
                        </span>
                        <span className="grimoire-accordion-chevron" aria-hidden="true">⌄</span>
                      </button>

                      <div
                        id={panelId}
                        className={`grimoire-accordion-reveal${isExpanded ? ' is-expanded' : ''}`}
                        role="region"
                        aria-labelledby={triggerId}
                        aria-hidden={!isExpanded}
                      >
                        <div className="grimoire-accordion-content">
                          <div className="grimoire-accordion-body">
                            {isExpanded && project.video && (
                              project.videoHref ? (
                                <a className="grimoire-routing-link" href={project.videoHref}
                                  aria-label="Open Penny's After Hours">
                                  <PennyRoutingVideo className="grimoire-routing-video" />
                                </a>
                              ) : (
                                <ViewportVideo
                                  className="grimoire-accordion-video"
                                  src={project.video}
                                  poster={project.poster}
                                  loop budgeted respectReducedMotion
                                  aria-label={`${project.name} project video`}
                                />
                              )
                            )}
                            <p className="grimoire-card-description">{project.description}</p>
                            <ul className="grimoire-capabilities" aria-label="Demonstrated capabilities">
                              {project.capabilities.map((capability) => (
                                <li key={capability}>{capability}</li>
                              ))}
                            </ul>
                            <div className="grimoire-links">
                              {project.links.map((link) => (
                                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer"
                                  className={link.destination ? 'project-art-link' : undefined} aria-label={link.destination ? link.label : undefined}>
                                  {link.destination ? <ProjectButtonArt destination={link.destination} /> : link.label}
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="grimoire-collection" aria-labelledby="grimoire-resurrection">
              <h3 id="grimoire-resurrection">II. The Resurrection Chamber</h3>
              <p className="grimoire-collection-intro">
                The original Mark III and the experiments that started it all. Preserved as they were, not dressed up as new creations.
              </p>
              <div className="grimoire-accordion-list">
                <GrimoireAccordionEntry
                  id="grimoire-mark3"
                  title="WildCard Mark III"
                  status="Original edition · Preserved as built"
                  expanded={expandedGrimoireEntry === 'archive:mark3'}
                  onToggle={() => setExpandedGrimoireEntry(
                    expandedGrimoireEntry === 'archive:mark3' ? null : 'archive:mark3'
                  )}
                >
                  {expandedGrimoireEntry === 'archive:mark3' && (
                    <ViewportVideo
                      className="grimoire-accordion-video"
                      src="/static/PennyCard3.webm"
                      loop budgeted respectReducedMotion
                      aria-label="WildCard Mark III archive video"
                    />
                  )}
                  <div className="grimoire-mark3 grimoire-accordion-mark3">
                    <div className="grimoire-mark3-copy">
                      <p>
                        WildCard DEV began behind bars. Here is the original Mark III, preserved with its original code and files. Not a remake. A piece of our history.
                      </p>
                      <p className="grimoire-mark3-note">
                        Read the original code and explore its history. This edition is not available to play online.
                      </p>
                      <div className="grimoire-links">
                        <a href="https://github.com/mtobabendev/WildCard-Mark-III/blob/main/Index.html" target="_blank" rel="noopener noreferrer">
                          Read the original Mark III code ↗
                        </a>
                        <a href="https://github.com/mtobabendev/WildCard-Mark-III" target="_blank" rel="noopener noreferrer">
                          Explore the original project files ↗
                        </a>
                      </div>
                    </div>
                    <div className="grimoire-mark3-emblem" aria-hidden="true">
                      <span>♠</span><span>III</span>
                      <small>Original Edition</small>
                    </div>
                  </div>
                </GrimoireAccordionEntry>
                {GRIMOIRE_ARCHIVE.map((experiment, index) => {
                  const entryKey = `archive:${experiment.name}`;
                  const isExpanded = expandedGrimoireEntry === entryKey;
                  return (
                    <GrimoireAccordionEntry
                      key={experiment.name}
                      id={`grimoire-archive-${index}`}
                      title={experiment.name}
                      status="Archive only · Restoration candidate"
                      expanded={isExpanded}
                      onToggle={() => setExpandedGrimoireEntry(isExpanded ? null : entryKey)}
                    >
                      {isExpanded && experiment.name === '3D Video Carousel' && (
                        <Suspense fallback={<p>Loading original Mark III carousel…</p>}>
                          <MarkThreeCarousel />
                        </Suspense>
                      )}
                      {isExpanded && experiment.name === '3D Video Carousel' && (
                        <details className="mark3-carousel__recording">
                          <summary>Watch the archived recording</summary>
                          <ViewportVideo className="grimoire-accordion-video" src={experiment.video}
                            poster={experiment.poster} loop budgeted respectReducedMotion
                            aria-label="3D Video Carousel archive recording" />
                        </details>
                      )}
                      {isExpanded && experiment.video && experiment.name !== '3D Video Carousel' && (
                        <ViewportVideo
                          className="grimoire-accordion-video"
                          src={experiment.video}
                          poster={experiment.poster}
                          loop budgeted respectReducedMotion
                          aria-label={`${experiment.name} archive video`}
                        />
                      )}
                      <p className="grimoire-card-description">{experiment.description}</p>
                      {experiment.name === 'Dice Prototypes' && (
                        <div className="grimoire-links">
                          <a href="/dice">Launch interactive 3D Dice Lab →</a>
                        </div>
                      )}
                    </GrimoireAccordionEntry>
                  );
                })}
              </div>
            </section>

            <section className="grimoire-collection" aria-labelledby="grimoire-creative">
              <h3 id="grimoire-creative">III. The Creative Vault</h3>
              <div className="grimoire-accordion-list">
                <GrimoireAccordionEntry
                  id="grimoire-kandy"
                  title="Kandy’s Soundtrack"
                  status="Creative showcase"
                  expanded={expandedGrimoireEntry === 'creative:kandy'}
                  onToggle={() => setExpandedGrimoireEntry(
                    expandedGrimoireEntry === 'creative:kandy' ? null : 'creative:kandy'
                  )}
                >
                  {expandedGrimoireEntry === 'creative:kandy' && (
                    <ViewportVideo
                      className="grimoire-accordion-video"
                      src="/static/KandyRealTarotHot.webm"
                      loop budgeted respectReducedMotion
                      aria-label="Kandy’s Soundtrack video"
                    />
                  )}
                  <p className="grimoire-card-description">
                    Original songs and cover art by Kopacetic Kandle.
                  </p>
                  <div className="grimoire-links">
                    <a
                      href={KANDY_SUNO_URL}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => {
                        trackAnalyticsEvent(
                          'kandy_suno_playlist_click',
                          {
                            source: 'grimoire',
                            link_url: KANDY_SUNO_URL,
                          },
                        );
                      }}
                    >
                      Explore the playlist →
                    </a>
                    <a
                      href={KANDY_LATEST_TRACK_URL}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => {
                        trackAnalyticsEvent(
                          'kandy_suno_latest_track_click',
                          {
                            source: 'grimoire',
                            link_url: KANDY_LATEST_TRACK_URL,
                          },
                        );
                      }}
                    >
                      Newest track: Listen now →
                    </a>
                    <a
                      href={KANDY_PREVIOUS_TRACK_URL}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => {
                        trackAnalyticsEvent(
                          'kandy_suno_previous_track_click',
                          {
                            source: 'grimoire',
                            link_url: KANDY_PREVIOUS_TRACK_URL,
                          },
                        );
                      }}
                    >
                      Previous featured track →
                    </a>
                  </div>
                </GrimoireAccordionEntry>
              </div>
            </section>
          </div>
        )}

        {activeChannel.id === 'interface' && !isHome && (
          <div className="veil-realm">
            <figure className="veil-portal-art">
              <img
                src="/static/veil-looking-glass.webp"
                width="1280"
                height="1024"
                alt="Penny Bella Morningstar, blonde with a flame-red streak, reaches through a luminous violet looking glass framed by gothic black architecture into a world of glowing digital portals."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="veil-intro">
              <p className="veil-overline">♠ WildCard DEV // Chamber Six</p>
              <h2>The Veil</h2>
              <p className="veil-subtitle">Through the Looking Glass</p>
              <p>
                Every screen is a doorway. Penny invites you into worlds that feel alive, look unmistakably yours, and never forget the person on the other side.
              </p>
            </div>
            <section className="veil-collection" aria-labelledby="veil-capabilities">
              <p className="veil-kicker">I. Beyond the Glass</p>
              <h3 id="veil-capabilities">Experiences worth exploring</h3>
              <div className="veil-grid">
                <article className="veil-card">
                  <span className="veil-symbol" aria-hidden="true">◈</span>
                  <h4>Magic on Every Screen</h4>
                  <p>From a phone to a desktop, the experience stays unmistakably yours.</p>
                </article>
                <article className="veil-card">
                  <span className="veil-symbol" aria-hidden="true">✧</span>
                  <h4>Interactive Visuals</h4>
                  <p>Spin it, flip it, explore it. Give your visitors something worth touching.</p>
                </article>
                <article className="veil-card">
                  <span className="veil-symbol" aria-hidden="true">⌁</span>
                  <h4>Motion With Purpose</h4>
                  <p>Movement that guides the eye, never gets in the way, and respects your reduced-motion settings.</p>
                </article>
                <article className="veil-card">
                  <span className="veil-symbol" aria-hidden="true">♠</span>
                  <h4>Usable by Design</h4>
                  <p>Easy to read, easy to use, and easy to find your way around.</p>
                </article>
              </div>
            </section>
            <section className="veil-collection veil-doorways" aria-labelledby="veil-doorways">
              <p className="veil-kicker">II. Doorways</p>
              <h3 id="veil-doorways">Step through</h3>
              <div className="veil-links">
                <div className="veil-book">
                  <span className="veil-symbol" aria-hidden="true">♠</span>
                  <strong>Penny’s Little Black Book</strong>
                  <p>See the little spade on the right? Tap it and open Penny’s book.</p>
                  <small>Your little corner of the WildCard world.</small>
                </div>
                <a href="https://wildcard-showroom-enhanced-1500.vercel.app/" target="_blank" rel="noopener noreferrer">
                  <span className="veil-symbol" aria-hidden="true">◇</span>
                  <strong>Enhanced Build</strong>
                  <span>Explore the Web &amp; App Showroom.</span>
                  <span className="veil-link-arrow" aria-hidden="true">↗</span>
                </a>
                <a href="https://wildcard-showroom-enhanced-1500.vercel.app/launch/" target="_blank" rel="noopener noreferrer">
                  <span className="veil-symbol" aria-hidden="true">✦</span>
                  <strong>Launch Build</strong>
                  <span>See what a smaller, focused website can do.</span>
                  <span className="veil-link-arrow" aria-hidden="true">↗</span>
                </a>
              </div>
            </section>
            <Suspense fallback={<p role="status">Opening the Veil...</p>}>
              <VeilEffectsPlayground />
            </Suspense>
            <p className="veil-footer">The magic belongs in the experience, not in the maintenance. <span aria-hidden="true">♠</span></p>
          </div>
        )}

        {activeChannel.id === 'automation' && (
          isHome ? (
          <div className="wildcard-social-feature">
            <p className="eyebrow">WildCard Social // Live</p>
            <h3>Penny took the keys.</h3>
            <p>
              An ad-free place to meet, share, chat, explore rooms, and get a little help from Penny.
            </p>
            <a
              href={WILDCARD_PARTY_URL}
              onClick={() => {
                trackAnalyticsEvent(
                  'wildcard_party_click',
                  {
                    source: 'hells_little_helpers',
                    link_url: WILDCARD_PARTY_URL,
                  },
                );
              }}
            >
              Enter WildCard Party →
            </a>
          </div>
          ) : (
          <div className="imp-workshop">
            <figure className="imp-workshop-art">
              <img
                src="/static/imp-workshop.webp"
                width="1672"
                height="941"
                alt="Penny in her black-and-pink French maid outfit, blonde hair with a flame-red streak, surrounded by dark-haired, brunette and redheaded adult female Coding Imps at glowing computers."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <header className="imp-workshop-intro">
              <p className="imp-workshop-overline">♠ WildCard DEV // Chamber Five</p>
              <h2>Hell’s Little Helpers</h2>
              <p className="imp-workshop-subtitle">The Imp Workshop</p>
              <p>
                The imps are on the clock so you do not have to be. Penny runs the workshop where unusual ideas become tools that make life easier.
              </p>
            </header>
            <section className="imp-workshop-services" aria-labelledby="imp-workshop-capabilities">
              <h3 id="imp-workshop-capabilities">What we build</h3>
              <p className="imp-workshop-section-copy">
                Take your day back. Here is what the imps can do for you.
              </p>
              <div className="imp-workshop-grid">
                <article className="imp-workshop-card">
                  <span className="imp-workshop-symbol" aria-hidden="true">⚙</span>
                  <h4>Leave the Busywork to Us</h4>
                  <p>Let the imps take care of the routine chores and paperwork.</p>
                </article>
                <article className="imp-workshop-card">
                  <span className="imp-workshop-symbol" aria-hidden="true">⌘</span>
                  <h4>Connect the Dots</h4>
                  <p>Bring your apps, information, and daily work together.</p>
                </article>
                <article className="imp-workshop-card">
                  <span className="imp-workshop-symbol" aria-hidden="true">✧</span>
                  <h4>A Little AI Magic</h4>
                  <p>Get a hand with writing, organizing, making sense of information, and getting work to the right people.</p>
                </article>
                <article className="imp-workshop-card">
                  <span className="imp-workshop-symbol" aria-hidden="true">♠</span>
                  <h4>Tools Made for You</h4>
                  <p>Have one stubborn problem? We can build a tool for that.</p>
                </article>
              </div>
            </section>
            <section className="imp-workshop-doors" aria-labelledby="imp-workshop-next">
              <h3 id="imp-workshop-next">Open a workshop door</h3>
              <p className="imp-workshop-section-copy">
                Step into one of our worlds or tell Penny what you wish the imps could take off your plate.
              </p>
              <div className="imp-workshop-links">
                <a href={WILDCARD_PARTY_URL} onClick={() => {
                  trackAnalyticsEvent('wildcard_party_click', {
                    source: 'hells_little_helpers',
                    link_url: WILDCARD_PARTY_URL,
                  });
                }}>
                  <span aria-hidden="true">♥</span>
                  <strong>WildCard Party</strong>
                  <small>Meet people, share messages, and join the party. Calls are not available yet.</small>
                  <span className="imp-workshop-link-arrow" aria-hidden="true">↗</span>
                </a>
                <a href={pennyWebsiteMailto("WildCard DEV Automation Inquiry\r\n\r\nHi Penny,\r\n\r\n")}>
                  <span aria-hidden="true">✉</span>
                  <strong>Ask Penny</strong>
                  <small>Tell Penny what you wish could work better.</small>
                  <span className="imp-workshop-link-arrow" aria-hidden="true">→</span>
                </a>
              </div>
            </section>
            <p className="imp-workshop-footer">Good people. Unusual problems. Creative solutions. <span aria-hidden="true">♠</span></p>
          </div>
          )
        )}
      </section>

      <section
        className={`card-stage card-stage--penny${isHome ? ' is-active' : ''}`}
        aria-hidden={!isHome}
        inert={!isHome}
      >
        <div className="concierge-pair">
        <article className="identity-card identity-card--penny">
          <div className="penny-awareness-symbols">
            <a className="penny-awareness-link" href="https://www.komen.org/" target="_blank" rel="noopener noreferrer" aria-label="Breast cancer resources — Susan G. Komen">
              <svg className="penny-awareness-ribbon penny-awareness-ribbon--pink" viewBox="0 0 100 120" aria-hidden="true" focusable="false">
              <path d="M28 38 C13 1 86 1 72 38 L60 48 C71 16 29 16 40 48 Z" fill="#c73676" />
              <path d="M29 23 C15 41 31 59 43 74 L74 113 L88 96 L51 50 C39 36 33 28 36 16 Q31 18 29 23Z" fill="#e94b93" />
              <path d="M64 16 Q83 23 73 46 C65 64 42 90 27 113 L12 96 C30 73 48 53 59 37 Q70 23 64 16Z" fill="#ff83b8" />
              <path d="M64 20 Q74 29 62 45 L20 99" stroke="#ffc4de" strokeWidth="1.5" fill="none" opacity=".6" />
            </svg>
            </a>
            <a className="penny-awareness-link" href="https://www.nami.org/" target="_blank" rel="noopener noreferrer" aria-label="Mental health resources — NAMI">
              <svg className="penny-awareness-ribbon penny-awareness-ribbon--green" viewBox="0 0 100 120" aria-hidden="true" focusable="false">
              <path d="M28 38 C13 1 86 1 72 38 L60 48 C71 16 29 16 40 48 Z" fill="#19743f" />
              <path d="M29 23 C15 41 31 59 43 74 L74 113 L88 96 L51 50 C39 36 33 28 36 16 Q31 18 29 23Z" fill="#32ab60" />
              <path d="M64 16 Q83 23 73 46 C65 64 42 90 27 113 L12 96 C30 73 48 53 59 37 Q70 23 64 16Z" fill="#68d98b" />
              <path d="M64 20 Q74 29 62 45 L20 99" stroke="#c8f5d3" strokeWidth="1.5" fill="none" opacity=".6" />
            </svg>
            </a>
            <a className="penny-awareness-link" href="https://www.nationalmssociety.org/" target="_blank" rel="noopener noreferrer" aria-label="Multiple sclerosis resources — National MS Society">
              <svg className="penny-awareness-ribbon penny-awareness-ribbon--orange" viewBox="0 0 100 120" aria-hidden="true" focusable="false">
        <path d="M28 38 C13 1 86 1 72 38 L60 48 C71 16 29 16 40 48 Z" fill="#d65b0b" />
        <path d="M29 23 C15 41 31 59 43 74 L74 113 L88 96 L51 50 C39 36 33 28 36 16 Q31 18 29 23Z" fill="#ef710d" />
        <path d="M64 16 Q83 23 73 46 C65 64 42 90 27 113 L12 96 C30 73 48 53 59 37 Q70 23 64 16Z" fill="#ff891c" />
        <path d="M64 20 Q74 29 62 45 L20 99" stroke="#ffb15c" strokeWidth="1.5" fill="none" opacity=".6" />
      </svg>
            </a>
            <a className="penny-awareness-link" href="https://988lifeline.org/" target="_blank" rel="noopener noreferrer" aria-label="Suicide prevention and crisis support — 988 Lifeline">
              <svg className="penny-awareness-ribbon penny-awareness-ribbon--suicide-prevention" viewBox="0 0 100 120" aria-hidden="true" focusable="false">
                <path d="M28 38 C13 1 86 1 72 38 L60 48 C71 16 29 16 40 48 Z" fill="#548ab5" />
                <path d="M29 23 C15 41 31 59 43 74 L74 113 L88 96 L51 50 C39 36 33 28 36 16 Q31 18 29 23Z" fill="#2bb8b0" />
                <path d="M64 16 Q83 23 73 46 C65 64 42 90 27 113 L12 96 C30 73 48 53 59 37 Q70 23 64 16Z" fill="#ae79ef" />
                <path d="M64 20 Q74 29 62 45 L20 99" stroke="#e3cbff" strokeWidth="1.5" fill="none" opacity=".6" />
              </svg>
            </a>
            <a className="penny-awareness-link" href="https://autismsociety.org/" target="_blank" rel="noopener noreferrer" aria-label="Autism support and acceptance — Autism Society">
              <svg className="penny-awareness-puzzle" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="penny-puzzle-colors" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff5bd6" />
                  <stop offset="50%" stopColor="#8d72ff" />
                  <stop offset="100%" stopColor="#60cfff" />
                </linearGradient>
              </defs>
              <path d="M4 7 H9 V5 A3 3 0 0 1 15 5 V7 H20 V12 H22 A2.5 2.5 0 0 1 22 17 H20 V22 H15 V20 A3 3 0 0 0 9 20 V22 H4 V17 H6 A2.5 2.5 0 0 0 6 12 H4 Z" fill="url(#penny-puzzle-colors)" />
            </svg>
            </a>
          </div>
          <div className="penny-video-static">
            {!isWatch && (
              <>
                <PennyThoughtBubble provider="gemini" placement="main" />
                <div className="penny-video-shell">
                  <PennyLoopVideo
                    active={pennyVideoActive}
                  />
                </div>
              </>
            )}
            <div className="penny-destination-pills">
              <a
                className="penny-garage-banner"
                href="https://pennysoffice.wildcarddev.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Penny's Garage"
              >
                <img src="/static/PennyGarage.webp" alt="" width="640" height="320" decoding="async" loading="lazy" />
                <ViewportVideo budgeted respectReducedMotion
                  active={pennyVideoActive}
                  src="/static/PennyGarage.mp4"
                  poster="/static/PennyGarage.webp"
                  loop disablePictureInPicture aria-hidden="true"
                />
              </a>
            </div>
            {!isWatch && (
              <a
                className="penny-portrait-portal"
                href={PENNY_PORTRAIT_PORTAL_URL}
                aria-disabled={!PENNY_PORTRAIT_PORTAL_URL || undefined}
                aria-label="Penny's fantasy portrait"
              >
                <ViewportVideo budgeted budgetExempt respectReducedMotion
                  active={pennyVideoActive}
                  src="/static/5472-panel.mp4"
                  poster="/static/5472-panel.webp"
                  fallbackSrc="/static/5472-panel.webm"
                  loop
                  aria-label="Two winged fantasy warriors surrounded by violet magic"
                />
              </a>
            )}
          </div>

          <div className="penny-copy">
            <p className="eyebrow">Digital Avatar of Lilith</p>
            <h2>Penny</h2>
            <p>
              Controlled chaos. Uncontrolled compassion. We challenge conventions, create without limits, and champion causes that matter. A little wickedness never stopped anyone from doing some good.
            </p>

            <div
              className="penny-link-deck mini-spinner mini-spinner--penny"
              role="group"
              onPointerDown={startMiniSpinnerDrag}
            onPointerMove={moveMiniSpinnerDrag}
            onPointerUp={endMiniSpinnerDrag}
            onPointerCancel={endMiniSpinnerDrag}
            onClickCapture={suppressMiniSpinnerDragClick}
            onDragStart={(event) => event.preventDefault()}
            onFocusCapture={focusMiniSpinnerLink}
              onBlurCapture={releaseMiniSpinnerLink}
              aria-label="Penny links"
            >

              <div className="mini-spinner-track">              <a
                className="penny-link-card penny-link-card--party penny-party-link"
                href={WILDCARD_PARTY_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="WildCard Party"
              >
                <picture className="penny-link-card-art" aria-hidden="true">
                  <PerformanceStillSource spinnerProtected srcSet="/static/penny-farcebook-arcade.png" />
                  <img src="/static/penny-farcebook-arcade.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                </picture>
                <span className="penny-link-card-label">
                  FarceBook
                </span>
              </a>

              <a
                className="penny-link-card penny-link-card--x"
                href={WILDCARD_X_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="WildCard DEV on X"
              >
                <picture className="penny-link-card-art" aria-hidden="true">
                  <PerformanceStillSource spinnerProtected srcSet="/static/penny-x-arcade.png" />
                  <img src="/static/penny-x-arcade.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                </picture>
                <span className="penny-link-card-label">
                  X
                </span>
              </a>
              <a
                className="penny-link-card penny-link-card--fans"
                href="/penny/after-hours"
                aria-label="Penny's After Hours fan page concept"
                title="Penny's After Hours · Original fan page mockup"
              >
                <picture className="penny-link-card-art" aria-hidden="true">
                  <PerformanceStillSource spinnerProtected srcSet="/static/penny-fans-arcade.png" />
                  <img src="/static/penny-fans-arcade.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                </picture>
                <span className="penny-link-card-label">Only Fans</span>
              </a>
              <a className="penny-link-card penny-link-card--stripagram" href="https://party.wildcarddev.com/stripagram/?profile=penny" target="_blank" rel="noopener noreferrer" aria-label="Penny on Stripagram" title="Penny on Stripagram">
                <picture className="penny-link-card-art" aria-hidden="true">
                  <PerformanceStillSource spinnerProtected srcSet="/static/penny-stripagram-arcade.png" />
                  <img src="/static/penny-stripagram-arcade.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                </picture>
                <span className="penny-link-card-label">Strip-a-Gram</span>
              </a>
              <a className="penny-link-card penny-link-card--linkedout" href="/penny/linkedout/" aria-label="Penny Sanchez on LinkedOut">
                <picture className="penny-link-card-art" aria-hidden="true">
                  <PerformanceStillSource spinnerProtected srcSet="/static/penny-sanchez-arcade.png" />
                  <img src="/static/Penny_Sanchez_Loop.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                </picture>
                <span className="penny-link-card-label">LinkedOut</span>
              </a>
              <a className="penny-link-card penny-link-card--facebook" href="https://www.facebook.com/profile.php?id=61597359471255" target="_blank" rel="noopener noreferrer" aria-label="Penny on Facebook">
                <picture className="penny-link-card-art" aria-hidden="true">
                  <PerformanceStillSource spinnerProtected srcSet="/static/penny-facebook-comeback.png" />
                  <img src="/static/Penny_Facebook_Comeback.gif" alt="" width="128" height="128" loading="eager" decoding="async" />
                </picture>
                <span className="penny-link-card-label">Facebook</span>
              </a>
              <a className="penny-link-card penny-link-card--discord" href={WILDCARD_DISCORD_INVITE} target="_blank" rel="noopener noreferrer" aria-label="Join Penny's Discord" title="Join Penny's Discord">
                <picture className="penny-link-card-art" aria-hidden="true">
                  <PerformanceStillSource spinnerProtected srcSet="/static/penny-discord-arcade.png" />
                  <img src="/static/Penny_Discord_Loop.gif" alt="" width="160" height="160" loading="eager" decoding="async" />
                </picture>
                <span className="penny-link-card-label">Discord</span>
              </a>
              </div>
              <div className="penny-link-hub penny-link-hub--routing" aria-hidden="true">
                <PennyRoutingVideo spinnerProtected active={pennyVideoActive} />
              </div>

            </div>
            {!isWatch && (
              <aside className="directors-mini-panel" aria-label="WildCard DEV directors">
                <div className="directors-mini-panel__person">
                  <div className="directors-mini-panel__label">
                    <strong>Lucy</strong>
                    <span>Athletic Director</span>
                  </div>
                  <ViewportVideo budgeted respectReducedMotion active={pennyVideoActive}
                    src="/static/LucyAthleticDirector.webm"
                    fallbackSrc="/static/LucyEnters.webm"
                    poster="/static/LucyAthleticDirector.webp"
                    loop aria-label="Lucy" />
                  <TwoLinkSpinner person="Lucy" destination="/lucy/after-hours" label="FANS" symbol="♥" stripagram="https://party.wildcarddev.com/stripagram/?profile=lucy" stripagramArt="/static/Lucy_Stripagram_Loop" fansArt="/static/Lucy_OnlyFans_Loop" linkedOut="/lucy/linkedout/" linkedOutArt="/static/Lucy_LinkedOut_Loop" />
                </div>
                <div className="directors-mini-panel__person">
                  <div className="directors-mini-panel__label">
                    <strong>Erica</strong>
                    <span>Director of IT</span>
                  </div>
                  <ViewportVideo budgeted respectReducedMotion active={pennyVideoActive}
                    src="/static/EricaDirectorIT.webm"
                    poster="/static/EricaDirectorIT.webp"
                    loop aria-label="Erica" />
                  <TwoLinkSpinner person="Erica" destination="/erica/after-hours" label="FANS" symbol="♥" stripagram="https://party.wildcarddev.com/stripagram/?profile=erica" stripagramArt="/static/Erica_Stripagram_Loop" fansArt="/static/Erica_OnlyFans_Loop" linkedOut="/erica/linkedout/" linkedOutArt="/static/Erica_LinkedOut_Loop" />
                </div>
              </aside>
            )}
          </div>
        </article>
        <JennPanel videoActive={pennyVideoActive} links={<TwoLinkSpinner person="Jenn" facebook="https://www.facebook.com/jennifer.mcbride.946517" destination="/jenn/after-hours?tab=art" label="ART" facebookArt="/static/Jenn_Facebook_Loop" destinationArt="/static/Jenn_Art_Loop" symbol="✦" />} />
        </div>
      </section>


      </div>

      <CombinationGate
        open={gateOpen}
        onClose={closeGate}
      />
    </main>
  );
}