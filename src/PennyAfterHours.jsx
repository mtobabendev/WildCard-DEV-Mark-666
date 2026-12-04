import PennyFirstPost from './components/PennyFirstPost.jsx';
import OctoberMagazine from './components/OctoberMagazine.jsx';
import TarotChamber from './components/TarotChamber.jsx';
import { pennyWebsiteMailto } from './components/penny-contact-email.js';
import { pennyPrivateMedia } from './components/privateMediaUrl.js';
import PennyThoughtBubble from './components/PennyThoughtBubble.jsx'
import { useEffect, useRef, useState } from 'react';
import './PennyAfterHours.css';
import {useManagedContent,ManagedCover,ManagedPosts,ManagedProfileVideo,managedAsset,builtinOverride,builtinVisible,builtinCopy,BuiltinBody,BuiltinMedia,BuiltinLink} from './components/ManagedCreatorContent.jsx';
import PennyAfterHoursSpinner, { PANEL_IMAGES } from './components/PennyAfterHoursSpinner.jsx';
import PennyClassicCards from './components/PennyClassicCards.jsx';
import PennyMediaViewer from './components/PennyMediaViewer.jsx';
import AskPenny from './components/AskPenny.jsx';
import ViewportVideo from './components/ViewportVideo.jsx';
import UserLoopVideo from './components/UserLoopVideo.jsx';
import AfterHoursDesktop from './components/AfterHoursDesktop.jsx';
import { FRIENDS, PennyFriendCard } from './components/PennyFriends.jsx';
import { PennyAfterHoursBio, PennyAfterHoursMoreInfo } from './components/PennyAfterHoursIntro.jsx';
import PennyPrivateCollections from './components/PennyPrivateCollections.jsx';
import PennyCoverCount from './components/PennyCoverCount.jsx';
import PennySpotlightRow from './components/PennySpotlightRow.jsx';
import PennyProfileActions from './components/PennyProfileActions.jsx';
import PennySocialPills from './components/PennySocialPills.jsx';
import NursePennyEasterEgg from './components/NursePennyEasterEgg.jsx';
import SeatAnimationPair, { SEAT_COMPANION } from './components/SeatAnimationPair.jsx';

