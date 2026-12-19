import {lazy,Suspense,useEffect,useState} from 'react'
import ViewportVideo from './ViewportVideo.jsx'
import {creatorPublicTabs,creatorTabLabel} from '../creator-profile-routes.js'
import './CreatorPublicFeatures.css'
const TarotChamber=lazy(()=>import('./TarotChamber.jsx'))
const JennArt=lazy(()=>import('../JennArt.jsx'))
const kandyTracks = [
  { label: 'Latest release', description: 'Hear Kandy’s newest track.', href: 'https://suno.com/s/JwxHfnS6IWD0exoW' },
  { label: 'Previous release', description: 'Revisit the previous track.', href: 'https://suno.com/song/34d73d33-56ab-4beb-adab-cde275ca1ad3?sh=HRAX1Ir73RfDIBmF' },
  { label: 'Music collection', description: 'Explore more of Kandy’s music.', href: 'https://suno.com/s/8wuDm8yj3GZIab9M' },
];

export function KandyMusicLinks({member=false}){
 return <section className="creator-features" aria-label="Kandy music">
  <h2>Kandy's music</h2>
  {!member&&<p>The hosted music library is in her member collection. Sign in below to listen, or explore her public releases on Suno.</p>}
  <div className="creator-features__links">{kandyTracks.map(track=><a key={track.href} href={track.href} target="_blank" rel="noopener noreferrer"><strong>{track.label}</strong><small>{track.description} Listen on Suno</small></a>)}</div>
 </section>
}
export function AshleyMemorial(){
 return <section className="creator-features" aria-label="Ashley memorial"><h2>In loving memory</h2><p>Forever part of our story. A quiet space to celebrate Ashley's life and the memories worth keeping.</p><div className="creator-features__links"><a href="https://oilcity.news/general/2023/02/13/obituary-ashley-stilwell/" target="_blank" rel="noopener noreferrer">Read Ashley's obituary</a><a href="https://www.facebook.com/profile.php?id=100083462238607" target="_blank" rel="noopener noreferrer">Remember Ashley on Facebook</a></div></section>
}
export function CreatorFeature({area,tab,member=false,tarotOpenRequest=1}){
 if(area==='kandy'&&tab==='music')return <KandyMusicLinks member={member}/>
 if(area==='kandy'&&tab==='tarot')return <section className="creator-features" aria-label="Kandy tarot"><Suspense fallback={<p>Loading the cards...</p>}><TarotChamber host="kandy" openRequest={tarotOpenRequest} budgetedBacks member={member} /></Suspense></section>
 if(area==='kandy'&&tab==='art')return <section className="creator-features" aria-label="Kandy art"><h2>Art & creative projects</h2><ViewportVideo className="creator-features__video" src="/static/KandyRealTarotHot.webm" poster="/static/KandyTarotIntroPoster.webp" loop budgeted respectReducedMotion aria-label="Kandy tarot showcase" /><p>Original art, music, stories and tarot.</p></section>
 if(area==='ashley'&&tab==='memorial')return <AshleyMemorial/>
 if(area==='ashley'&&tab==='time-capsule'&&!member)return <section className="creator-features"><h2>Ashley's Time Capsule</h2><p>Sign in below to access her protected collection. The memorial remains open to everyone.</p></section>
 if(area==='jenn'&&tab==='art')return <Suspense fallback={<p>Loading Jenn's artwork...</p>}><JennArt /></Suspense>
 if(tab==='profile'&&area==='kandy')return <section className="creator-features"><h2>About Kandy</h2><p>Kandy's world is made of music, original art, stories and a little wisdom from the cards.</p></section>
 if(tab==='profile'&&area==='lucy')return <section className="creator-features"><h2>Design & creative experiments</h2><p>Lucy's corner of WildCard DEV, where design tells a story and imagination gets room to play.</p></section>
 if(tab==='profile'&&area==='erica')return <section className="creator-features"><h2>Inventions & experiments</h2><p>Erica's lab is where strange questions become clever inventions.</p><div className="creator-features__gallery" aria-label="Erica's lab gallery"><img src="/static/EricaInventionsLab.webp" alt="Erica standing in the WildCard DEV inventions lab" width={1536} height={1051} loading="lazy" decoding="async"/><img src="/static/EricaInventionsControlRoom.webp" alt="Erica at the WildCard DEV laboratory control station" width={1536} height={1051} loading="lazy" decoding="async"/></div></section>
 return null
}
export default function CreatorPublicFeatures({area}){
 const tabs=creatorPublicTabs(area)
 const [tab,setTab]=useState(()=>{const requested=new URLSearchParams(window.location.search).get('tab');return tabs.includes(requested)?requested:tabs[0]})
 useEffect(()=>{
  if(area==='penny'||!new URLSearchParams(window.location.search).has('tab'))return
  const frame=requestAnimationFrame(()=>document.getElementById('creator-features')?.scrollIntoView({block:'start'}))
  return ()=>cancelAnimationFrame(frame)
 },[area])
 if(area==='penny')return null
 const choose=next=>{setTab(next);const url=new URL(window.location.href);url.searchParams.set('tab',next);window.history.replaceState(null,'',url)}
 return <section id="creator-features" className="creator-features__panel" aria-label="Public creative collection">
  {tabs.length>1&&<nav className="creator-features__tabs" aria-label="Creative sections">{tabs.map(id=><button key={id} type="button" aria-current={tab===id?'page':undefined} onClick={()=>choose(id)}>{creatorTabLabel(id)}</button>)}</nav>}
  <CreatorFeature area={area} tab={tab}/>
 </section>
}

