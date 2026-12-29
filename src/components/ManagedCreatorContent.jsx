import { useCallback,useEffect,useState } from 'react'
import ViewportVideo from './ViewportVideo.jsx'
import {CreatorSaveButton} from './CreatorFeedTools.jsx'
import {isLockedMedia,paidMediaLink} from '../creator-paid-media.js'
import './ManagedCreatorContent.css'
const PARTY='https://party.wildcarddev.com'
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const empty={content:{bannerId:null,coverVideoId:null,avatarId:null,profileVideoId:null,posts:[]},media:[]}
export function useManagedContent(area, refreshMs = 0, enabled = true) {
  const [record,setRecord]=useState(null)
  useEffect(()=>{
    let active=true
    let timer,request
    setRecord(null)
    if (!enabled) return
    const stop=()=>{
      window.clearTimeout(timer)
      request?.abort()
      request=undefined
    }
    const refresh=async()=>{
      if(!active || request || (refreshMs && document.hidden))return
      const controller=new AbortController()
      request=controller
      try {
        const r=await fetch(PARTY+'/api/afterhours/creator-content?area='+encodeURIComponent(area),{credentials:'include',cache:'no-store',signal:controller.signal})
        if(!active || controller.signal.aborted)return
        if(r.status===401 || r.status===403){setRecord(null);return}
        if(!r.ok)throw Error('Content unavailable')
        const d=await r.json()
        if(!d?.content || !Array.isArray(d.content.posts) || !Array.isArray(d.media))throw Error('Invalid content')
        if(active && !controller.signal.aborted)setRecord({area,data:{...d,area}})
      }catch{
        // Keep the existing cover/feed on temporary failures, but don't pass old totals off as live.
        if(refreshMs && active && !controller.signal.aborted)setRecord(old=>
          old?.area===area?{area,data:{...old.data,inventoryUnavailable:true}}:old)
      }finally{
        if(request===controller){
          request=undefined
          if(active && refreshMs && !document.hidden)timer=window.setTimeout(refresh,refreshMs)
        }
      }
    }
    const onVisibility=()=>{
      stop()
      if(!document.hidden)refresh()
    }
    if(refreshMs)document.addEventListener('visibilitychange',onVisibility)
    refresh()
    return ()=>{
      active=false
      stop()
      if(refreshMs)document.removeEventListener('visibilitychange',onVisibility)
    }
  },[area,refreshMs,enabled])
  return enabled&&record?.area===area?record.data:empty
}
const src=id=>PARTY+'/api/afterhours/media?id='+encodeURIComponent(id)
function lookup(data,id){return typeof id==='string'&&UUID.test(id)?data.media.find(x=>x.id===id):null}
export function managedAsset(data,field) {
  const item=lookup(data,data.content[field])
  return item && !isLockedMedia(item) ? {...item,src:src(item.id)} : null
}
// A new asset gets a fresh element and playback state.
function ManagedCoverVideo({video,className,poster,onFailure}) {
  const [paused,setPaused]=useState(false)
  const [problem,setProblem]=useState('')
  const [retry,setRetry]=useState(0)
  const fail=useCallback(()=>{
    if(onFailure){onFailure();return}
    setPaused(true);setProblem('Cover video could not be played. Tap to retry.')
  },[onFailure])
  return <>
    <ViewportVideo key={retry} className={className} src={video.src} poster={poster}
      loop respectReducedMotion active={!paused} aria-label="Creator cover video"
      onPlaybackFailure={fail} onPlaying={()=>setProblem('')} />
    <button type="button" className={className==='ah-desktop__cover-video'?'ah-desktop__cover-pause':'penny-fans__cover-control'}
      aria-pressed={paused} aria-label={paused?'Resume cover animation':'Pause cover animation'} title={problem||undefined}
      onClick={()=>{if(problem){setRetry(value=>value+1);setProblem('')}setPaused(value=>!value)}}>&#128520;</button>
    {problem&&<span role="status" style={{position:'absolute',bottom:8,left:8,zIndex:3,background:'#22152c',color:'white',padding:4,fontSize:12}}>{problem}</span>}
  </>
}
export function ManagedCover({data,className,children,fallbackPoster,ignoredVideoId}) {
  const item=lookup(data,data.content.bannerId)
  const [failed,setFailed]=useState(null)
  const [failedVideo,setFailedVideo]=useState(null)
  const video=managedAsset(data,'coverVideoId')
  const markVideoFailed=useCallback(()=>setFailedVideo(video?.id),[video?.id])
  if (video && video.id!==failedVideo && video.id!==ignoredVideoId && ['video/mp4','video/webm'].includes(video.type)) {
    return <ManagedCoverVideo key={video.id} video={video} className={className} poster={fallbackPoster}
      onFailure={fallbackPoster ? markVideoFailed : undefined}/>
  }
  if(!item?.type?.startsWith('image/')||isLockedMedia(item)||failed===item.id)return children
  return <img className={className} src={src(item.id)} alt="Creator cover" onError={()=>setFailed(item.id)}/>
}
// Built-in posts remain in their original layout unless the Owner explicitly replaces their media.
export function builtinOverride(data,id){return data?.content?.postOverrides?.[id]??{}}
export function builtinVisible(data,id){return builtinOverride(data,id).hidden!==true}
export function builtinCopy(data,id,defaults){const p=builtinOverride(data,id);return {...defaults,title:p.title??defaults.title,copy:p.body??defaults.copy}}
export function BuiltinBody({data,id,children}){
  const body=builtinOverride(data,id).body
  return typeof body==='string'?<p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{body}</p>:children
}
function PaidAttachment({area,item}) {
  const link=paidMediaLink(area,item)
  if(!link)return <p role="status">Locked attachment unavailable.</p>
  return <section className="creator-paid-attachment" aria-label="PennyCoin locked attachment">
    <span aria-hidden="true" className="creator-paid-attachment__symbol">♠</span>
    <strong>Locked {item.type?.startsWith('video/')?'video':'photo'}</strong>
    <a href={link}>Unlock · {Number(item.pnyPrice).toLocaleString()} PNY</a>
    <small>Use free PennyCoin. No real-money payment.</small>
  </section>
}
export function BuiltinMedia({data,id,title,children}){
  const p=builtinOverride(data,id)
  if(p.mediaMode==='none')return null
  if(p.mediaMode!=='replace')return children
  const item=lookup(data,p.mediaId)
  if(!item)return <p role="status">Assigned media unavailable.</p>
  if(isLockedMedia(item))return <PaidAttachment area={data.area} item={item}/>
  return item.type.startsWith('image/')?<img src={src(item.id)} alt={title} loading="lazy" className="wcd-fluid-media"/>:
    <ViewportVideo key={item.id} src={src(item.id)} loop budgeted respectReducedMotion aria-label={title} className="wcd-fluid-media"/>
}
export function BuiltinLink({data,id}){
  const link=builtinOverride(data,id).link
  return typeof link==='string'&&/^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(link)?<p><a href={link}>Open page</a></p>:null
}
export function ManagedPosts({data,name,desktop=false,query='',compact=false,avatar,saved=[],onToggleSaved,posts=data.content.posts}) {
  const search=query.trim().toLowerCase()
  return posts.filter(p=>!search||[p.title,p.body].some(x=>typeof x==='string'&&x.toLowerCase().includes(search))).map(p=>{
    const item=lookup(data,p.mediaId)
    const media=isLockedMedia(item)?<PaidAttachment area={data.area} item={item}/>:<>
      {item?.type?.startsWith('image/')&&<img loading="lazy" src={src(item.id)} alt={p.title} className="wcd-fluid-media"/>}
      {item?.type?.startsWith('video/')&&<ViewportVideo key={item.id} loop budgeted respectReducedMotion src={src(item.id)} aria-label={p.title} className="wcd-fluid-media"/>}
    </>
    if(compact)return <article key={p.id} className="creator-feed__post" aria-label={p.title}>
      <header className="creator-member__post-header"><img src={avatar} alt="" loading="lazy"/><div><strong>{name} ♠</strong></div></header>
      <div className="creator-feed__copy"><h3>{p.title}</h3><p>{p.body}</p></div>
      {media}
      <footer className="creator-feed__actions">{typeof p.link==='string'&&/^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(p.link)&&<a href={p.link}>Open page ↗</a>}<CreatorSaveButton title={p.title} saved={saved.includes(p.id)} onToggle={()=>onToggleSaved(p.id)}/></footer>
    </article>
    return <article key={p.id} className={desktop?'ah-desktop__post':'penny-fans__featured-post'} aria-label={p.title}>
      <div style={{padding:16}}><small>{name} ♠</small><h2>{p.title}</h2><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{p.body}</p>
      {media}
      {typeof p.link==='string'&&/^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(p.link)&&<p><a href={p.link}>Open page ↗</a></p>}</div>
    </article>
  })
}

export function ManagedProfileVideo({data}) {
  const item=lookup(data,data.content.profileVideoId)
  const [failed,setFailed]=useState(null)
  const markFailed=useCallback(()=>setFailed(item?.id),[item?.id])
  if (!item || !['video/mp4','video/webm'].includes(item.type)) return null
  if(isLockedMedia(item))return null
  return <section aria-label="Profile video" style={{margin:'1rem 0'}}>
    {failed===item.id ? <p role="status">Profile video unavailable.</p> :
      <ViewportVideo key={item.id} loop budgeted respectReducedMotion src={src(item.id)}
        aria-label="Profile video" onPlaybackFailure={markFailed}
        className="wcd-fluid-media" style={{borderRadius:12}} />}
  </section>
}
