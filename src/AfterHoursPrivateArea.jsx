import CreatorVipLink from './components/CreatorVipLink.jsx'
import {CreatorLiveLink} from './components/CreatorLiveStatus.jsx'
import CreatorDiscover from  './components/CreatorDiscover.jsx'
import CreatorActivity, {CreatorMessages} from './components/CreatorActivity.jsx'
import {CreatorFeedTools,CreatorSaveButton} from './components/CreatorFeedTools.jsx'
import {filterCreatorPosts,matchesCreatorPost,postMediaKind,readSavedCreatorPosts,writeSavedCreatorPosts} from './creator-feed-state.js'
import './components/EricaAfterHoursFeed.css'
import CreatorSubscriptionControls, {CreatorInboxIndicator} from './components/CreatorSubscriptionControls.jsx'
import { useCallback, useEffect, useState } from 'react'
import { ashleyTimeCapsulePosts } from './ashleyArchive.js'
import {creatorTabs,creatorTabLabel} from './creator-profile-routes.js'
import {CreatorFeature} from './components/CreatorPublicFeatures.jsx'
import { LABEL } from './components/AfterHoursPublicProfile.jsx'
import {EricaMagazine} from './components/OctoberMagazine.jsx'
import PennyProfileActions from './components/PennyProfileActions.jsx'
import CreatorMenu from './components/CreatorMenu.jsx'
import CreatorCollectionRow from './components/CreatorCollectionRow.jsx'
import EricaCoverStats from './components/EricaCoverStats.jsx'
import CreatorSocialPill from './components/CreatorSocialPill.jsx'
import PennyPrivateCollections from './components/PennyPrivateCollections.jsx'
import './PennyAfterHours.css'
import './components/AfterHoursDesktop.css'
import './CreatorMemberProfile.css'
import CreatorDisplayOrbit from './components/CreatorDisplayOrbit.jsx'
import PennyAfterHoursSpinner from './components/PennyAfterHoursSpinner.jsx'
import PennyThoughtBubble from './components/PennyThoughtBubble.jsx'
import AskPenny from './components/AskPenny.jsx'
import ViewportVideo from './components/ViewportVideo.jsx'
import { FRIENDS, ERICA_CREATOR_FRIEND, LUCY_CREATOR_FRIEND, PennyFriendCard } from './components/PennyFriends.jsx'
import {useManagedContent,ManagedCover,ManagedPosts,ManagedProfileVideo,managedAsset,builtinOverride,builtinVisible,builtinCopy,BuiltinBody,BuiltinMedia,BuiltinLink} from './components/ManagedCreatorContent.jsx'

const PARTY = 'https://party.wildcarddev.com'
const CREATORS = ['penny', 'kandy', 'ashley', 'erica', 'lucy']

const ERICA_MEMBER_INTRO = "Hey, gorgeous! I'm Erica, WildCard DEV's Director of IT, resident brunette troublemaker, and living proof that intelligence and sex appeal make a dangerously good combination. 💋"
const ERICA_MEMBER_BIO = [
  "By day, I'm building technology, experimenting in my lab, and keeping the WildCard DEV girls connected. After hours? Well, let's just say my wardrobe becomes considerably less professional. 😈",
  "I love photography, cosplay, lingerie, experimenting with new ideas, and teasing the imagination. I'm confident, adventurous, naturally curious, and not particularly good at behaving myself.",
  "This is where you get to discover a more personal side of me, with exclusive photoshoots, videos, behind-the-scenes moments, and a few surprises.",
  "Have an idea for my next photoshoot? Don't be shy about sliding into my messages. I love hearing what sparks your imagination.",
  "Now, an important question before we get better acquainted…",
  "Do you prefer me in my lab coat, my lingerie, or something that leaves a little more to the imagination?",
  "Come explore my world. 🖤",
]

