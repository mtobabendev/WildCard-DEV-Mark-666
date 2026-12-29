import CreatorVipLink from './CreatorVipLink.jsx'
import {CreatorLiveLink} from './CreatorLiveStatus.jsx'
import CreatorDiscover from './CreatorDiscover.jsx'
import CreatorActivity,{CreatorMessages} from './CreatorActivity.jsx'
import {CreatorFeedTools,CreatorSaveButton} from './CreatorFeedTools.jsx'
import {filterCreatorPosts,matchesCreatorPost,matchesBuiltinCreatorPost} from '../creator-feed-state.js'
import './CreatorAfterHoursFeed.css'
import CreatorSubscriptionControls, {CreatorInboxIndicator} from './CreatorSubscriptionControls.jsx'
import PennyFirstPost,{PENNY_FIRST_POST} from './PennyFirstPost.jsx'
import PennySharedReelPost,{PENNY_SHARED_REEL} from './PennySharedReelPost.jsx'
import OctoberMagazine from './OctoberMagazine.jsx';
import TarotChamber from './TarotChamber.jsx';
import { PENNY_CONTACT_HREF } from './penny-contact-email.js';
import { pennyPrivateMedia } from './privateMediaUrl.js';
import { useCallback, useEffect, useRef, useState } from 'react'
import { PANEL_IMAGES } from './PennyAfterHoursSpinner.jsx'
import ViewportVideo from './ViewportVideo.jsx'
import PennyContactCard from './PennyContactCard.jsx'
import GalleryLoopVideo from './GalleryLoopVideo.jsx'
import PennyAfterHoursSpinner from './PennyAfterHoursSpinner.jsx'
import PennyThoughtBubble from './PennyThoughtBubble.jsx'
import AskPenny from './AskPenny.jsx'
import { EXTERNAL_FRIENDS, PennyFriendCard } from './PennyFriends.jsx'
import CreatorCarousel from './CreatorCarousel.jsx'
import { PennyAfterHoursBio, PennyAfterHoursMoreInfo } from './PennyAfterHoursIntro.jsx'
import PennyPrivateCollections from './PennyPrivateCollections.jsx'
import PennyCoverCount from './PennyCoverCount.jsx'
import PennySpotlightRow from './PennySpotlightRow.jsx'
import PennyProfileActions from './PennyProfileActions.jsx'
import CreatorMenu from './CreatorMenu.jsx'
import PennySocialPills from './PennySocialPills.jsx'
import NursePennyEasterEgg from './NursePennyEasterEgg.jsx'
import SeatAnimationPair, { SEAT_COMPANION } from './SeatAnimationPair.jsx'
import './AfterHoursDesktop.css'
import PennyOfficeStaff from './PennyOfficeStaff.jsx';
import {useManagedContent,ManagedCover,ManagedPosts,ManagedProfileVideo,managedAsset,builtinOverride,builtinVisible,builtinCopy,BuiltinBody,BuiltinMedia,BuiltinLink} from './ManagedCreatorContent.jsx'

const MESSENGER = 'https://party.wildcarddev.com/?app=messenger'
const SQUARE = 'https://square.link/u/YnAVr8ht'
const PROFILE_KEY = 'wildcard:afterhours:desktop-saves:v1'

const PHOTOS = [
  ...PANEL_IMAGES.map(({ number, src }) => ({
    id: 'portrait-' + number, title: 'Penny portrait ' + String(number).padStart(2, '0'),
    src, type: 'photo', alt: 'Penny After Hours portrait ' + number,
  })),
  { id: 'cover', title: 'After Hours cover reveal', type: 'photo',
    src: pennyPrivateMedia('PennyOnlyFansBanner.jpg'), alt: 'Penny After Hours cover artwork' },
  { id: 'nurse', title: 'Nurse Morningstar character reveal', type: 'photo',
    src: '/static/NursePennyPortrait.jpg', alt: 'Penny as fictional Nurse Morningstar' },
]

