import { useEffect, useRef, useState } from 'react';
import { pennyPrivateMedia } from './privateMediaUrl.js';
import { useManagedContent, managedAsset } from './ManagedCreatorContent.jsx';
const KANDY_FRIEND_COVER = '/static/friends/kandy-friend-cover.mp4';
const KANDY_FRIEND_AVATAR = '/static/friends/kandy-friend-avatar.mp4';

const ASHLEY_FRIEND_VIDEO = pennyPrivateMedia('ashley-friend-loop.mp4');
const SNOW_BIRD_FRIEND_VIDEO = pennyPrivateMedia('snow-bird-friend-loop.mp4');

export const ERICA_CREATOR_FRIEND = {
  name: 'Erica', initial: 'E', url: '/erica/after-hours', platform: 'WildCard DEV',
  image: '/static/EricaDirectorIT.webp', managedArea: 'erica',
};

export const LUCY_CREATOR_FRIEND = {
  name: 'Lucy', initial: 'L', url: '/lucy/after-hours', platform: 'WildCard DEV',
  image: '/static/LucyAthleticDirector.webp',
  videos: { cover: '/static/friends/lucy-friend-cover.mp4', avatar: '/static/friends/lucy-friend-avatar.mp4' },
};

export const FRIENDS = [
  { name: 'Kandy', initial: 'K', url: '/kandy/after-hours', platform: 'WildCard DEV', image: '/static/KandyOnlyFans2.jpg', videos: { cover: KANDY_FRIEND_COVER, avatar: KANDY_FRIEND_AVATAR } },
  { name: 'Ashley', initial: 'A', url: '/ashley/after-hours', platform: 'WildCard DEV', image: '/static/AshleyPenthouseMemory.webp', videos: { cover: ASHLEY_FRIEND_VIDEO, avatar: ASHLEY_FRIEND_VIDEO, avatarOffset: 10 } },
  ERICA_CREATOR_FRIEND,
  LUCY_CREATOR_FRIEND,
  { name: 'Beth', initial: 'B', url: '/beth/after-hours', platform: 'WildCard DEV' },
  { name: 'Jenna', initial: 'J', url: '/jenna/after-hours', platform: 'WildCard DEV' },
  { name: 'Annie', initial: 'A', url: '/annie/after-hours', platform: 'WildCard DEV' },
  { name: 'Ling', initial: 'L', url: '/ling/after-hours', platform: 'WildCard DEV' },
  { name: 'Jenn', initial: 'J', url: '/jenn/after-hours', platform: 'WildCard DEV', image: '/static/JennArtGalleryIntroPoster.webp' },
  { name: 'Mia Brookes', initial: 'M', handle: '@miabrookestv', videos: { cover: '/static/friends/mia-cover.mp4', avatar: '/static/friends/mia-avatar.mp4' }, slideshow: { src: '/static/friends/mia-slides.webp', frames: 6 }, url: 'https://onlyfans.com/itsmiabrookes?rec=603551670' },
  { name: 'Brooke', initial: 'B', handle: '@brookeshowsxx', slideshow: { src: '/static/friends/brooke-slides.webp', frames: 5 }, url: 'https://onlyfans.com/brookeshowsxx?rec=603551670' },
  { name: 'Aisha Moon', initial: 'A', handle: '@aaaisha_moon', slideshow: { src: '/static/friends/aisha-moon-slides.webp', frames: 8 }, url: 'https://onlyfans.com/aaaisha_moon?rec=603551670' },
  { name: 'Angel Jessy', initial: 'A', handle: '@angel.jessyy', slideshow: { src: '/static/friends/angel-jessy-slides.webp', frames: 9 }, url: 'https://onlyfans.com/angel.jessyy?rec=603551670' },
  { name: 'Lacie Heart', initial: 'L', handle: '@lacieheartvip', slideshow: { src: '/static/friends/lacie-heart-slides.webp', frames: 10 }, url: 'https://onlyfans.com/lacieheartvip?rec=603551670' },
  { name: 'Snow Bird', initial: 'S', handle: '@snugglbuggx', videos: { cover: SNOW_BIRD_FRIEND_VIDEO, avatar: SNOW_BIRD_FRIEND_VIDEO, avatarOffset: 7.5 }, slideshow: { src: '/static/friends/snow-bird-slides.webp', frames: 7 }, accent: 'snow-bird', url: 'https://onlyfans.com/snugglbuggx?rec=603551670' },
  { name: 'Goon Goddess', initial: 'G', handle: '@hotnweird', slideshow: { src: '/static/goon-goddess-slides.avif', frames: 9, avatarFrames: true }, url: 'https://onlyfans.com/hotnweird?rec=603551670' },
  { name: 'Evemarie', initial: 'E', handle: '@evamarieee', slideshow: { src: '/static/friends/evemarie-slides.webp', frames: 8, avatarFrames: true }, url: 'https://onlyfans.com/evamarieee?rec=603551670' },
  { name: 'Karley Stokes', initial: 'K', handle: '@karleystokes', slideshow: { src: '/static/friends/karley-stokes-slides.webp', frames: 8, avatarFrames: true }, url: 'https://onlyfans.com/karleystokes?rec=603551670' },
  { name: 'Annabella Ivy', initial: 'A', handle: '@annabellaivy', url: 'https://onlyfans.com/annabellaivy?rec=603551670', slideshow: { src: '/static/annabella-ivy-slides.webp', frames: 9, avatarFrames: true } },
  { name: 'LALA', initial: 'L', handle: '@laurencorazza', url: 'https://onlyfans.com/laurencorazza?rec=603551670', slideshow: { src: '/static/lala-slides.webp', frames: 8, avatarFrames: true } },
];