const LUCY_MEMBER_INTRO = [
  "Hey, trouble! I'm Lucy, WildCard DEV's resident redhead and Athletic Director. ❤️‍🔥",
  "I'm a little competitive, a lot flirtatious, and notoriously bad at behaving myself. I love a good workout, a wicked sense of humor, and anyone who can keep up with me."
]
const LUCY_MEMBER_BIO = [
  "When I'm not running things at the gym, you'll usually find me lounging poolside, causing trouble around the WildCard DEV offices, or finding another excuse to show off my favorite outfits.",
  "I'm a firm believer in working hard, playing harder, and looking damn good doing both.",
  "This is my little corner of WildCard DEV where the professional dress code becomes considerably more negotiable. Expect playful photoshoots, workout adventures, behind-the-scenes moments, and plenty of my signature redheaded mischief.",
  "Don't be shy about dropping me a message. I like confidence, clever conversation, and a little friendly competition.",
  "Think you have what it takes to keep up with me?",
  "Let's find out. 💋"
]

const ERICA_GALLERY = Array.from({ length: 8 }, (_, index) => ({
  title: 'Erica ' + String(index + 1).padStart(2, '0'),
  video: '/static/erica-orbit/Erica' + (index + 1) + '.mp4',
  poster: '/static/erica-orbit/Erica' + (index + 1) + '.webp',
}))

const ASHLEY_CREATOR_FRIEND = FRIENDS.find(friend => friend.name === 'Ashley')
const KANDY_CREATOR_FRIEND = FRIENDS.find(friend => friend.name === 'Kandy')
const PENNY_FRIEND_VIDEO = '/static/penny-wallpaper-teaser.mp4'
const PENNY_CREATOR_FRIEND = {
  name: 'Penny', initial: 'P', url: '/penny/after-hours', platform: 'WildCard DEV',
  image: LABEL.penny.image,
  videos: { cover: PENNY_FRIEND_VIDEO, avatar: PENNY_FRIEND_VIDEO, avatarOffset: 10 },
}

function CreatorFriends({ area, desktop = false, horizontal = false }) {
  return <section className={'penny-fans__friends' + (desktop ? ' ah-desktop__friend-panel' : '') + (horizontal ? ' creator-member__friend-row' : '')} aria-label="WildCard creator profiles">
    <h2>FRIENDS <span>{CREATORS.filter(id => id !== area).length}</span></h2>
    <div className="penny-fans__friend-list" role="region" aria-label={area + " friends, scroll horizontally"} tabIndex={0}>
      {CREATORS.filter(id => id !== area).map(id => {
        if (id === 'penny') return <PennyFriendCard key={id} friend={PENNY_CREATOR_FRIEND} />
        if (id === 'erica') return <PennyFriendCard key={id} friend={ERICA_CREATOR_FRIEND} />
        if (id === 'kandy' && KANDY_CREATOR_FRIEND) return <PennyFriendCard key={id} friend={KANDY_CREATOR_FRIEND} />
        if (id === 'lucy') return <PennyFriendCard key={id} friend={LUCY_CREATOR_FRIEND} />
        if (id === 'ashley' && ASHLEY_CREATOR_FRIEND) {
          return <PennyFriendCard key={id} friend={{ ...ASHLEY_CREATOR_FRIEND, url: '/ashley/after-hours' }} />
        }
        return <a key={id} className="creator-member__friend" href={'/' + id + '/after-hours'}>
          <img src={LABEL[id].image} alt="" loading="lazy" />
          <strong>{LABEL[id].short}</strong><small>WildCard DEV</small>
        </a>
      })}
    </div>
  </section>
}

const FEATURED = {
  lucy: [
    { label: 'Photo collections', tab: 'photos', image: '/static/lucy-orbit/Lucy1.webp' },
    { label: 'Reels & videos', tab: 'videos', image: '/static/Lucy_OnlyFans_Loop.webp' },
    { label: 'Meet Lucy', tab: 'profile', image: '/static/LucyAthleticDirector.webp' },
    { label: 'Strip-A-Gram', href: PARTY + '/stripagram/?profile=lucy', image: '/static/Lucy_Stripagram_Loop.webp' },
  ],
}