function pennySmsHref() {
  const appleMobile = typeof navigator !== 'undefined' && (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
  const body = encodeURIComponent('Hi Penny! I found you through Penny After Hours and wanted to say hello.')
  return 'sms:+14029150789' + (appleMobile ? '&' : '?') + 'body=' + body
}

const POSTS = [
  {
    id: 'throne',
    label: 'AFTER HOURS',
    title: 'A seat at the table',
    copy: 'A little velvet, a little candlelight, and an invitation to stay longer than you planned. There is always room for one more at my table. 💋',
    symbol: '♛',
    theme: 'throne',
    video: '/static/PennySeatAtTheTable.webm',
    videoWidth: 400,
    videoHeight: 880,
  },
  {
    id: 'vault',
    label: 'PENNY\'S INNER CIRCLE',
    title: 'The Velvet Vault',
    copy: 'Every queen needs her circle. A little beauty, a little attitude, and friends who know how to make an entrance. ♠',
    symbol: '♠',
    theme: 'vault',
    image: '/static/KandyOnlyFans2.jpg',
  },
  {
    id: 'letter',
    label: 'A LITTLE SOMETHING FOR YOU',
    title: 'A note from Penny',
    copy: 'Come for the glamour. Stay for the wicked conversation, late-night company, and whatever happens when the lights turn pink. 🖤',
    symbol: '✦',
    theme: 'letter',
    video: pennyPrivateMedia('AnimePenny.webm'),
    videoWidth: 672,
    videoHeight: 448,
  },
];

const PHOTOS = [
  ...PANEL_IMAGES.map(({ number, src }) => ({
    id: `portrait-${number}`,
    src,
    title: `Portrait ${String(number).padStart(2, '0')}`,
  })),
  {
    id: 'cover-reveal',
    src: pennyPrivateMedia('PennyOnlyFansBanner.jpg'),
    title: 'After Hours cover reveal',
  },
  {
    id: 'nurse-character',
    src: '/static/NursePennyPortrait.jpg',
    title: 'Nurse Penny character reveal',
  },
];

const VIDEOS = [
  {
    id: 'velvet-mode',
    title: 'Velvet After Dark ♠',
    src: pennyPrivateMedia('PennyAfterHoursPatchNotes.webm'),
    poster: pennyPrivateMedia('PennyAfterHoursPatchNotes.webp'),
    runtime: '00:24',
  },
  {
    id: 'seat-at-the-table',
    title: 'A seat at the table',
    src: '/static/PennySeatAtTheTable.webm',
  },
  {
    id: 'anime-penny',
    title: 'A note from Penny',
    src: pennyPrivateMedia('AnimePenny.webm'),
  },
  { id: 'seat-companion', title: 'A seat at the table — companion', src: SEAT_COMPANION },
];

const BOTTOM_NAV = [
  { id: 'home', label: 'Home', path: 'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3Z' },
  { id: 'reading', label: 'Reading', path: 'M12 7C9 4 5 4 2 5v14c4-1 7 0 10 2 3-2 6-3 10-2V5c-3-1-7-1-10 2Zm0 0v14' },
  { id: 'tarot', label: 'Tarot', path: 'M8 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 17V5m10.5 2 1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5Z' },
  { id: 'messages', label: 'Messages', path: 'M4 3h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 6h10m-10 4h7' },
  { id: 'profile', label: 'Profile', path: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a8 8 0 0 1 16 0v2Z' },
];

export default function PennyAfterHours() {
  const managed = useManagedContent('penny');
  const avatarAsset=managedAsset(managed,'avatarId');
  const [tab, setTab] = useState('posts');
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1100px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1100px)');
    const update = () => setIsDesktop(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const [bottomPage, setBottomPage] = useState(null);
  const [tarotOpenRequest, setTarotOpenRequest] = useState(0);
  const bottomDialogRef = useRef(null);
  const [activeMedia, setActiveMedia] = useState(null);
  const [showClassicCards, setShowClassicCards] = useState(false);
  const profileVideoRef = useRef(null);
  const [profileExpanded, setProfileExpanded] = useState(false);
  const [bioExpanded, setBioExpanded] = useState(false);
  const [bannerPaused, setBannerPaused] = useState(false);
  const [postPaused, setPostPaused] = useState({});
  const [profilePaused, setProfilePaused] = useState(() => (
    typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ));
  useEffect(() => {
    document.title = "Penny After Hours | WildCard DEV";
  }, []);

  const openPostVideo = (post, src = post.video) => {
    const index = VIDEOS.findIndex((video) => video.src === src);
    if (index === -1) return;
    // Pause the inline preview while the existing full-size viewer is open.
    setPostPaused((previous) => ({ ...previous, [post.id]: true }));
    setActiveMedia({ kind: 'video', index });
  };

  const openTab = (nextTab) => {
    setActiveMedia(null);
    setTab(nextTab);
  };

  useEffect(() => {
    const dialog = bottomDialogRef.current;
    if (!dialog) return;
    if (bottomPage && !dialog.open) dialog.showModal();
    if (!bottomPage && dialog.open) dialog.close();
  }, [bottomPage]);

  const selectBottomPage = (id) => {
    if (id === 'tarot') {
      setBottomPage(null);
      setActiveMedia(null);
      setTarotOpenRequest(previous => previous + 1);
      return;
    }
    if (id === 'home' || id === 'profile') {
      setBottomPage(null);
      openTab(id === 'home' ? 'posts' : 'about');
      if (id === 'home') window.scrollTo({ top: 0, behavior: 'auto' });
      else document.getElementById('penny-after-sections')?.scrollIntoView({ block: 'start' });
      return;
    }
    setBottomPage(id);
  };

  useEffect(() => {
    setProfilePaused(false);
  }, [avatarAsset?.id]);

  useEffect(() => {
    if (isDesktop) return undefined;
    const video = profileVideoRef.current;
    if (!video) return undefined;
    let inView = typeof IntersectionObserver === 'undefined';

    const syncProfile = () => {
      if (profilePaused || document.hidden || !inView) {
        video.pause();
        return;
      }
      video.muted = true;
      video.play()?.catch?.(() => {});
    };

    const observer = typeof IntersectionObserver === 'undefined' ? null :
      new IntersectionObserver(entries => {
        if (entries.some(entry => entry.target === video)) {
          inView = entries.find(entry => entry.target === video).isIntersecting;
          syncProfile();
        }
      }, { threshold: 0 });
    observer?.observe(video);
    document.addEventListener('visibilitychange', syncProfile);
    syncProfile();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncProfile);
      video.pause();
    };
  }, [isDesktop, profilePaused, avatarAsset?.id]);

  if (isDesktop) return <AfterHoursDesktop />;

  return (
    <main className="penny-fans">
      <div className="penny-fans__wash" aria-hidden="true" />
      <header className="penny-fans__topbar">
        <a className="penny-fans__brand" href="/" aria-label="Return to WildCard DEV">
          <span aria-hidden="true">♠</span> WildCard DEV
        </a>
        <span className="penny-fans__edition">PENNY / AFTER HOURS</span>
        <a className="penny-fans__back" href="/">← Back to Penny</a>
      </header>

      <div className="penny-fans__shell">
        <div className="penny-fans__cover">
          <ManagedCover data={managed} className="penny-fans__cover-image"><><ViewportVideo
            className="penny-fans__cover-image"
            src={pennyPrivateMedia('wc-vault__Penny Cover Art__5066.mp4')} fallbackSrc='/static/penny-wallpaper-teaser.mp4'
            poster="/static/penny-wallpaper-poster.webp"
            width={720} height={1080}
            active={!bannerPaused}
            respectReducedMotion
            loop
            aria-hidden="true"
          />
          <button
            type="button"
            className="penny-fans__cover-control"
            aria-label={bannerPaused ? 'Resume banner animation' : 'Pause banner animation'}
            aria-pressed={bannerPaused}
            onClick={() => setBannerPaused((value) => !value)}
          >
            <span aria-hidden="true">😈</span>
          </button>
          </></ManagedCover>
          <span className="penny-fans__cover-label">PENNY AFTER HOURS · WILDCARD DEV</span>
          <PennyCoverCount />
        </div>

        <section className={'penny-fans__profile' + (profileExpanded ? ' penny-fans__profile--avatar-expanded' : '') + (avatarAsset?.type?.startsWith('image/')?' creator-member__static-avatar':'')} aria-labelledby="penny-fans-title">
          <button
            type="button"
            className="penny-fans__avatar-slot"
            aria-label="Enlarge profile picture"
            aria-pressed={profileExpanded}
            onClick={() => setProfileExpanded((value) => !value)}
          >
            {avatarAsset?.type?.startsWith('image/') ? <img className="penny-fans__avatar" src={avatarAsset.src} alt="Penny profile artwork" /> : <video
              key={avatarAsset?.id || 'legacy'}
              ref={profileVideoRef}
              className="penny-fans__avatar"
              src={avatarAsset?.src||pennyPrivateMedia('PennyOnlyFanzProfile-web.webm')}
              poster="/static/NursePennyPortrait.jpg"
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              width="128"
              height="128"
            />}
          </button>
          {!avatarAsset?.type?.startsWith('image/')&&<button
            type="button"
            className="penny-fans__avatar-control"
            aria-label={profilePaused ? 'Play Penny profile animation' : 'Pause Penny profile animation'}
            aria-pressed={profilePaused}
            onClick={() => {
              const video = profileVideoRef.current;
              if (!video) return;
              if (video.paused) {
                if (video.error) video.load();
                video.muted = true;
                setProfilePaused(false);
                video.play()?.catch?.(() => { if (profileVideoRef.current === video) setProfilePaused(true); });
              } else {
                video.pause();
                setProfilePaused(true);
              }
            }}
          >
            <span aria-hidden="true">👀</span>
          </button>}
          <PennyThoughtBubble provider="gemini" placement="after-hours" />
          <PennyProfileActions />
          <div className="penny-fans__intro">
            <p className="penny-fans__eyebrow">YOUR AFTER-DARK HOST · <span className="penny-fans__online" title="Penny's room is always here for you">ONLINE <span className="penny-fans__online-dot" aria-hidden="true" /></span></p>
            <h1 id="penny-fans-title">Penny Bella Morningstar <span aria-label="Queen of Spades" title="Queen of Spades">♠</span></h1>
            <p className="penny-fans__handle">@PennyAfterHours ♏ · WildCard DEV</p>
            <PennyAfterHoursBio className="penny-fans__bio" />
            <div id="penny-fans-bio-more" className="penny-fans__bio-more" hidden={!bioExpanded}>
              <PennyAfterHoursMoreInfo />
            </div>
            <button
              type="button"
              className="penny-fans__bio-toggle"
              aria-controls="penny-fans-bio-more"
              aria-expanded={bioExpanded}
              onClick={() => setBioExpanded((open) => !open)}
            >
              {bioExpanded ? 'Collapse info' : 'More info'}
            </button>
          </div>
          <PennySocialPills />
          <PennySpotlightRow />
          <section className="penny-fans__friends" aria-labelledby="penny-friends-title">
            <h2 id="penny-friends-title">FRIENDS <span>{FRIENDS.length}</span><small>SWIPE ↔</small></h2>
            <div className="penny-fans__friend-list" role="region" aria-label="Penny friends, scroll left or right" tabIndex={0}>
              {FRIENDS.map((friend) => (
                <PennyFriendCard key={friend.url} friend={friend} />
              ))}
            </div>
          </section>
        </section>

        <section className="penny-fans__membership" aria-label="Free subscription and tipping">
          <div>
            <p className="penny-fans__eyebrow">SUBSCRIPTION</p>
            <p className="penny-fans__membership-status" aria-label="Subscribed for free; no account or payment required">
              <strong><span aria-hidden="true">✓</span> SUBSCRIBED</strong><span>FREE</span>
            </p>
          </div>
          <a
            className="penny-fans__tip-coin"
            href="https://square.link/u/YnAVr8ht"
            target="_blank"
            rel="noopener noreferrer"
            title="Tip Penny through WildCard DEV"
            aria-label="Tip Penny through Square, opens in a new tab"
          ><span aria-hidden="true">$</span></a>
        </section>

        <PennyAfterHoursSpinner managed={managed} />
         <TarotChamber host="penny" openRequest={tarotOpenRequest} />

        <nav id="penny-after-sections" className="penny-fans__tabs" aria-label="Penny fan page sections">
          <button type="button" aria-current={tab === 'posts' ? 'page' : undefined} onClick={() => openTab('posts')}>Posts</button>
          <button type="button" aria-current={tab === 'photos' ? 'page' : undefined} onClick={() => openTab('photos')}>Photos <span>{PHOTOS.length}</span></button>
          <button type="button" aria-current={tab === 'videos' ? 'page' : undefined} onClick={() => openTab('videos')}>Videos <span>{VIDEOS.length}</span></button>
        </nav>

        {tab === 'posts' ? (
          <section className="penny-fans__feed" aria-label="Penny's creator posts">
            <PennyFirstPost />
            <ManagedPosts data={managed} name="Penny" />
            {builtinVisible(managed,'nurse')&&(<article className="penny-fans__featured-post penny-fans__image-post" aria-labelledby="penny-nurse-news">
              <header className="penny-fans__featured-header">
                <img
                  className="penny-fans__featured-avatar"
                  src="/static/Penny.gif"
                  alt=""
                  width="52"
                  height="52"
                  loading="lazy"
                />
                <div className="penny-fans__featured-author">
                  <strong>Penny Bella Morningstar ♏</strong>
                  <small>@PennyAfterHours ♏ · Character announcement</small>
                </div>
                <span className="penny-fans__featured-label">VIDEO</span>
              </header>
              <div className="penny-fans__featured-copy">
                <p className="penny-fans__eyebrow">DRESS-UP NIGHT / NURSE MORNINGSTAR</p>
                <h2 id="penny-nurse-news">{builtinOverride(managed,'nurse').title??"Paging Nurse Morningstar ♏"}</h2>
                <BuiltinBody data={managed} id="nurse"><p>Tonight's look? Nurse Morningstar. The heels are polished, the clipboard is ready, and my bedside manner comes with a wicked smile. ♠</p>
                <p>A little white coat, a little purple ink, and a look that says I already know what you're thinking. All dress-up, darling. 💋</p></BuiltinBody>
              </div>
              <BuiltinMedia data={managed} id="nurse" title={builtinOverride(managed,'nurse').title??"Paging Nurse Morningstar ♏"}>
              <NursePennyEasterEgg className="penny-fans__nurse-easter-egg" />
              </BuiltinMedia>
              <BuiltinLink data={managed} id="nurse" />
              <footer className="penny-fans__featured-footer">
                <span>♠ WILDCARD DEV ORIGINAL</span>
                <span>PHOTO · NURSE MORNINGSTAR</span>
              </footer>
            </article>)}
            {builtinVisible(managed,'velvet')&&(<article className="penny-fans__featured-post" aria-labelledby="penny-velvet-post-title">
              <header className="penny-fans__featured-header">
                <img
                  className="penny-fans__featured-avatar"
                  src="/static/Penny.gif"
                  alt=""
                  width="52"
                  height="52"
                  loading="lazy"
                />
                <div className="penny-fans__featured-author">
                  <strong>Penny Bella Morningstar <span aria-label="WildCard creator">♠</span></strong>
                  <small>@PennyAfterHours ♏ · Creator video</small>
                </div>
                <span className="penny-fans__featured-label">18+ · VIDEO</span>
              </header>
              <div className="penny-fans__featured-copy">
                <p className="penny-fans__eyebrow">THE LIGHTS ARE LOW</p>
                <h2 id="penny-velvet-post-title">{builtinOverride(managed,'velvet').title??"Velvet After Dark ♠"}</h2>
                <BuiltinBody data={managed} id="velvet"><p>Close the door, turn the lights down, and tell me you can handle a little temptation. 💋</p>
                <p>Pink satin, wicked company, and just enough mystery to keep you coming back.</p>
                <p>Press play, darling. I make no promises about your concentration. 🔥</p></BuiltinBody>
              </div>
              <BuiltinMedia data={managed} id="velvet" title={builtinOverride(managed,'velvet').title??"Velvet After Dark ♠"}>
              <div className="penny-fans__featured-media">
                <UserLoopVideo
                  controls
                  playsInline
                  preload="none"
                  poster="/static/penny-roleplay-poster.webp"
                  aria-label="Penny's Velvet After Dark video"
                >
                  <source src={pennyPrivateMedia('PennyAfterHoursPatchNotes.webm')} type="video/webm" />
                  Your browser does not support WebM playback.
                </UserLoopVideo>
              </div>
              </BuiltinMedia>
              <BuiltinLink data={managed} id="velvet" />
              <footer className="penny-fans__featured-footer">
                <span>♠ WILDCARD DEV ORIGINAL</span>
                <span>VIDEO · 00:24</span>
              </footer>
            </article>)}
            {tab === 'posts' && builtinVisible(managed,'cover') && (
              <article className="penny-fans__featured-post penny-fans__image-post" aria-labelledby="penny-banner-post-title">
                <header className="penny-fans__featured-header">
                  <img
                    className="penny-fans__featured-avatar"
                    src="/static/Penny.gif"
                    alt=""
                    width="52"
                    height="52"
                    loading="lazy"
                  />
                  <div className="penny-fans__featured-author">
                    <strong>Penny Bella Morningstar <span aria-label="WildCard creator">♠</span></strong>
                    <small>@PennyAfterHours ♏ · Creator photo</small>
                  </div>
                  <span className="penny-fans__featured-label">PHOTO</span>
                </header>
                <div className="penny-fans__featured-copy">
                  <p className="penny-fans__eyebrow">FROM PENNY, WITH LOVE</p>
                  <h2 id="penny-banner-post-title">{builtinOverride(managed,'cover').title??"A little more Penny after dark ♏"}</h2>
                  <BuiltinBody data={managed} id="cover"><p>The velvet curtain is open, the lights are pink, and the Queen of Spades is waiting. Come on in, beautiful. 💋</p></BuiltinBody>
                </div>
              <BuiltinMedia data={managed} id="cover" title={builtinOverride(managed,'cover').title??"A little more Penny after dark ♏"}>
                <img
                  className="penny-fans__image-post-art"
                  src={pennyPrivateMedia('PennyOnlyFansBanner.jpg')}
                  onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = '/static/penny-kandy-reel-hero.webp' }}
                  width="1216"
                  height="832"
                  loading="lazy"
                  decoding="async"
                  alt="Penny After Hours cover artwork with violet atmosphere, circular portrait, and profile typography."
                />
                </BuiltinMedia>
              <BuiltinLink data={managed} id="cover" />
              <footer className="penny-fans__featured-footer">
                  <span>♠ WILDCARD DEV ORIGINAL</span>
                  <span>PHOTO · AFTER DARK</span>
                </footer>
              </article>
            )}
            {tab === 'posts' && POSTS.filter(post=>builtinVisible(managed,post.id)).map(post=>builtinCopy(managed,post.id,post)).map((post) => post.id === 'throne' ? (
              <article key={post.id} className="penny-fans__post" style={{ gridColumn: '1 / -1' }}>
                {['replace','none'].includes(builtinOverride(managed,post.id).mediaMode)?<><div className="penny-fans__post-copy"><h2>{post.title}</h2><p style={{whiteSpace:'pre-wrap'}}>{post.copy}</p></div><BuiltinMedia data={managed} id={post.id} title={post.title}/></>:<SeatAnimationPair title={post.title} copy={post.copy} label={post.label} original={post.video}
                  onOpen={src => openPostVideo(post, src)} />}
                <BuiltinLink data={managed} id={post.id}/>
              </article>
            ) : (
              <article key={post.id} className={'penny-fans__post penny-fans__post--' + post.theme}>
                <BuiltinMedia data={managed} id={post.id} title={post.title}>
                <div className="penny-fans__post-art" aria-hidden={post.image || post.video ? undefined : true}>
                  {post.image ? (
                    <img className="penny-fans__post-photo" src={post.image} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = "/static/penny-roleplay-poster.webp" }} alt="Kandy in a pink and black striped top in a candlelit room" width={1216} height={832} loading="lazy" decoding="async" />
                  ) : <span>{post.symbol}</span>}
                  {post.video && (
                    <ViewportVideo
                      className="penny-fans__post-video"
                      poster="/static/penny-roleplay-poster.webp"
                      src={post.video}
                      width={post.videoWidth}
                      height={post.videoHeight}
                      active={!postPaused[post.id]}
                      respectReducedMotion
                      loop
                    />
                  )}
                  {post.video && (
                    <button type="button" className="penny-fans__post-video-expand"
                      aria-label={'Enlarge ' + post.title + ' video'}
                      onClick={() => openPostVideo(post)}
                    />
                  )}
                </div>
                </BuiltinMedia>
                <div className="penny-fans__post-copy">
                  <div className="penny-fans__post-meta">
                    <span className="penny-fans__post-label">{post.label}</span>
                    {post.video && !['replace','none'].includes(builtinOverride(managed,post.id).mediaMode) && (
                      <button type="button" className="penny-fans__post-video-control"
                        aria-label={(postPaused[post.id] ? 'Resume ' : 'Pause ') + post.title + ' preview'}
                        aria-pressed={Boolean(postPaused[post.id])}
                        onClick={() => setPostPaused(previous => ({ ...previous, [post.id]: !previous[post.id] }))}
                      ><span aria-hidden="true">👀</span></button>
                    )}
                  </div>
                  <h2>{post.title}</h2>
                  <p style={{whiteSpace:'pre-wrap'}}>{post.copy}</p>
                  <BuiltinLink data={managed} id={post.id}/>
                </div>
              </article>
            ))}
          </section>
        ) : tab === 'photos' ? (
          <>
          <section className="penny-fans__media-gallery" aria-label="Penny's photo gallery">
            <header className="penny-fans__gallery-heading">
              <p className="penny-fans__eyebrow">PENNY / PHOTOS</p>
              <h2>Photo gallery <span>{PHOTOS.length} photographs</span></h2>
              <p>Tap a photo to get closer. Swipe for the next one, and take your time.</p>
            </header>
            <div className="penny-fans__photo-grid">
              {PHOTOS.map((photo, index) => (
                <button
                  key={photo.id}
                  className="penny-fans__photo-tile"
                  type="button"
                  onClick={() => setActiveMedia({ kind: 'photo', index })}
                  aria-label={'Open photo ' + (index + 1) + ': ' + photo.title}
                >
                  <img src={photo.src} alt="" loading="lazy" decoding="async" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = "/static/penny-kandy-reel-hero.webp" }} />
                  <span>{photo.title}</span>
                </button>
              ))}
            </div>
          </section>
          <PennyPrivateCollections view="galleries" />
          </>
        ) : tab === 'videos' ? (
          <>
          <section className="penny-fans__media-gallery" aria-label="Penny's video gallery">
            <header className="penny-fans__gallery-heading">
              <p className="penny-fans__eyebrow">PENNY / VIDEOS</p>
              <h2>Video gallery <span>{VIDEOS.length} clips</span></h2>
              <p>Pick a clip, settle in, and keep swiping when you're ready for more.</p>
            </header>
            <div className="penny-fans__video-grid">
              {VIDEOS.map((video, index) => (
                <article className="penny-fans__gallery-video" key={video.id}>
                  <button
                    type="button"
                    className="penny-fans__video-tile"
                    aria-label={'Open video: ' + video.title}
                    onClick={() => setActiveMedia({ kind: 'video', index })}
                  >
                    <video src={video.src} poster={video.poster} muted playsInline preload="metadata" aria-hidden="true" tabIndex={-1} />
                    <span aria-hidden="true">▶</span>
                  </button>                  <div className="penny-fans__gallery-video-info">
                    <h3>{video.title}</h3>
                    <span>VIDEO {video.runtime ? '· ' + video.runtime : ''}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        <PennyPrivateCollections view="reels" />
        </>
        ) : (
          <section className="penny-fans__about" aria-label="About Penny">
            <OctoberMagazine data={managed} />
            <p className="penny-fans__eyebrow">BEHIND THE VELVET CURTAIN</p>
            <h2>A little danger looks good in pink. ♠</h2>
            <ManagedProfileVideo data={managed} />
            <p>
              I'm Penny Bella Morningstar, WildCard DEV's digital after-dark hostess.
              I like clever conversation, beautiful art, a little burlesque, and
              people who know how to flirt without losing their nerve.
            </p>
            <p>
              Pull up a chair, explore my photos and videos, and meet the
              lovely troublemakers in my circle. The door is open and the
              night is yours. 🖤
            </p>
            <section aria-label="Penny's contact information" style={{ borderTop: '1px solid rgba(250, 180, 237, .26)', paddingTop: '1.1rem', marginTop: '1.25rem', marginBottom: '1.25rem' }}>
              <p className="penny-fans__eyebrow">CONTACT INFORMATION</p>
              <dl style={{ display: 'grid', gap: '.85rem', margin: '.75rem 0', fontSize: '.95rem', overflowWrap: 'anywhere' }}>
                <div>
                  <dt style={{ color: 'var(--pf-muted)', fontSize: '.8rem' }}>Birthday</dt>
                  <dd style={{ margin: '.15rem 0 0' }}><time dateTime="--10-31">10/31</time></dd>
                </div>
                <div>
                  <dt style={{ color: 'var(--pf-muted)', fontSize: '.8rem' }}>Phone</dt>
                  <dd style={{ margin: '.15rem 0 0' }}>
                    <details>
                      <summary style={{ cursor: 'pointer', fontWeight: 800, color: '#ffb6e5', padding: '.25rem 0' }}>(402) 915-0789</summary>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem 1.25rem', padding: '.4rem 0' }}>
                        <a href="tel:+14029150789">Call Penny</a>
                        <a href={pennySmsHref()}>Text Penny</a>
                      </div>
                    </details>
                  </dd>
                </div>
                <div>
                  <dt style={{ color: 'var(--pf-muted)', fontSize: '.8rem' }}>Email</dt>
                  <dd style={{ margin: '.15rem 0 0' }}><a href={pennyWebsiteMailto("Hi Penny,\r\n\r\nI found you through Penny After Hours and wanted to get in touch.\r\n\r\n")}>Penny@WildCardDEV.com</a></dd>
                </div>
                <div>
                  <dt style={{ color: 'var(--pf-muted)', fontSize: '.8rem' }}>Website</dt>
                  <dd style={{ margin: '.15rem 0 0' }}><a href="https://www.wildcarddev.com/">www.wildcarddev.com</a></dd>
                </div>
              </dl>
            </section>
            <a href="https://party.wildcarddev.com/">Explore WildCard Party →</a>
          </section>
        )}

        {activeMedia !== null && (
          <PennyMediaViewer
            key={activeMedia.kind}
            kind={activeMedia.kind}
            items={activeMedia.kind === 'photo' ? PHOTOS : VIDEOS}
            initialIndex={activeMedia.index}
            onClose={() => setActiveMedia(null)}
          />
        )}

        <details className="penny-fans__classic-archive" onToggle={(event) => setShowClassicCards(event.currentTarget.open)}>
          <summary>♠ Explore Penny's Classic Cards</summary>
          {showClassicCards && <PennyClassicCards />}
        </details>

        <nav className="penny-fans__bottom-nav" aria-label="After Hours main navigation">
          {BOTTOM_NAV.map((item) => item.id === 'messages' ? (
            <a key={item.id} href="https://party.wildcarddev.com/?app=messenger" target="_blank" rel="noopener noreferrer" aria-label="Messages: open WildCard Messenger">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={item.path} />
              </svg>
              <span>{item.label}</span>
            </a>
          ) : (
            <button
              type="button"
              key={item.id}
              aria-current={bottomPage === item.id || (!bottomPage && (tab === 'about' ? item.id === 'profile' : item.id === 'home')) ? 'page' : undefined}
              onClick={() => selectBottomPage(item.id)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={item.path} />
              </svg>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <dialog ref={bottomDialogRef} className="penny-fans__bottom-dialog" aria-labelledby="penny-bottom-title" onClose={() => setBottomPage(null)} onClick={(event) => { if (event.target === event.currentTarget) setBottomPage(null); }}>
          {bottomPage && (
            <>
              <div className="penny-fans__reading-wallpaper" aria-hidden="true">
                <ViewportVideo src="/static/penny_suggested_reading_bg.mp4"
                  poster="/static/penny_suggested_reading_bg.webp"
                  viewportRef={bottomDialogRef} budgeted respectReducedMotion loop />
              </div>
              <div className="penny-fans__reading-content">
              <header>
                <h2 id="penny-bottom-title">Penny's Suggested Reading</h2>
                <button type="button" onClick={() => setBottomPage(null)} aria-label="Close">×</button>
              </header>
              <p>A little mystery, a little midnight reading. Free classics from Project Gutenberg.</p>
              <ul className="penny-fans__reading-list">
                <li><a href="https://www.gutenberg.org/ebooks/43548" target="_blank" rel="noopener noreferrer">The Illustrated Key to the Tarot</a><small>Arthur Edward Waite</small></li>
                <li><a href="https://www.gutenberg.org/ebooks/84" target="_blank" rel="noopener noreferrer">Frankenstein</a><small>Mary Shelley</small></li>
                <li><a href="https://www.gutenberg.org/ebooks/345" target="_blank" rel="noopener noreferrer">Dracula</a><small>Bram Stoker</small></li>
              </ul>
              <details className="penny-fans__reading-collection">
                <summary>Robert Greene Collection (8 books)</summary>
                <p>Power, strategy, human nature and self-mastery. Official publisher links.</p>
                <ul className="penny-fans__reading-list">
                  <li><a href="https://www.penguinrandomhouse.com/books/330912/the-48-laws-of-power-by-robert-greene/9781101042458/" target="_blank" rel="noopener noreferrer">The 48 Laws of Power</a></li>
                  <li><a href="https://www.penguinrandomhouse.com/books/286423/the-art-of-seduction-by-robert-greene/9780142001196/" target="_blank" rel="noopener noreferrer">The Art of Seduction</a></li>
                  <li><a href="https://www.penguinrandomhouse.com/books/291190/the-33-strategies-of-war-by-robert-greene/9780670034574/" target="_blank" rel="noopener noreferrer">The 33 Strategies of War</a></li>
                  <li><a href="https://profilebooks.com/work/the-50th-law/" target="_blank" rel="noopener noreferrer">The 50th Law</a><small>With 50 Cent</small></li>
                  <li><a href="https://www.penguinrandomhouse.com/books/302099/mastery-by-robert-greene/" target="_blank" rel="noopener noreferrer">Mastery</a></li>
                  <li><a href="https://www.penguinrandomhouse.com/books/317474/the-laws-of-human-nature-by-robert-greene/" target="_blank" rel="noopener noreferrer">The Laws of Human Nature</a></li>
                  <li><a href="https://www.penguinrandomhouse.com/books/673666/the-daily-laws-by-robert-greene/" target="_blank" rel="noopener noreferrer">The Daily Laws</a></li>
                  <li><a href="https://www.penguinrandomhouse.com/books/634294/the-law-of-the-sublime-by-robert-greene/" target="_blank" rel="noopener noreferrer">The Law of the Sublime</a></li>
                </ul>
              </details>
              <details className="penny-fans__reading-collection">
                <summary>The Gray Man Series (15 novels + upcoming)</summary>
                <p>Court Gentry thrillers by Mark Greaney, in publication order.</p>
                <ol className="penny-fans__reading-list">
                  <li>The Gray Man</li>
                  <li>On Target</li>
                  <li>Ballistic</li>
                  <li>Dead Eye</li>
                  <li>Back Blast</li>
                  <li>Gunmetal Gray</li>
                  <li>Agent in Place</li>
                  <li>Mission Critical</li>
                  <li>One Minute Out</li>
                  <li>Relentless</li>
                  <li>Sierra Six</li>
                  <li>Burner</li>
                  <li>The Chaos Agent</li>
                  <li>Midnight Black</li>
                  <li>The Hard Line</li>
                  <li><a href="https://www.penguinrandomhouse.com/books/786220/dark-union-by-mark-greaney/" target="_blank" rel="noopener noreferrer">Dark Union</a><small>Upcoming: February 16, 2027</small></li>
                </ol>
                <p><a href="https://www.penguinrandomhouse.com/series/AYX/gray-man/" target="_blank" rel="noopener noreferrer">Explore the complete series at the publisher</a></p>
              </details>
              <details className="penny-fans__reading-collection">
                <summary>Dragonlance Legends (3 novels)</summary>
                <p>The owner's favorite trilogy. Margaret Weis and Tracy Hickman follow Raistlin and Caramon Majere through a tale of magic, ambition and brotherhood.</p>
                <ol className="penny-fans__reading-list">
                  <li>Time of the Twins</li>
                  <li>War of the Twins</li>
                  <li>Test of the Twins</li>
                </ol>
                <p><a href="https://www.penguinrandomhouse.com/books/804621/dragonlance-legends-by-margaret-weis-and-tracy-hickman/" target="_blank" rel="noopener noreferrer">Collected trilogy - official publisher</a></p>
                <p><a href="https://dragonlancenexus.com/recommended-dragonlance-reading-list/" target="_blank" rel="noopener noreferrer">Explore the wider Dragonlance saga - recommended reading order</a></p>
              </details>
              <button type="button" onClick={() => setBottomPage(null)}>Back</button>
              </div>
            </>
          )}
        </dialog>

        <AskPenny />

        <footer className="penny-fans__footer">
          <div className="penny-fans__footer-signature">
            <img
              src="/static/Penny.gif"
              alt="Penny's original animated avatar"
              width="40"
              height="40"
              loading="lazy"
            />
            <strong>WILDCARD DEV / AFTER HOURS</strong>
          </div>
          <span>An original WildCard DEV experience, independent of OnlyFans. Free to browse; tips are optional.</span>
          <a href="/">Return to WildCard DEV</a>
        </footer>
      </div>
    </main>
  );
}