const VIDEOS = [
  { id: 'velvet', title: 'Patch Notes: Velvet Mode', type: 'video',
    src: pennyPrivateMedia('PennyAfterHoursPatchNotes.webm'), poster: pennyPrivateMedia('PennyAfterHoursPatchNotes.webp') },
  { id: 'seat', title: 'A seat at the table', type: 'video',
    src: '/static/PennySeatAtTheTable.webm', poster: pennyPrivateMedia('penny-after-hours-cover.webp') },
  { id: 'letter', title: 'A note from Penny', type: 'video',
    src: pennyPrivateMedia('AnimePenny.webm'), poster: pennyPrivateMedia('PennyOnlyFansBanner.jpg') },
  { id: 'seat-companion', title: 'A seat at the table — companion', type: 'video', src: SEAT_COMPANION },
]
const MEDIA = [...PHOTOS, ...VIDEOS]
const BUILTIN_KEYS={'nurse-post':'nurse','velvet-post':'velvet','cover-post':'cover','seat-post':'throne','vault-post':'vault','letter-post':'letter'}
const POSTS = [
  { id: 'nurse-post', title: 'Paging Nurse Morningstar ♠', date: 'Character reveal',
    copy: 'The lab coat is pressed, the clipboard is ready, and the paperwork has been warned. A fictional WildCard DEV character portrait, not a medical service.',
    media: PHOTOS.find(item => item.id === 'nurse') },
  { id: 'velvet-post', title: 'Patch Notes: Velvet Mode v1.0 ♠', date: 'Creator video',
    copy: 'Some features deserve a proper release. Others deserve the lights turned down first. Press play. The code is clean. 💋',
    media: VIDEOS[0] },
  { id: 'cover-post', title: 'A little more Penny after dark', date: 'Cover reveal',
    copy: 'The velvet curtain rises. The Queen of Spades is officially in residence. Welcome to my After Hours corner.',
    media: PHOTOS.find(item => item.id === 'cover') },
  { id: 'seat-post', title: 'A seat at the table', date: 'Creator video',
    copy: 'Behind the scenes of WildCard DEV: violet light, velvet, and a front-row seat to the next build.',
    media: VIDEOS[1] },
  { id: 'vault-post', title: "The Velvet Vault", date: 'Creator spotlight', copy: "Every queen needs her circle. A little beauty, a little attitude, and friends who know how to make an entrance. ♠", media: {id:'vault',title:"The Velvet Vault",type:'photo',src:'/static/KandyOnlyFans2.jpg',alt:'Creator spotlight'} },
  { id: 'letter-post', title: 'A note from Penny', date: 'Creator video',
    copy: 'Come for the digital glamour. Stay for the stories and creative experiments.',
    media: VIDEOS[2] },
]

function safeReadSaves() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PROFILE_KEY) || '[]')
    return Array.isArray(saved) ? saved.filter(item => typeof item === 'string').slice(0, 100) : []
  } catch { return [] }
}

function useSavedItems() {
  const [saved, setSaved] = useState(safeReadSaves)
  const toggle = (id) => setSaved(previous => {
    const next = previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]
    try { window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next)) } catch { /* browsing still works */ }
    return next
  })
  return [saved, toggle]
}

function DesktopPostVideo({ item, onOpen }) {
  const [paused, setPaused] = useState(false)

  return <div className="ah-desktop__post-video-wrap">
    <ViewportVideo active={!paused} loop budgeted respectReducedMotion
      poster={item.poster} src={item.src} aria-label={item.title} />
    <div className="ah-desktop__post-video-actions">
      <button type="button" onClick={() => { setPaused(true); onOpen(item) }}
        aria-label={'Enlarge ' + item.title + ' video'} title="Enlarge video">↗</button>
      <button type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused}
        aria-label={(paused ? 'Play ' : 'Pause ') + item.title + ' video'}
        title={paused ? 'Play' : 'Pause'}>👀</button>
    </div>
  </div>
}

function MediaPreview({ item, onOpen }) {
  return <button className="ah-desktop__media-tile" type="button"
    onClick={() => onOpen(item)} aria-label={'Open ' + item.title}>
    <img src={item.poster || item.src} alt="" loading="lazy" decoding="async" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = "/static/penny-roleplay-poster.webp" }} />
    <span className="ah-desktop__media-label">{item.type === 'video' ? '▶ VIDEO' : '▣ PHOTO'}</span>
    <strong>{item.title}</strong>
  </button>
}

