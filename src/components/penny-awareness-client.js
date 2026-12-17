import { useEffect, useState } from 'react'
import { CITIES, SIGNS, horoscope } from './penny-awareness-data.js'

const PREF = 'wildcard:awareness:v1'
const REFRESH = {weather:900000,alerts:300000,news:900000}
const memory = new Map()

// Share only identical in-flight public requests. Each consumer retains its
// own cancellation; the underlying request stops when the last consumer leaves.
export function createAwarenessRequestPool() {
  const pending=new Map()
  return function request(key,load,signal) {
    if(signal?.aborted)return Promise.reject(signal.reason)
    let entry=pending.get(key)
    if(!entry){
      const controller=new AbortController()
      entry={controller,users:0}
      const current=entry
      pending.set(key,current)
      current.promise=Promise.resolve().then(()=>load(controller.signal)).finally(()=>{
        if(pending.get(key)===current)pending.delete(key)
      })
    }
    const current=entry
    current.users++
    let released=false
    const release=()=>{
      if(released)return
      released=true
      signal?.removeEventListener('abort',release)
      if(--current.users===0&&pending.get(key)===current){
        pending.delete(key)
        current.controller.abort()
      }
    }
    signal?.addEventListener('abort',release,{once:true})
    return current.promise.finally(release)
  }
}
const requestAwareness=createAwarenessRequestPool()
function loadPrefs() {
  try {
    const p=JSON.parse(localStorage.getItem(PREF)||'{}')
    return {city:Object.hasOwn(CITIES,p?.city)?p.city:'omaha',sign:SIGNS.includes(p?.sign)?p.sign:'Scorpio'}
  } catch {return {city:'omaha',sign:'Scorpio'}}
}
function fresh(card,now) {return card&&typeof card.text==='string'&&Number.isFinite(Date.parse(card.expiresAt))&&Date.parse(card.expiresAt)>now}
function read(key) {
  const entry=memory.get(key)
  return entry?.cards||[]
}
// Preserve the state identity when a cached or empty result adds nothing.
export function mergeAwarenessCards(old,kind,cards) {
  return old[kind]===cards||(!old[kind].length&&!cards.length)?old:{...old,[kind]:cards}
}

// Stop the actual timers while hidden, rather than waking up just to return.
export function bindAwarenessPolling(refresh,abort,{page=document,schedule=(fn,ms)=>window.setInterval(fn,ms),cancel=id=>window.clearInterval(id)}={}) {
  const timers=[]
  let disposed=false
  const stop=()=>{for(const timer of timers.splice(0))cancel(timer)}
  const sync=()=>{
    stop()
    if(disposed)return
    if(page.hidden){abort();return}
    for(const [kind,interval] of Object.entries(REFRESH)){
      refresh(kind)
      timers.push(schedule(()=>{if(!disposed&&!page.hidden)refresh(kind)},interval))
    }
  }
  page.addEventListener('visibilitychange',sync)
  sync()
  return ()=>{disposed=true;stop();page.removeEventListener('visibilitychange',sync);abort()}
}

export function usePennyAwareness(endpoint,clock) {
  const [prefs,setPrefs]=useState(loadPrefs)
  const [data,setData]=useState({weather:[],alerts:[],news:[]})
  function choose(key,value) {
    setPrefs(prev=>{const next={...prev,[key]:value};try{localStorage.setItem(PREF,JSON.stringify(next))}catch{}return next})
  }
  useEffect(()=>{
    let disposed=false
    const controllers=new Map()
    const keys=Object.fromEntries(Object.keys(REFRESH).map(kind=>[kind,endpoint+'?kind='+kind+(kind==='news'?'':'&city='+encodeURIComponent(prefs.city))]))
    const update=(kind,cards)=>{if(!disposed)setData(old=>mergeAwarenessCards(old,kind,cards))}
    setData(Object.fromEntries(Object.keys(REFRESH).map(kind=>[kind,read(keys[kind])])))
    async function refresh(kind) {
      if(disposed||document.hidden||controllers.has(kind))return
      const key=keys[kind],cached=memory.get(key)
      if(cached&&Date.now()-cached.at<REFRESH[kind]){update(kind,cached.cards);return}
      const controller=new AbortController();controllers.set(kind,controller)
      try {
        const cards=await requestAwareness(key,async signal=>{
          const res=await fetch(key,{credentials:'omit',signal})
          if(!res.ok)throw Error('unavailable')
          const result=await res.json()
          if(result.kind!==kind||!Array.isArray(result.cards))throw Error('invalid response')
          const cards=result.cards.filter(c=>fresh(c,Date.now())).slice(0,5)
          if(!signal.aborted)memory.set(key,{at:Date.now(),cards})
          return cards
        },controller.signal)
        if(!disposed&&!controller.signal.aborted)update(kind,cards)
      }catch{if(!controller.signal.aborted)update(kind,[])}
      finally{if(controllers.get(kind)===controller)controllers.delete(kind)}
    }
    const abort=()=>{for(const c of controllers.values())c.abort();controllers.clear()}
    const stop=bindAwarenessPolling(refresh,abort)
    return ()=>{disposed=true;stop()}
  },[endpoint,prefs.city])
  const now=clock.getTime()
  const matching=c=>c.label.endsWith(CITIES[prefs.city].label)
  return {prefs,choose,alerts:data.alerts.filter(c=>fresh(c,now)&&matching(c)),cards:[...data.weather.filter(c=>fresh(c,now)&&matching(c)),...data.news.filter(c=>fresh(c,now)),horoscope(prefs.sign,clock)]}
}
