import {useEffect, useRef, useState} from 'react'
import {CREATOR_IDS} from '../creator-profile-routes.js'
import {LABEL} from './AfterHoursPublicProfile.jsx'
import {FRIENDS, PennyFriendCard} from './PennyFriends.jsx'
import './CreatorCarousel.css'

const BRAND_ART = '/static/wildcard-logo-main.png'
const MANAGED_AREAS = ['beth', 'jenna', 'annie', 'ling']

function creatorPanel(id, area, member) {
  const profile = LABEL[id]
  const url = '/' + id + '/after-hours'
  // A guest gets only the same artwork used on the public profile.
  // Member cards reuse the existing friend loops and protected managed artwork.
  const original = member ? FRIENDS.find(friend => friend.url === url) : null
  const image = original?.image || profile.image
  return {
    ...original,
    name: profile.short,
    headline: profile.headline,
    initial: profile.short[0],
    url,
    platform: 'WildCard DEV',
    image,
    avatarImage: id === 'penny' ? '/static/NursePennyPortrait.jpg' : image === BRAND_ART ? null : image,
    videos: member ? (id === 'penny' ? {cover: '/static/penny-wallpaper-teaser.mp4', avatar: '/static/penny-wallpaper-teaser.mp4', avatarOffset: 10} : original?.videos) : undefined,
    managedArea: member ? (original?.managedArea || (MANAGED_AREAS.includes(id) ? id : undefined)) : undefined,
    current: id === area,
    panel: true,
  }
}

export default function CreatorCarousel({area, member = false}) {
  const trackRef = useRef(null)
  const [active, setActive] = useState(0)
  const cards = CREATOR_IDS
  const sync = () => {
    const track = trackRef.current
    const children = track?.children
    if (!children?.length) return
    const origin = children[0].offsetLeft
    let nearest = 0
    for (let index = 1; index < children.length; index++) {
      if (Math.abs(children[index].offsetLeft - origin - track.scrollLeft) <
          Math.abs(children[nearest].offsetLeft - origin - track.scrollLeft)) nearest = index
    }
    setActive(nearest)
  }
  useEffect(() => {
    const track = trackRef.current
    if (!track || !('ResizeObserver' in window)) return
    const observer = new ResizeObserver(sync)
    observer.observe(track)
    return () => observer.disconnect()
  }, [])

  function move(index) {
    const track = trackRef.current
    const target = track?.children[Math.max(0, Math.min(cards.length - 1, index))]
    if (!track || !target) return
    track.scrollTo({left: target.offsetLeft - track.children[0].offsetLeft,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'})
  }

  function onKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const next = {ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: cards.length - 1}[event.key]
    if (next === undefined) return
    event.preventDefault()
    move(next)
  }

  return <section className="creator-carousel" aria-label="WildCard creator carousel">
    <header className="creator-carousel__header">
      <h2>WildCard creators</h2>
      <div className="creator-carousel__controls">
        <button type="button" aria-label="Previous creator" disabled={active === 0} onClick={() => move(active - 1)}>‹</button>
        <button type="button" aria-label="Next creator" disabled={active === cards.length - 1} onClick={() => move(active + 1)}>›</button>
      </div>
    </header>
    <div ref={trackRef} className="creator-carousel__track" role="region"
      aria-label="Creator panels, swipe or use arrow keys" tabIndex={0} onScroll={sync} onKeyDown={onKeyDown}>
      {cards.map(id => <PennyFriendCard key={id} friend={creatorPanel(id, area, member)} />)}
    </div>
    <div className="creator-carousel__positions" role="group" aria-label="Choose a creator">
      {cards.map((id, index) => <button key={id} type="button" aria-label={'Show ' + LABEL[id].short}
        aria-pressed={index === active} onClick={() => move(index)}><span aria-hidden="true" /></button>)}
    </div>
  </section>
}