export default function AfterHoursDesktop({feed}) {
  const managed = useManagedContent('penny')
  const avatarAsset=managedAsset(managed,'avatarId')
  const [tab, setTab] = useState('posts')
  const [mediaType, setMediaType] = useState('all')
  const {query,setQuery}=feed
  const [layout, setLayout] = useState('grid')
  const [showInfo, setShowInfo] = useState(false)
  const [coverPaused, setCoverPaused] = useState(false)
  const [coverUnavailable, setCoverUnavailable] = useState(false)
  const coverFailed = useCallback(() => setCoverUnavailable(true), [])
  const [avatarExpanded, setAvatarExpanded] = useState(false)
  const [avatarPaused, setAvatarPaused] = useState(false)
  const [avatarRetry, setAvatarRetry] = useState(0)
  const avatarFailed = useCallback(() => setAvatarPaused(true), [])
  const [selected, setSelected] = useState(null)
  const [status, setStatus] = useState('')
  const [saved, toggleSaved] = useSavedItems()
  const modalRef = useRef(null)
  const friendsRef = useRef(null)

  useEffect(() => {
    document.title = 'Penny After Hours | WildCard DEV'
  }, [])

  useEffect(() => {
    const modal = modalRef.current
    if (!modal) return
    if (selected && !modal.open) modal.showModal()
    if (!selected && modal.open) modal.close()
  }, [selected])


  useEffect(() => {
    const row = friendsRef.current;
    if (!row) return undefined;
    // React's delegated wheel listener may be passive. A native non-passive
    // listener prevents page scrolling only while this horizontal row can move.
    const wheel = event => {
      if (event.ctrlKey || event.metaKey) return;
      const limit = Math.max(0, row.scrollWidth - row.clientWidth);
      if (!limit) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? row.clientWidth : 1;
      const delta = (Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX) * unit;
      if (!delta) return;
      const next = Math.max(0, Math.min(limit, row.scrollLeft + delta));
      if (Math.abs(next - row.scrollLeft) < 0.5) return; // Let the page scroll at the ends.
      event.preventDefault();
      row.scrollLeft = next;
    };
    row.addEventListener('wheel', wheel, { passive: false });
    return () => row.removeEventListener('wheel', wheel);
  }, []);

  const term = query.trim().toLowerCase()
  const matches = (value) => !term || value.toLowerCase().includes(term)
  const selectedFilter=tab==='saved'?'saved':feed.filter
  const posts=POSTS.filter(post=>matchesBuiltinCreatorPost(managed,BUILTIN_KEYS[post.id],{...post,copy:post.copy+' '+post.date},post.id==='nurse-post'||post.media.type==='video'?'videos':'photos',selectedFilter,feed.saved,query)).map(post=>builtinCopy(managed,BUILTIN_KEYS[post.id],post))
  const visibleManaged=filterCreatorPosts(managed,selectedFilter,feed.saved,query)
  const firstVisible=matchesCreatorPost(PENNY_FIRST_POST,'videos',selectedFilter,feed.saved,query)
  const sharedVisible=matchesCreatorPost(PENNY_SHARED_REEL,'videos',selectedFilter,feed.saved,query)
  const savePost=(id,title)=><footer className="creator-feed__actions"><CreatorSaveButton title={title} saved={feed.saved.includes(id)} onToggle={()=>feed.toggle(id)}/></footer>
  const media = MEDIA.filter(item => (tab === 'photos' ? item.type === 'photo' : tab === 'videos' ? item.type === 'video' : (mediaType === 'all' || item.type === mediaType)))
    .filter(item => matches(item.title))
    .filter(item => tab !== 'saved' || saved.includes('media:' + item.id))
  const selectedIndex = selected ? MEDIA.findIndex(item => item.id === selected.id) : -1
  const goMedia = (direction) => {
    if (selectedIndex === -1) return
    setSelected(MEDIA[(selectedIndex + direction + MEDIA.length) % MEDIA.length])
  }

  const chooseTab = (next) => { setTab(next); feed.reset(); setStatus('') }
  const goHome=()=>{chooseTab('posts');requestAnimationFrame(()=>document.getElementById('penny-after-sections')?.scrollIntoView({block:'start'}))}

  return <div className="ah-desktop" data-creator-afterhours="true">
    <aside className="ah-desktop__left" aria-label="WildCard navigation">
      <a className="ah-desktop__logo" href="/">♠ <span>WILDCARD DEV</span></a>
      <nav className="ah-desktop__main-nav">
        <button type="button" onClick={goHome}>⌂ <span>Home</span></button>
        <CreatorDiscover area="penny" desktop/>
        <CreatorActivity desktop/><CreatorMessages desktop/>
        <CreatorMenu area="penny" name="Penny" desktop tab={tab}
          onHome={goHome} onProfile={()=>chooseTab('about')} onVault={()=>chooseTab('photos')} onReels={()=>chooseTab('videos')}
          extras={[{label:'Saved items',action:()=>chooseTab('saved')},{label:'Subscriptions',action:()=>chooseTab('subscription')}]}/>
      </nav>
      <p className="ah-desktop__smallprint">Original WildCard DEV creator experience.</p>
    </aside>

    <main className="ah-desktop__center">
      <div className="ah-desktop__sticky"><a href="/" aria-label="Back to WildCard home">←</a>
        <div><strong>Penny Bella Morningstar ♠</strong><small>{POSTS.length} published previews · {MEDIA.length} media</small></div>
      </div>
      <section className="ah-desktop__cover" aria-label="Penny After Hours profile header">
        <PennyCoverCount />
        <ManagedCover data={managed} className="ah-desktop__cover-video" ignoredVideoId="b478f834-2cd2-4a8c-a544-f19445acce65" fallbackPoster="/static/PennyOFFun-poster.webp"><>{coverUnavailable ? <img className="ah-desktop__cover-video" src="/static/PennyOFFun-poster.webp" alt="Penny cover artwork" /> : <ViewportVideo className="ah-desktop__cover-video" src="/static/PennyOFFun.mp4"
          poster="/static/PennyOFFun-poster.webp" width={512} height={576}
          active={!coverPaused} respectReducedMotion loop onPlaybackFailure={coverFailed} aria-hidden="true" />}
        <button className="ah-desktop__cover-pause" type="button" onClick={() => { if (coverUnavailable) { setCoverUnavailable(false); setCoverPaused(false) } else setCoverPaused(v => !v) }}
          aria-label={coverUnavailable ? 'Retry cover animation' : coverPaused ? 'Play cover animation' : 'Pause cover animation'} aria-pressed={coverPaused || coverUnavailable}>
          <span aria-hidden="true">😈</span></button></></ManagedCover>
      </section>

      <section className="ah-desktop__identity">
        <div className={'ah-desktop__identity-top' + (avatarExpanded ? ' is-avatar-expanded' : '')}>
          <button className={'ah-desktop__avatar' + (avatarExpanded ? ' ah-desktop__avatar--expanded' : '')}
            type="button" onClick={() => setAvatarExpanded(value => !value)}
            aria-pressed={avatarExpanded}
            aria-label={avatarExpanded ? 'Reduce Penny profile video to normal size' : 'Enlarge Penny profile video'}
            title={avatarExpanded ? 'Click to shrink' : 'Click to enlarge'}>
            {avatarAsset?.type?.startsWith('image/') ? <img className="penny-fans__avatar" src={avatarAsset.src} alt="Penny profile artwork" /> : <ViewportVideo key={(avatarAsset?.id || 'legacy') + ':' + avatarRetry} onPlaybackFailure={avatarFailed} active={!avatarPaused && !selected} loop budgeted respectReducedMotion
              src={avatarAsset?.src||pennyPrivateMedia('PennyOnlyFanzProfile-web.webm')} poster="/static/NursePennyPortrait.jpg" aria-hidden="true" />}
          </button>
          {!avatarAsset?.type?.startsWith('image/')&&<button className="ah-desktop__avatar-pause" type="button"
            onClick={() => { if (avatarPaused) setAvatarRetry(value => value + 1); setAvatarPaused(value => !value); }}
            aria-label={avatarPaused ? 'Play Penny profile video' : 'Pause Penny profile video'}
            aria-pressed={avatarPaused}
            title={avatarPaused ? 'Play avatar video' : 'Pause avatar video'}>
            <span aria-hidden="true">👀</span>
          </button>}
          <PennyProfileActions />
        </div>
        <h1>Penny Bella Morningstar <span title="WildCard DEV creator">♠</span></h1>
             <CreatorInboxIndicator/><CreatorLiveLink area="penny"/><CreatorVipLink area="penny"/>
        <p className="ah-desktop__handle">@PennyAfterHours · DIGITAL MUSE · AFTER-HOURS HOST</p>
        <p className="ah-desktop__online">● Digital host online</p>
        <PennyAfterHoursBio />
        <button className="ah-desktop__text-button" type="button" aria-expanded={showInfo}
          onClick={() => setShowInfo(v => !v)}>{showInfo ? 'Less info ↑' : 'More info ↓'}</button>
        {showInfo && <div className="ah-desktop__more-info">
          <PennyAfterHoursMoreInfo />
          <PennyContactCard emailHref={PENNY_CONTACT_HREF} partyNewTab />
          <p><a href="https://pennytv.wildcarddev.com/" target="_blank" rel="noopener noreferrer">PennyVideos</a></p>
        </div>}
        <PennySocialPills />
      </section>

      <section className="ah-desktop__subscription" aria-label="Subscription details">
        <div><small>SUBSCRIPTION</small><strong>Free to explore</strong><span>No paid subscription or automatic renewal is enabled.</span><CreatorSubscriptionControls/></div>
        <button type="button" onClick={() => chooseTab('posts')}>Explore free posts</button>
      </section>
      <PennyAfterHoursSpinner managed={managed} />
         <TarotChamber host="penny" divinationTable budgetedBacks />

      <nav id="penny-after-sections" className="ah-desktop__tabs" aria-label="Content sections">
        <button type="button" aria-current={tab === 'posts' ? 'page' : undefined}
          onClick={() => chooseTab('posts')}>{POSTS.length} POSTS</button>
        <button type="button" aria-current={tab === 'photos' ? 'page' : undefined} onClick={() => chooseTab('photos')}>PHOTOS</button>
        <button type="button" aria-current={tab === 'videos' ? 'page' : undefined} onClick={() => chooseTab('videos')}>VIDEOS</button>
      </nav>
      {(tab === 'photos' || tab === 'videos' || tab === 'saved') && <div className="ah-desktop__content-tools">
        <label><span className="sr-only">Search creator content</span>
          <input value={query} onChange={event => setQuery(event.target.value)}
            type="search" placeholder="Search Penny's posts and media" /></label>
        {tab === 'saved' && <select aria-label="Filter media type" value={mediaType}
          onChange={event => setMediaType(event.target.value)}>
          <option value="all">All media</option><option value="photo">Photos</option><option value="video">Videos</option>
        </select>}
      </div>}

      {(tab === 'posts' || tab === 'saved') && <section className="ah-desktop__posts creator-feed" aria-label="Penny posts">
        {tab==='posts'?<CreatorFeedTools name="Penny" filter={feed.filter} onFilter={feed.setFilter} query={query} onQuery={setQuery}/>:<h2 className="creator-feed__empty">Saved posts</h2>}
        {firstVisible&&<PennyFirstPost desktop actions={savePost(PENNY_FIRST_POST.id,PENNY_FIRST_POST.title)}/>}
        {sharedVisible&&<PennySharedReelPost desktop actions={savePost(PENNY_SHARED_REEL.id,PENNY_SHARED_REEL.title)}/>}
        <ManagedPosts data={managed} posts={visibleManaged} name="Penny" compact avatar="/static/Penny.gif" saved={feed.saved} onToggleSaved={feed.toggle}/>
        {posts.map(post => <article className="ah-desktop__post" key={post.id}>
          <header><img src="/static/Penny.gif" alt="" loading="lazy" />
            <div><strong>Penny Bella Morningstar ♠</strong><small>{post.date}</small></div>
            <CreatorSaveButton title={post.title} saved={feed.saved.includes("builtin:"+BUILTIN_KEYS[post.id])} onToggle={()=>feed.toggle("builtin:"+BUILTIN_KEYS[post.id])}/>
          </header>
          {post.id === 'seat-post' && !['replace','none'].includes(builtinOverride(managed,BUILTIN_KEYS[post.id]).mediaMode) ? <SeatAnimationPair title={post.title} copy={post.copy} label="AFTER HOURS" original={post.media.src}
            onOpen={src => setSelected(VIDEOS.find(item => item.src === src))} /> : <>
          <h2>{post.title}</h2><p style={{whiteSpace:'pre-wrap'}}>{post.copy}</p>
          <BuiltinMedia data={managed} id={BUILTIN_KEYS[post.id]} title={post.title}>
          {post.id === 'nurse-post' ? <NursePennyEasterEgg className="ah-desktop__post-image" />
            : post.media.type === 'video' ? <DesktopPostVideo item={post.media} onOpen={setSelected} /> : <button type="button" className="ah-desktop__post-image"
            onClick={() => setSelected(post.media)} aria-label={'Enlarge ' + post.media.title}>
            <img src={post.media.src} alt={post.media.alt} loading="lazy" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = "/static/penny-kandy-reel-hero.webp" }} /></button>}
          </BuiltinMedia>
          </>}
          <BuiltinLink data={managed} id={BUILTIN_KEYS[post.id]}/>
          <footer><span>♠ WILDCARD DEV ORIGINAL</span><a href={MESSENGER}>Message Penny ✉</a></footer>
        </article>)}
        {!posts.length&&!visibleManaged.length&&!firstVisible&&!sharedVisible&&<p className="creator-feed__empty">No posts match your filters.</p>}
        {feed.notice&&<p className="creator-feed__empty" role="status">{feed.notice}</p>}
      </section>}

      {(tab === 'photos' || tab === 'videos' || tab === 'saved') && <section className="ah-desktop__gallery" aria-label="Photo and video gallery">
        <div className="ah-desktop__gallery-heading">
          <strong>{media.length} {media.length === 1 ? 'item' : 'items'}</strong>
          <div role="group" aria-label="Gallery layout">
            <button type="button" onClick={() => setLayout('grid')}
              aria-pressed={layout === 'grid'}>▦ Grid</button>
            <button type="button" onClick={() => setLayout('list')}
              aria-pressed={layout === 'list'}>☰ List</button>
          </div>
        </div>
        <div className={'ah-desktop__media-grid ah-desktop__media-grid--' + layout}>
          {media.map(item => <div key={item.id} className="ah-desktop__media-card">
            <MediaPreview item={item} onOpen={setSelected} />
            <button type="button" onClick={() => toggleSaved('media:' + item.id)}
              aria-pressed={saved.includes('media:' + item.id)}
              aria-label={(saved.includes('media:' + item.id) ? 'Remove saved ' : 'Save ') + item.title}>
              {saved.includes('media:' + item.id) ? '★' : '☆'}</button>
          </div>)}
        </div>
        {!media.length && <p className="ah-desktop__empty">No matching media. Try another search or filter.</p>}
      </section>}

      {tab === 'photos' && <PennyPrivateCollections view='galleries' />}
      {tab === 'videos' && <PennyPrivateCollections view='reels' />}

      {tab === 'subscription' && <section className="ah-desktop__info-panel">
        <h2>Free creator subscription</h2><CreatorSubscriptionControls/>
        <p>Subscribed members can explore the private collections. Payment via the WildCard DEV Square link is an optional donation. It does not purchase a membership or unlock private content.</p>
        <a href={SQUARE} target="_blank" rel="noopener noreferrer">Support WildCard DEV ♡</a>
      </section>}
      {tab === 'about' && <section className="ah-desktop__info-panel">
            <OctoberMagazine data={managed} member />
        <h2>About Penny</h2><p>A fictional AI persona, creative collaborator, and the host of WildCard DEV After Hours.</p>
        <ManagedProfileVideo data={managed} />
          <PennyOfficeStaff data={managed} />
        <a href={PENNY_CONTACT_HREF}>Contact Penny</a>
      </section>}
      {tab === 'saved' && !posts.length && !media.length && <p className="ah-desktop__empty">
        Nothing saved here yet. Use ☆ on a post or media tile to keep it in this browser.
      </p>}
      <footer className="ah-desktop__footer">
        WildCard DEV original fan-page experience. Not affiliated with OnlyFans. Browser saves are local to this device.
        <a href="/">Back to WildCard DEV</a>
      </footer>
    </main>

    <aside className="ah-desktop__right" aria-label="Creator sidebar">
      <div className="ah-desktop__thought"><PennyThoughtBubble provider="gemini" placement="after-hours" /></div>
      <label className="ah-desktop__sidebar-search">Search posts
        <input type="search" value={query} onChange={event => setQuery(event.target.value)}
          placeholder="Search creator's posts" /></label>
      <section className="ah-desktop__sidecard">
        <h2>RECENT MEDIA</h2>
        <div className="ah-desktop__recent">
          {MEDIA.slice(0, 3).map(item => <button type="button" key={item.id}
            onClick={() => { setTab('media'); setQuery(''); setMediaType('all'); setSelected(item) }}
            aria-label={'Open ' + item.title}>
            <img src={item.poster || item.src} alt="" loading="lazy" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = "/static/penny-roleplay-poster.webp" }} /></button>)}
        </div>
      </section>
      <section className="ah-desktop__sidecard ah-desktop__spotlight-panel"><PennySpotlightRow onOpenMagazine={() => {
        chooseTab('about');
        requestAnimationFrame(() => document.querySelector('.oct-mag__cover')?.focus());
      }} onOpenCollection={next=>{chooseTab(next);document.querySelector('.ah-desktop__tabs')?.scrollIntoView({block:'start'})}} /></section>
      <CreatorCarousel area="penny" member />
      <section id="ah-desktop-friends" className="ah-desktop__sidecard ah-desktop__friend-panel" aria-label="Penny's friends">
        <header className="ah-desktop__friend-panel-head">
          <h2>EXTERNAL FRIENDS <span>{EXTERNAL_FRIENDS.length}</span></h2>
          <small>SCROLL ↔</small>
        </header>
        <div ref={friendsRef} className="penny-fans__friend-list ah-desktop__friend-list"
          role="region" aria-label="Penny friends, use mouse wheel or arrow keys to scroll horizontally"
          tabIndex={0}
          onKeyDown={event => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault();
              friendsRef.current?.scrollBy({ left: event.key === 'ArrowRight' ? 120 : -120, behavior: 'smooth' });
            }
          }}>
          {EXTERNAL_FRIENDS.map(friend => <PennyFriendCard key={friend.url} friend={friend} />)}
        </div>
      </section>
      <section className="ah-desktop__sidecard ah-desktop__sidecard--sub">
        <h2>SUBSCRIPTION</h2><p>Free creator previews</p>
        <button type="button" onClick={() => chooseTab('subscription')}>VIEW DETAILS</button>
      </section>
      <p className="ah-desktop__side-note">Privacy · Original WildCard DEV design</p>
    </aside>

    <AskPenny />
    <dialog ref={modalRef} className="ah-desktop__dialog" aria-label="Media viewer"
      onClose={() => setSelected(null)}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          goMedia(event.key === 'ArrowRight' ? 1 : -1)
        }
      }}>
      {selected && <div className="ah-desktop__dialog-content">
        <header><strong>{selected.title}</strong><button type="button" onClick={() => setSelected(null)}>Close ✕</button></header>
        {selected.type === 'video' ? <GalleryLoopVideo key={selected.id}
          src={selected.src} poster={selected.poster} label={selected.title} />
          : <img src={selected.src} alt={selected.alt} />}
        {selectedIndex>=0&&<nav aria-label="Media viewer navigation">
          <button type="button" onClick={() => goMedia(-1)}>← Previous</button>
          <span>{selectedIndex + 1} / {MEDIA.length}</span>
          <button type="button" onClick={() => goMedia(1)}>Next →</button>
        </nav>}
      </div>}
    </dialog>
    {status && <div role="status" className="ah-desktop__toast">{status}
      <button type="button" onClick={() => setStatus('')} aria-label="Dismiss notification">×</button></div>}
  </div>
}
