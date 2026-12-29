import CreatorVipLink from './CreatorVipLink.jsx'
import CreatorCarousel from './CreatorCarousel.jsx'
import {CreatorLiveLink} from './CreatorLiveStatus.jsx'
import { useEffect, useState } from 'react'
import PennyProfileActions from './PennyProfileActions.jsx'
import CreatorMenu from './CreatorMenu.jsx'
import CreatorSocialPill from './CreatorSocialPill.jsx'
import ViewportVideo from './ViewportVideo.jsx'
import CreatorPublicFeatures from './CreatorPublicFeatures.jsx'
import AskPenny from './AskPenny.jsx';
import OctoberMagazine, {EricaMagazine} from './OctoberMagazine.jsx'
import kandyCover from '../../assets/KandyKandle-balanced.webp'
import './AfterHoursPublicProfile.css'
import './CreatorAfterHoursFeed.css'

const PARTY = 'https://party.wildcarddev.com'
export const LABEL = {
  penny: {
    name: 'Penny Bella Morningstar', short: 'Penny',
    headline: 'Digital muse · After-Hours host',
    description: 'Pink-lit glamour, original videos, mischievous conversation and friends who know how to make an entrance.',
    image: '/static/penny-wallpaper-poster.webp',
    links: [
      { name: 'PennyVideos', href: 'https://pennytv.wildcarddev.com/' },
      { name: 'WildCard Party', href: PARTY },
    ],
  },
  kandy: {
    name: 'Kandy', short: 'Kandy',
    headline: 'Artist · Music · Tarot',
    description: "Explore Kandy's music, original art, stories and tarot.",
    image: kandyCover,
    links: [
      { name: 'Facebook', href: 'https://www.facebook.com/share/1EXJvJchHu/' },
      { name: 'Suno', href: 'https://suno.com/s/8wuDm8yj3GZIab9M' },
      { name: 'Stripagram', href: PARTY + '/stripagram/?profile=kandy' },
      { name: 'PennyVideos', href: 'https://pennytv.wildcarddev.com/?channel=kandy' },
    ],
  },
  ashley: {
    name: 'Ashley', short: 'Ashley',
    headline: 'A story remembered · WildCard DEV',
    description: 'Remember Ashley through her memorial and member-only Time Capsule. Her story remains an important part of WildCard DEV.',
    image: '/static/AshleyPenthouseMemory.webp',
    links: [
      { name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=100083462238607' },
    ],
  },
  lucy: {
    name: 'Lucy', short: 'Lucy', headline: 'Athletic Director',
    description: 'Meet Lucy, WildCard DEV’s Athletic Director. Explore her creative projects and member collections.',
    image: '/static/LucyAthleticDirector.webp', video: '/static/LucyAthleticDirector.webm',
    links: [
      { name: 'Strip-A-Gram', href: PARTY + '/stripagram/?profile=lucy', icon: 'stripagram' },
      { name: 'WildCard DEV on X', href: 'https://x.com/Dev_WildCard', icon: 'x' },
      { name: 'LinkedOut', href: '/lucy/linkedout/' },
    ],
  },
  erica: {
    name: 'Erica', short: 'Erica', headline: 'Director of IT',
    description: 'Meet Erica, WildCard DEV’s Director of IT. Explore her creative projects and member collections.',
    image: '/static/EricaDirectorIT.webp', video: '/static/EricaDirectorIT.webm',
    links: [
      { name: 'Strip-A-Gram', href: PARTY + '/stripagram/?profile=erica', icon: 'stripagram' },
      { name: 'X', href: 'https://x.com/Dev_WildCard', icon: 'x' },
      { name: 'PennyVideos', href: 'https://pennytv.wildcarddev.com/?channel=erica', icon: 'pennyvideos' },
    ],
  },

  beth: {
    name: 'Beth', short: 'Beth', headline: "Penny's intern",
    description: "Beth is Penny’s intern at WildCard DEV. Follow her creative work and behind-the-scenes updates.", image: '/static/wildcard-logo-main.png',
    links: [{name:'Strip-A-Gram',href:PARTY+'/stripagram/?profile=beth',icon:'stripagram'}],
  },
  jenna: {
    name: 'Jenna', short: 'Jenna', headline: "Penny's administrative assistant",
    description: "Jenna is Penny’s administrative assistant at WildCard DEV. Follow her office updates and creative projects.", image: '/static/wildcard-logo-main.png',
    links: [{name:'Strip-A-Gram',href:PARTY+'/stripagram/?profile=jenna',icon:'stripagram'}],
  },
  annie: {
    name: 'Annie', short: 'Annie', headline: "Erica's administrative assistant",
    description: "Annie is Erica’s administrative assistant at WildCard DEV. Follow her IT team updates and creative projects.", image: '/static/wildcard-logo-main.png',
    links: [{name:'Strip-A-Gram',href:PARTY+'/stripagram/?profile=annie',icon:'stripagram'}],
  },
  ling: {
    name: 'Ling', short: 'Ling', headline: "Head Server Technician",
    description: "Ling is Erica’s head server technician at WildCard DEV. Follow her server-room updates and creative projects.", image: '/static/wildcard-logo-main.png',
    links: [{name:'Strip-A-Gram',href:PARTY+'/stripagram/?profile=ling',icon:'stripagram'}],
  },

  jenn: {
    name: 'Jenn', short: 'Jenn', headline: 'Original art & animation',
    description: 'Explore original AI animations, HeroClix-inspired characters and creative artwork.',
    image: '/static/JennArtGalleryIntroPoster.webp',
    links: [{ name: 'Facebook', href: 'https://www.facebook.com/jennifer.mcbride.946517' },{name:'Email',href:'mailto:Jenn@WildCardDEV.com'},{name:'Strip-A-Gram',href:PARTY+'/stripagram/?profile=jenn',icon:'stripagram'}],
  },
}

const PUBLIC_ROLEPLAY = '/static/penny-roleplay-tile.mp4'
const PUBLIC_REEL = '/static/penny-kandy-reel-hero.webp'

function accessMessage(status, name) {
  if (status === 'checking') return 'Checking your WildCard member access… Public previews remain available.'
  if (status === 'subscribe') return 'Subscribe for free to unlock '+name+'’s private posts, galleries and reels.'
  if (status === 'denied') return name + "'s private collection needs Owner-approved access. The public profile is open."
  if (status === 'unavailable') return 'Member verification is unavailable right now. This public profile is still open.'
  return 'Sign in to WildCard Messenger to request access to the member-only collections.'
}

export default function AfterHoursPublicProfile({ area, accessStatus, onRetry, onSubscription, pending=false, feedback='' }) {
  const profile = LABEL[area] || LABEL.penny
  const [followups,setFollowups]=useState(false)

  useEffect(() => {
    document.title = profile.short + ' After Hours · WildCard DEV'
  }, [profile.short])

  return <main className={'afterhours-public afterhours-public--' + area+' creator-afterhours'}>
    <header className="afterhours-public__top">
      <a href="/">♠ WildCard DEV</a>
      <span>{profile.short.toUpperCase()} / AFTER HOURS{area==='jenn'?'':' \u00b7 18+'}</span>
      <a href="/creators">Creators</a>
    </header>
    <div className="afterhours-public__shell">
      <section className="afterhours-public__cover penny-fans__cover" aria-label={profile.short + ' public profile cover'}>
        {area === 'penny' ? <ViewportVideo
          src="/static/penny-wallpaper-teaser.mp4"
          poster={profile.image}
          respectReducedMotion loop
          width={736} height={400}
          aria-label="Penny After Hours public-safe wallpaper preview"
        /> : profile.video ? <ViewportVideo src={profile.video} poster={profile.image} respectReducedMotion loop aria-label={profile.short + ' public introduction'} /> : <img src={profile.image} alt={profile.short + ' public profile artwork'} />}
        <div className="afterhours-public__cover-overlay" aria-hidden="true">♠ WILDCARD DEV / AFTER HOURS</div>
      </section>

      <section className="afterhours-public__identity">
        <span className="afterhours-public__avatar" aria-hidden="true">
          <img src={area === 'penny' ? '/static/NursePennyPortrait.jpg' : profile.image} alt="" />
        </span>
        <div className="afterhours-public__identity-text">
          <p className="afterhours-public__eyebrow">PUBLIC CREATOR PROFILE</p>
          <h1>{profile.name}</h1><CreatorLiveLink area={area}/><CreatorVipLink area={area}/>
          <h2>{profile.headline}</h2>
          <p>{profile.description}</p>
        </div>
        {area === 'penny' ? <PennyProfileActions /> : <PennyProfileActions area={area} name={profile.short} />}
      </section>

      <section className="afterhours-public__access" aria-label={profile.short + ' member-only collections'}>
        <p className="afterhours-public__eyebrow">PRIVATE COLLECTIONS · OWNER-APPROVED ACCESS</p>
        <h2>Inside {profile.short}'s private vault 🔐</h2>
        <p role="status">{accessMessage(accessStatus, profile.short)}</p>
        {accessStatus==='subscribe' ? <>
          <div className="afterhours-public__buttons"><button type="button" disabled={pending} onClick={()=>onSubscription?.('subscribe',followups)}>{pending?'Subscribing…':'♠ Subscribe free'}</button></div>
          <p className="afterhours-public__fine">A clearly labeled automated welcome will appear in Messenger.</p>
          <label><input type="checkbox" checked={followups} onChange={e=>setFollowups(e.target.checked)} disabled={pending}/> Optional creator updates (STOP anytime)</label>
        </> : <div className="afterhours-public__buttons">
          <a href={PARTY + '/?app=messenger'}>Sign in to WildCard Messenger</a>
          <button type="button" onClick={onRetry}>Check membership</button>
        </div>}
        {feedback&&<p role="alert">{feedback}</p>}
        <p aria-label="Locked posts and media">🔒 Posts · Photos · Videos</p>
        <p className="afterhours-public__fine">Private galleries and reels are not part of this shareable preview. Access remains protected by Party.</p>
      </section>

      <CreatorCarousel area={area} />

      {area === 'penny' && <section className="afterhours-public__feature" aria-label="Penny public highlights">
        <div className="afterhours-public__section-heading">
          <p className="afterhours-public__eyebrow">FROM THE PUBLIC FEED</p>
          <h2>A little preview of the velvet side ♠</h2>
        </div>
        <div className="afterhours-public__cards">
          <article>
            <img src={PUBLIC_REEL} alt="Penny and Kandy public promotional artwork" loading="lazy" />
            <h3>Penny & Kandy</h3>
            <p>Friends, features and a little midnight mischief.</p>
          </article>
          <article>
            <ViewportVideo src={PUBLIC_ROLEPLAY} loop budgeted respectReducedMotion
              poster="/static/penny-roleplay-poster.webp" aria-label="Penny roleplay public promo" />
            <h3>Penny Roleplay</h3>
            <p>A short public preview from Penny’s creative collection.</p>
          </article>
        </div>
      </section>}

      {area === 'penny' && <OctoberMagazine />}
      {area === 'erica' && <EricaMagazine />}
      <CreatorPublicFeatures area={area} />



      <nav className="afterhours-public__links creator-social-row" aria-label={profile.short + ' public links'} title="Scroll horizontally for more links" tabIndex={0}>
        {profile.links.map(link => link.icon ? <CreatorSocialPill key={link.href} link={link} /> : <a key={link.href} href={link.href}
          target={link.href.startsWith('/') ? undefined : '_blank'}
          rel={link.href.startsWith('/') ? undefined : 'noopener noreferrer'}>{link.name} ↗</a>)}
      </nav>
    </div>
    <CreatorMenu area={area} name={profile.short} tab="posts" onProfile={()=>document.querySelector('.afterhours-public__identity')?.scrollIntoView({block:'start'})}/>
    {area!=='penny'&&<AskPenny />}
    <footer className="afterhours-public__footer">WildCard DEV - {area==='jenn'?'Public art collection - Member collections remain private':'Public preview - Member collections remain private'}</footer>
  </main>
}