function CreatorFeaturedRow({ area, name, onSelect }) {
  const cards = FEATURED[area]
  if (!cards) return null
  return <section className="creator-member__featured" aria-label={name + ' featured content'}>
    <h2>Featured</h2>
    <div className="creator-member__featured-list" role="region" aria-label={name + " featured collections, scroll horizontally"} tabIndex={0}>
      {cards.map(card => {
        const body = <><img src={card.image} alt="" loading="lazy" decoding="async"/><span>{card.label}</span></>
        return card.href
          ? <a key={card.label} className="creator-member__featured-card" href={card.href}>{body}</a>
          : <button key={card.label} type="button" className="creator-member__featured-card" onClick={() => onSelect(card.tab)}>{body}</button>
      })}
    </div>
  </section>
}

// Both clips use the existing authenticated Erica media route. The switch
// never depends on the catalog being loaded or on a collection tag for the new clip.
function AnnieVideoSwitcher() {
  const [selected, setSelected] = useState(0)
  const [failed, setFailed] = useState(false)
  const markFailed = useCallback(() => setFailed(true), [])
  const names = ['wc-vault__Annie__Annie-Administrative-Assistant.mp4', 'Annie-After-Hours.mp4']
  const src = PARTY + '/api/afterhours/media?area=erica&name=' + encodeURIComponent(names[selected])
  return <section aria-label="Annie - Administrative Assistant" style={{marginTop:16}}>
    <h3>Annie ♠</h3>
    <p>Administrative Assistant to Erica</p>
    <button type="button" title="Tap to switch videos"
      aria-label={selected === 0 ? 'Switch to Annie After Hours video' : 'Return to Annie introduction'}
      onClick={() => { setFailed(false); setSelected(value => 1 - value) }}
      style={{display:'block',width:'100%',minHeight:44,padding:0,border:0,background:'transparent',color:'inherit'}}>
      {failed ? <span role="status" style={{display:'block',padding:'1rem'}}>Video unavailable · Tap to switch</span> :
        <ViewportVideo key={src} src={src} loop budgeted={selected === 0} respectReducedMotion={selected === 0}
          disablePictureInPicture onPlaybackFailure={markFailed}
          aria-label={selected === 0 ? 'Annie introduction' : 'Annie After Hours video'}
          className="wcd-fluid-media" style={{borderRadius:12,pointerEvents:'none'}} />}
    </button>
    <p className="wildcard-gothic-label" aria-live="polite" style={{textAlign:'center',fontSize:'.8rem',margin:'.4rem 0'}}>
      {selected === 0 ? 'Introduction · Tap to switch' : 'After Hours · Tap to return to introduction'}
    </p>
  </section>
}