export const EXTERNAL_FRIENDS = FRIENDS.filter(friend => !friend.platform);

const FRIEND_SLIDESHOW_INTERVAL_MS = 6000;

// Load and play only on screen; leave the existing slideshow underneath as fallback.
function FriendLoop({ src, cardRef, ready, setReady, avatar = false, offset = 0 }) {
  const videoRef = useRef(null);
  useEffect(() => {
    const video = videoRef.current;
    const card = cardRef.current || video?.closest('a');
    if (!src || !video || !card) return undefined;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let failed = false;
    let positioned = offset <= 0;
    let observer;
    let disposed = false;
    const eligible = () => !disposed && visible && !document.hidden && !motion.matches && !failed;
    const play = () => {
      if (!eligible() || !positioned || video.seeking) return;
      video.defaultMuted = true;
      video.muted = true;
      try { video.play()?.catch?.(() => {}); } catch { /* Keep fallback. */ }
    };
    const position = () => {
      if (!positioned && video.readyState >= 1) {
        const duration = video.duration;
        if (!Number.isFinite(duration) || duration <= 0) return;
        positioned = true;
        video.currentTime = offset % duration;
      }
      play();
    };
    const sync = () => {
      if (!eligible()) {
        video.autoplay = false;
        video.pause();
        if (motion.matches) setReady(false);
        return;
      }
      video.defaultMuted = true;
      video.muted = true;
      video.setAttribute('muted', '');
      video.autoplay = offset <= 0;
      if (video.getAttribute('src') !== src) {
        video.setAttribute('src', src);
        video.load();
      }
      position();
    };
    const onError = () => { failed = true; setReady(false); };
    const onPlaying = () => { if (eligible() && positioned && !video.seeking) setReady(true); };
    video.addEventListener('error', onError);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('loadedmetadata', position);
    video.addEventListener('canplay', play);
    video.addEventListener('seeked', play);
    document.addEventListener('visibilitychange', sync);
    if (motion.addEventListener) motion.addEventListener('change', sync);
    else motion.addListener?.(sync);
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      }, { threshold: 0.05 });
      observer.observe(card);
    } else { visible = true; sync(); }
    return () => {
      disposed = true;
      observer?.disconnect();
      document.removeEventListener('visibilitychange', sync);
      if (motion.removeEventListener) motion.removeEventListener('change', sync);
      else motion.removeListener?.(sync);
      video.removeEventListener('error', onError);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('loadedmetadata', position);
      video.removeEventListener('canplay', play);
      video.removeEventListener('seeked', play);
      video.autoplay = false;
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [src, cardRef, setReady, offset]);
  return <video ref={videoRef} muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true"
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: avatar ? 'center 20%' : 'center', pointerEvents: 'none', opacity: ready ? 1 : 0, zIndex: avatar ? 2 : 0 }} />;
}

// A featured friend's cover advances in order and the avatar shuffles independently.
export function PennyFriendCard({ friend }) {
  return friend.managedArea
    ? <ManagedFriendCard friend={friend} />
    : <FriendCard friend={friend} />;
}

// Only member cards request managed artwork, and only after entering the viewport.
// The existing area-scoped endpoint and managedAsset lock checks remain authoritative.
function ManagedFriendCard({ friend }) {
  const cardRef = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!cardRef.current) return;
    if (!('IntersectionObserver' in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.05 });
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);
  const data = useManagedContent(friend.managedArea, 0, visible);
  const cover = managedAsset(data, 'coverVideoId');
  const banner = managedAsset(data, 'bannerId');
  const avatar = managedAsset(data, 'avatarId');
  const videoSrc = item => ['video/mp4', 'video/webm'].includes(item?.type) ? item.src : null;
  const imageSrc = item => item?.type?.startsWith('image/') ? item.src : null;
  const videos = {
    cover: videoSrc(cover) || friend.videos?.cover,
    avatar: videoSrc(avatar) || (imageSrc(avatar) ? null : friend.videos?.avatar),
  };
  return <FriendCard cardRef={cardRef} friend={{ ...friend, videos,
    image: imageSrc(banner) || friend.image,
    avatarImage: imageSrc(avatar) || friend.avatarImage }} />;
}

