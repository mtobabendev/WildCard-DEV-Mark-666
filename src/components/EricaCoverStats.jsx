import { useEffect, useState } from 'react'
import { INITIAL_LIKES_TENTHS, formatLikes, nextLikesTenths, randomLikesDelay } from './PennyLikesCycle.js'
import { countCreatorMedia } from './creatorMediaCounts.js'
import './PennyCoverCount.css'
import './EricaCoverStats.css'

export default function EricaCoverStats({ data, name = 'Erica' }) {
  const counts = countCreatorMedia(data)
  const [likes, setLikes] = useState(INITIAL_LIKES_TENTHS)
  const [reduceMotion, setReduceMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduceMotion(preference.matches)
    preference.addEventListener('change', sync)
    return () => preference.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    if (reduceMotion) return undefined
    let timer
    let cancelled = false
    const schedule = () => {
      if (cancelled || document.hidden) return
      timer = window.setTimeout(() => {
        if (cancelled || document.hidden) return
        setLikes(nextLikesTenths)
        schedule()
      }, randomLikesDelay())
    }
    const syncVisibility = () => {
      window.clearTimeout(timer)
      if (!document.hidden) schedule()
    }
    document.addEventListener('visibilitychange', syncVisibility)
    schedule()
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [reduceMotion])
  return <div className="penny-cover-count erica-cover-stats" aria-label={name + ' media inventory and simulated popularity'} aria-live="off">
    <span className="erica-cover-stats__stat">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m3 17 5-4 4 3 4-5 5 5"/></svg>
      <span>{counts?.photos ?? '—'}</span><span className="penny-cover-count__unit">Photos</span>
    </span>
    <span className="erica-cover-stats__stat">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>
      <span>{counts?.videos ?? '—'}</span><span className="penny-cover-count__unit">Videos</span>
    </span>
    <span className="erica-cover-stats__stat penny-cover-count__like-stat">
      <span aria-hidden="true">♥</span><span key={likes} className="penny-cover-count__likes">{formatLikes(likes)}</span>
      <span className="erica-cover-stats__simulated">Simulated popularity</span>
    </span>
  </div>
}
