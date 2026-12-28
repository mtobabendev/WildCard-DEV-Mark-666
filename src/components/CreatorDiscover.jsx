import CreatorVipLink from './CreatorVipLink.jsx'
import {useRef,useState} from 'react'
import {CREATOR_IDS} from '../creator-profile-routes.js'
import {LABEL} from './AfterHoursPublicProfile.jsx'
import './CreatorDiscover.css'
import {useLiveRooms,liveHref} from './CreatorLiveStatus.jsx'

// Existing public creator profiles are the source of truth. Links always enter
// each creator's own access gate; the discover panel never loads private media.
export default function CreatorDiscover({area,desktop=false}){
 const dialog=useRef(null),button=useRef(null)
 const [open,setOpen]=useState(false),[query,setQuery]=useState('')
 const liveRooms=useLiveRooms(open)
 const ordered=[...CREATOR_IDS.filter(id=>id!==area),...CREATOR_IDS.filter(id=>id===area)]
 const needle=query.trim().toLowerCase()
 const results=ordered.filter(id=>[LABEL[id]?.name,LABEL[id]?.headline,id].join(' ').toLowerCase().includes(needle))
 function show(){setQuery('');dialog.current?.showModal();setOpen(true)}
 function close(){dialog.current?.close();setOpen(false)}
 return <>
   <button ref={button} type="button" className={'creator-discover__trigger'+(desktop?' creator-discover__trigger--desktop':'')} onClick={show} aria-haspopup="dialog" aria-expanded={open}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/></svg><span>Discover</span>
   </button>
   <dialog ref={dialog} className="creator-discover" aria-label="Discover WildCard creators" onClose={()=>{setOpen(false);button.current?.focus()}} onClick={e=>{if(e.target===dialog.current)close()}}>
     <section className="creator-discover__panel">
       <header><div><small>♠ WildCard DEV</small><h2>Discover creators</h2></div><button type="button" onClick={close} aria-label="Close Discover">×</button></header>
       <label>Find a creator<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name or interest"/></label>
       {liveRooms.some(room=>results.includes(room.area))&&<nav className="creator-live-discover" aria-label="Live broadcasts">{liveRooms.filter(room=>results.includes(room.area)).map(room=><a className="creator-live-link" key={room.area} href={liveHref(room.area)}><span aria-hidden="true"/>Watch {LABEL[room.area].short} live</a>)}</nav>}
       <nav className="creator-vip-directory" aria-label="VIP channels">{results.map(id=><CreatorVipLink key={id} area={id} name={LABEL[id].short}/>)}</nav>
       <div className="creator-discover__grid">
         {results.map(id=>{const profile=LABEL[id];return <a key={id} href={'/'+id+'/after-hours'} className="creator-discover__card" aria-current={id===area?'page':undefined}>
           <img src={profile.image} alt="" loading="lazy" decoding="async"/>
           <div><strong>{profile.short} ♠</strong><small>{profile.headline}</small>{id===area&&<span>Current profile</span>}</div>
         </a>})}
       </div>
       {!results.length&&<p role="status">No matching creators.</p>}
       <a className="creator-discover__directory" href="/creators">Full creator directory ↗</a>
     </section>
   </dialog>
 </>
}