function FriendCard({ friend, cardRef: suppliedRef }) {
  const slideshow = friend.slideshow || null;
  const frames = slideshow?.frames ?? 0;
  const sheetFrames = slideshow?.avatarFrames ? frames * 2 : frames;
  const isFeatured = frames > 1;
  const hasVideo = Boolean(friend.managedArea || friend.videos?.cover || friend.videos?.avatar);
  const localRef = useRef(null);
  const cardRef = suppliedRef || localRef;
  const avatarImage = friend.avatarImage === undefined ? friend.image : friend.avatarImage;
  const Card = friend.current ? 'div' : 'a';
  const visibleRef = useRef(true);
  const [coverReady, setCoverReady] = useState(false);
  const [avatarReady, setAvatarReady] = useState(false);
  useEffect(() => { setCoverReady(false); }, [friend.videos?.cover]);
  useEffect(() => { setAvatarReady(false); }, [friend.videos?.avatar]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [avatarIndex, setAvatarIndex] = useState(() =>
    isFeatured ? 1 + Math.floor(Math.random() * (frames - 1)) : 0
  );

  useEffect(() => {
    if (!isFeatured || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let observer;
    if ('IntersectionObserver' in window && cardRef.current) {
      observer = new IntersectionObserver(([entry]) => {
        visibleRef.current = entry.isIntersecting;
      }, { threshold: 0.05 });
      observer.observe(cardRef.current);
    }

    const timer = window.setInterval(() => {
      if (!visibleRef.current || document.hidden) return;
      setCoverIndex((current) => (current + 1) % frames);
      setAvatarIndex((current) => {
        const next = Math.floor(Math.random() * (frames - 1));
        return next >= current ? next + 1 : next;
      });
    }, FRIEND_SLIDESHOW_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
      observer?.disconnect();
    };
  }, [isFeatured, frames]);

  const sheetPosition = (index, avatar = false) => ({
    '--penny-friend-slide-x': (((index + (avatar && slideshow.avatarFrames ? frames : 0)) * 100) / (sheetFrames - 1)) + '%',
    '--penny-friend-slide-src': 'url("' + slideshow.src + '")',
    '--penny-friend-slide-scale': (sheetFrames * 100) + '%',
  });

  return (
    <Card
      ref={cardRef}
      className={'penny-fans__friend-card' + (isFeatured || hasVideo ? ' penny-fans__friend-card--featured' : '') + (friend.accent === 'snow-bird' ? ' penny-fans__friend-card--snow-bird' : '')}
      href={friend.current ? undefined : friend.url}
      target={friend.platform ? undefined : '_blank'}
      rel={friend.platform ? undefined : 'noopener noreferrer'}
      aria-current={friend.current ? 'page' : undefined}
      role={friend.current ? 'group' : undefined}
      aria-label={friend.current ? friend.name + ' — current profile' : 'Visit ' + friend.name + ' on ' + (friend.platform || 'OnlyFans') + (friend.platform ? '' : ', opens in a new tab')}
    >
      {friend.videos?.cover && <FriendLoop src={friend.videos.cover} cardRef={cardRef} ready={coverReady} setReady={setCoverReady} />}
      <span className="penny-fans__friend-cover" aria-hidden="true" style={coverReady ? { background: 'transparent' } : undefined}>
        {coverReady ? null : isFeatured ? (
          <span className="penny-fans__featured-cover-slide" style={sheetPosition(coverIndex)} />
        ) : friend.image && <img key={friend.image} src={friend.image} alt="" loading="lazy" decoding="async" onError={event => { event.currentTarget.style.display = "none" }} />}
        {(!friend.panel || friend.current) && <span className="penny-fans__friend-platform">{friend.current ? 'Current profile' : friend.platform || 'OnlyFans'}</span>}
      </span>
      <span className="penny-fans__friend-avatar" aria-hidden="true">
        {isFeatured ? (
          <><span className="penny-fans__friend-initial-fallback">{friend.initial}</span><span className="penny-fans__featured-avatar-slide" style={sheetPosition(avatarIndex, true)} /></>
        ) : avatarImage ? <><span className="penny-fans__friend-initial-fallback">{friend.initial}</span><img key={avatarImage} src={avatarImage} alt="" loading="lazy" decoding="async" onError={event => { event.currentTarget.style.display = "none" }} /></> : friend.initial}
        {friend.videos?.avatar && <FriendLoop src={friend.videos.avatar} cardRef={cardRef} ready={avatarReady} setReady={setAvatarReady} offset={friend.videos.avatarOffset || 0} avatar />}
      </span>
      <span className="penny-fans__friend-name" style={coverReady && !friend.panel ? { position: 'relative', zIndex: 1, background: 'linear-gradient(transparent, rgba(19,8,29,.9))', marginTop: 'auto' } : undefined}>
        <strong>{friend.name}</strong>
        <small>{friend.headline || friend.handle || (friend.platform || 'OnlyFans')}</small>
      </span>
    </Card>
  );
}