export default function AfterHoursPrivateArea({ area }) {
  const profile = LABEL[area]
  const TABS = creatorTabs(area)
  const creatorStats = area === 'erica' || area === 'lucy'
  const managed = useManagedContent(area, creatorStats ? 60_000 : 0)
  const archive = area === 'ashley' ? {...managed, content: {...managed.content, posts: ashleyTimeCapsulePosts(managed)}} : null
  const feed = archive ? {...managed,content:{...managed.content,posts:managed.content.posts.filter(post=>!archive.content.posts.some(item=>item.mediaId===post.mediaId))}} : managed
  const [tab, setTab] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('tab')
    return TABS.includes(requested) ? requested : 'posts'
  })
  const [tarotOpenRequest,setTarotOpenRequest] = useState(1)
  const [expanded, setExpanded] = useState(false)
  const [more, setMore] = useState(false)
  const [avatarPaused,setAvatarPaused]=useState(false)
  const [query,setQuery]=useState('')
  const [feedFilter,setFeedFilter]=useState('all')
  const [savedPosts,setSavedPosts]=useState(()=>{try{return readSavedCreatorPosts(window.localStorage,area)}catch{return []}})
  const [saveNotice,setSaveNotice]=useState('')
  const streamlined=area==='erica'
  function toggleSaved(id){
    const next=savedPosts.includes(id)?savedPosts.filter(item=>item!==id):[id,...savedPosts].slice(0,500)
    setSavedPosts(next)
    let stored=false
    try{stored=writeSavedCreatorPosts(window.localStorage,area,next)}catch{}
    setSaveNotice(stored?'':'Saved for this visit only; browser storage is unavailable.')
  }
  const avatarAsset=managedAsset(managed,'avatarId')
  const avatarVideo=avatarAsset?.type?.startsWith('video/') ? avatarAsset.src : !avatarAsset ? profile?.video : null
  const avatarAnimated=Boolean(avatarVideo)
  const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 1100px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1100px)')
    const sync = () => setDesktop(mq.matches)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    if (profile) document.title = profile.short + ' After Hours · WildCard DEV'
  }, [profile])
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).get('tab')) return undefined
    const frame = window.requestAnimationFrame(() => document.getElementById('creator-member-tabs')?.scrollIntoView({ block: 'start' }))
    return () => window.cancelAnimationFrame(frame)
  }, [desktop])
  if (!profile || !['kandy', 'ashley', 'lucy', 'erica'].includes(area)) return null

  const name = profile.short
  const spotlight=builtinCopy(managed,'spotlight',{title:'Meet '+name,copy:profile.description})
  const spotlightOverride=builtinOverride(managed,'spotlight')
  const spotlightKind=spotlightOverride.mediaMode==='none'?null:spotlightOverride.mediaMode==='replace'?postMediaKind(managed,spotlightOverride.mediaId):'photos'
  const visibleSpotlight=builtinVisible(managed,'spotlight')&&(streamlined?matchesCreatorPost({id:'builtin:spotlight',title:spotlight.title,body:spotlight.copy},spotlightKind,feedFilter,savedPosts,query):(!query.trim()||(spotlight.title+' '+spotlight.copy).toLowerCase().includes(query.trim().toLowerCase())))
  const visibleFeed=streamlined?{...feed,content:{...feed.content,posts:filterCreatorPosts(feed,feedFilter,savedPosts,query)}}:feed
  const choose = next => {
    if (!TABS.includes(next)) return
    setTab(next)
    if (next === 'tarot') setTarotOpenRequest(value => value + 1)
    setQuery('')
    setFeedFilter('all')
    const url = new URL(window.location.href)
    if (next === 'posts') url.searchParams.delete('tab')
    else url.searchParams.set('tab', next)
    window.history.replaceState(null, '', url)
  }
  const openFeature = next => {
    choose(next)
    window.requestAnimationFrame(() => document.getElementById('creator-member-tabs')?.scrollIntoView({ behavior: 'auto', block: 'start' }))
  }
  const pause=<button type="button" className={desktop?'ah-desktop__avatar-pause':'penny-fans__avatar-control'} aria-label={avatarPaused?'Resume avatar video':'Pause avatar video'} aria-pressed={avatarPaused} onClick={()=>setAvatarPaused(v=>!v)}>👀</button>
  const avatar = <button type="button"
    className={desktop ? 'ah-desktop__avatar' + (expanded ? ' ah-desktop__avatar--expanded' : '') : 'penny-fans__avatar-slot'}
    onClick={() => setExpanded(value => !value)} aria-pressed={expanded} aria-label={expanded ? 'Reduce profile portrait' : 'Enlarge profile portrait'}>
    {avatarAnimated ? <ViewportVideo className="penny-fans__avatar" style={area === 'ashley' ? {objectPosition: 'center 65%'} : undefined} src={avatarVideo} poster={profile.image} active={!avatarPaused} respectReducedMotion loop aria-hidden="true" /> : <img className="penny-fans__avatar" src={avatarAsset?.src||profile.image} alt={name + ' profile artwork'} onError={e=>{if(e.currentTarget.getAttribute('src')!==profile.image)e.currentTarget.src=profile.image}} />}
  </button>
  const personalizedBio = area === 'erica' || area === 'lucy'
  const intro = <>
    <h1>{profile.name} <span>♠</span></h1>
             <CreatorInboxIndicator/><CreatorLiveLink area={area}/><CreatorVipLink area={area}/>
    <p className={desktop ? 'ah-desktop__handle' : 'penny-fans__handle'}>WildCard DEV · {profile.headline}</p>
    <p className="penny-fans__bio">{area === 'erica' ? ERICA_MEMBER_INTRO : area === 'lucy' ? <>{LUCY_MEMBER_INTRO[0]}<br /><br />{LUCY_MEMBER_INTRO[1]}</> : profile.description}</p>
    <button type="button" className={desktop ? 'ah-desktop__text-button' : 'penny-fans__bio-toggle'}
      aria-expanded={more} aria-controls={personalizedBio ? area + '-member-bio-more' : undefined} onClick={() => setMore(v => !v)}>{more ? 'Less info ↑' : 'More info ↓'}</button>
    {personalizedBio ? <div id={area + '-member-bio-more'} className="penny-fans__bio-more" hidden={!more}>
      {(area === 'lucy' ? LUCY_MEMBER_BIO : ERICA_MEMBER_BIO).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      <p><strong>{area === 'lucy' ? '— Lucy ♠' : 'XOXO, Erica ♠'}</strong></p>
    </div> : more && <p className="creator-member__description">Explore {name}’s original WildCard DEV creator pages and approved member collections.</p>}
    <nav className={'creator-member__links creator-social-row' + (area === 'lucy' ? ' creator-member__social-row' : '')} aria-label={name + ' links'} title="Scroll horizontally for more links" tabIndex={0}>
      {area==='kandy'&&<button type="button" onClick={()=>openFeature('tarot')}>Art & Tarot</button>}
      {area==='ashley'&&<><button type="button" onClick={()=>openFeature('memorial')}>Memorial</button><button type="button" onClick={()=>openFeature('time-capsule')}>Time Capsule</button></>}
      {profile.links.map(link => link.icon ? <CreatorSocialPill key={link.href} link={link} /> : <a key={link.href} href={link.href}>{link.name} ↗</a>)}
    </nav>
    {area === 'kandy' && !desktop && <button type="button" className="creator-member__music-shortcut" onClick={()=>openFeature('music')}>
      ♫ Listen to Kandy's Music <span aria-hidden="true">→</span>
    </button>}
  </>
  const identity = desktop
    ? <section className="ah-desktop__identity">
        <div className={'ah-desktop__identity-top' + (expanded ? ' is-avatar-expanded' : '')}>{avatar}{avatarAnimated&&pause}<PennyProfileActions area={area} name={name} /></div>
        {intro}
        <CreatorFeaturedRow area={area} name={name} onSelect={openFeature} />
        {area === 'lucy' && <CreatorFriends area={area} horizontal />}
      </section>
    : <section className={'penny-fans__profile' + (expanded ? ' penny-fans__profile--avatar-expanded' : '') + (avatarAnimated?'':' creator-member__static-avatar')}>
        {avatar}{avatarAnimated&&pause}<PennyThoughtBubble provider="gemini" placement="after-hours" /><PennyProfileActions area={area} name={name} />
        <div className="penny-fans__intro">{intro}</div>
        {area !== 'lucy' && <CreatorCollectionRow tabs={TABS} name={name} image={profile.image} onOpen={openFeature} />}
        <CreatorFeaturedRow area={area} name={name} onSelect={openFeature} /><CreatorFriends area={area} horizontal={area === 'lucy'} />
      </section>

  const content = <>
    <section className={desktop ? 'ah-desktop__subscription' : 'penny-fans__membership'} aria-label="Membership">
      <div><small>MEMBERSHIP</small><p>Free creator access</p><CreatorSubscriptionControls/></div>
      <a href={PARTY + '/?app=messenger'}>Messenger ↗</a>
    </section>
    {area === 'erica'
      ? <div id="penny-after-gallery"><CreatorDisplayOrbit name={name} symbol={'\u2660'} items={ERICA_GALLERY} videoCards liveTiles /></div>
      : <PennyAfterHoursSpinner managed={managed} area={area} name={name} />}
    <nav id="creator-member-tabs" className={desktop ? 'ah-desktop__tabs' : 'penny-fans__tabs'} aria-label="Content sections">
      {TABS.map(id => <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => choose(id)}>{creatorTabLabel(id)}</button>)}
    </nav>
    {tab === 'posts' ? <section className={streamlined?'creator-feed':desktop ? 'ah-desktop__posts' : 'penny-fans__feed'} aria-label={name + ' posts'}>
      {streamlined?<CreatorFeedTools filter={feedFilter} onFilter={setFeedFilter} query={query} onQuery={setQuery}/>:<label className="creator-member__search">Search posts <input type="search" value={query} onChange={e=>setQuery(e.target.value)} /></label>}
      {streamlined?<ManagedPosts data={visibleFeed} name={name} desktop={desktop} compact avatar={profile.image} saved={savedPosts} onToggleSaved={toggleSaved} />:<ManagedPosts data={feed} name={name} desktop={desktop} query={query} />}
      {archive&&<button type="button" className="creator-member__music-shortcut" onClick={()=>openFeature('time-capsule')}>Explore Ashley's Time Capsule</button>}
      {visibleSpotlight&&<article className={streamlined?'creator-feed__post':desktop ? 'ah-desktop__post' : 'penny-fans__featured-post'} aria-label={spotlight.title}>
        <header className="creator-member__post-header"><img src={profile.image} alt="" /><div><strong>{name} ♠</strong><small>Creator spotlight</small></div></header>
        <div className={streamlined?'creator-feed__copy':'penny-fans__featured-copy'}><h2>{spotlight.title}</h2><p style={{whiteSpace:'pre-wrap'}}>{spotlight.copy}</p></div>
        <BuiltinMedia data={managed} id="spotlight" title={spotlight.title}>
        <a className="creator-member__post-art" href={'/'+area+'/after-hours?tab='+ (area==='ashley'?'memorial':'profile')}><img src={profile.image} alt={'Visit ' + name + '’s WildCard creator page'} /></a>
        </BuiltinMedia><BuiltinLink data={managed} id="spotlight"/>
        <footer className={streamlined?'creator-feed__actions':'creator-member__post-footer'}>{!streamlined&&'♠ WILDCARD DEV ORIGINAL '}<a href={'/'+area+'/after-hours?tab='+ (area==='ashley'?'memorial':'profile')}>Explore ↗</a>{streamlined&&<CreatorSaveButton title={spotlight.title} saved={savedPosts.includes('builtin:spotlight')} onToggle={()=>toggleSaved('builtin:spotlight')}/>}</footer>
      </article>}
      {streamlined&&!visibleFeed.content.posts.length&&!visibleSpotlight&&<p className="creator-feed__empty" role="status">{feedFilter==='saved'?'No saved posts match this view.':'No posts match this view.'}</p>}
      {streamlined&&saveNotice&&<p role="status" className="creator-feed__empty">{saveNotice}</p>}
      <div className="creator-member__links"><button onClick={() => choose('photos')}>Explore photo collections</button><button onClick={() => choose('videos')}>Explore video collections</button></div>
    </section> : tab==='profile' ? <section className="penny-fans__about" aria-label={'About '+name}>
      {area === 'erica' && <EricaMagazine data={managed} member />}
      <p className="penny-fans__eyebrow">BEHIND THE VELVET CURTAIN</p>
      <h2>{name} ♠</h2>
      <ManagedProfileVideo data={managed} />
      {profile.video && !managed.content.profileVideoId && <ViewportVideo src={profile.video} poster={profile.image} loop respectReducedMotion aria-label={name + ' introduction'} />}
      <p>{profile.description}</p>
      <CreatorFeature area={area} tab="profile" member />
      {area === 'erica' && <AnnieVideoSwitcher />}
      <nav className={'creator-member__links creator-social-row' + (area === 'lucy' ? ' creator-member__social-row' : '')} aria-label={name + ' social links, scroll horizontally'} tabIndex={0}>{profile.links.map(link => link.icon ? <CreatorSocialPill key={link.href} link={link} /> : <a key={link.href} href={link.href}>{link.name} ↗</a>)}</nav>
    </section> : tab==='time-capsule'&&archive ? <section className="penny-fans__about" aria-label="Ashley's Time Capsule"><h2>Ashley's Time Capsule</h2><ManagedPosts data={archive} name={name} desktop={desktop} />{!archive.content.posts.length&&<p>No Time Capsule entries are available in this session.</p>}</section> : ['art','tarot','memorial'].includes(tab) ? <CreatorFeature area={area} tab={tab} member tarotOpenRequest={tarotOpenRequest} /> : <><PennyPrivateCollections key={tab} area={area} view={tab === 'videos' ? 'reels' : tab === 'music' ? 'music' : 'galleries'} />{tab==='music'&&<CreatorFeature area={area} tab="music" member />}</>}
  </>

  const menuExtras=TABS.filter(id=>!['posts','photos','videos','profile'].includes(id)).map(id=>({label:creatorTabLabel(id),action:()=>openFeature(id)}))
  const menuProps={area,name,tab,onHome:()=>{if(streamlined)openFeature('posts');else{choose('posts');window.scrollTo({top:0})}},onProfile:()=>openFeature('profile'),onVault:()=>openFeature('photos'),onReels:()=>openFeature('videos'),extras:menuExtras}
  if (desktop) return <div className="ah-desktop creator-member" data-erica-afterhours={streamlined?'true':undefined}>
    <aside className="ah-desktop__left" aria-label="WildCard navigation">
      <a className="ah-desktop__logo" href="/">♠ <span>WILDCARD DEV</span></a>
      <nav className="ah-desktop__main-nav">
        {streamlined?<button type="button" onClick={()=>openFeature('posts')}>⌂ <span>Home</span></button>:<a href="/">⌂ <span>Home</span></a>}<CreatorDiscover area={area} desktop/>{streamlined?<><CreatorActivity/><CreatorMessages/></>:<a href={PARTY + '/?app=messenger'}>✉ <span>Messages</span></a>}
        <CreatorMenu {...menuProps} desktop />
      </nav>
    </aside>
    <main className="ah-desktop__center">
      <div className="ah-desktop__sticky"><a href="/creators" aria-label="Back to creators">←</a><div><strong>{name} ♠</strong><small>WildCard DEV · After Hours</small></div></div>
      <section className="ah-desktop__cover"><ManagedCover data={managed} className="ah-desktop__cover-video">{profile.video ? <ViewportVideo className="ah-desktop__cover-video" src={profile.video} poster={profile.image} loop respectReducedMotion aria-label={name + ' introduction'} /> : <img className="ah-desktop__cover-video" src={profile.image} alt={name + ' cover artwork'} />}</ManagedCover>{creatorStats && <EricaCoverStats data={managed} name={name} />}</section>
      {identity}{content}
      <footer className="ah-desktop__footer">♠ WildCard DEV · Member collections remain protected</footer>
    </main>
    <aside className="ah-desktop__right"><div className="ah-desktop__thought"><PennyThoughtBubble provider="gemini" placement="after-hours" /></div>{area !== 'lucy' && <><CreatorCollectionRow tabs={TABS} name={name} image={profile.image} onOpen={openFeature} /><CreatorFriends area={area} desktop /></>}</aside>
    <AskPenny />
  </div>
  return <main className={'penny-fans creator-member' + (area === 'kandy' ? ' creator-member--kandy' : '')+(streamlined?' erica-afterhours':'')}>
    <div className="penny-fans__wash" aria-hidden="true" />
    <header className="penny-fans__topbar"><a className="penny-fans__brand" href="/">♠ WildCard DEV</a><span className="penny-fans__edition">{name.toUpperCase()} / AFTER HOURS</span>{streamlined?<button type="button" className="creator-feed__jump" onClick={()=>openFeature('posts')}>Feed ↓</button>:<a href="/creators">← Creators</a>}</header>
    <div className="penny-fans__shell">
      <section className="penny-fans__cover"><ManagedCover data={managed} className="penny-fans__cover-image">{profile.video ? <ViewportVideo className="penny-fans__cover-image" src={profile.video} poster={profile.image} loop respectReducedMotion aria-label={name + ' introduction'} /> : <img className="penny-fans__cover-image" src={profile.image} alt={name + ' cover artwork'} />}</ManagedCover>{creatorStats && <EricaCoverStats data={managed} name={name} />}<span className="penny-fans__cover-label">{name.toUpperCase()} AFTER HOURS</span></section>
      {identity}{content}
      <CreatorMenu {...menuProps} />
      <AskPenny />
      <footer className="penny-fans__footer">♠ WildCard DEV · Member collections remain protected</footer>
    </div>
  </main>
}

