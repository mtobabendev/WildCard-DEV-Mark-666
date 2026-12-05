import { useCallback,useEffect,useState } from 'react'
import ViewportVideo from './ViewportVideo.jsx'
const PARTY='https://party.wildcarddev.com'
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const empty={content:{bannerId:null,coverVideoId:null,avatarId:null,profileVideoId:null,posts:[]},media:[]}
export function useManagedContent(area) {
  const [record,setRecord]=useState(null)
  useEffect(()=>{
    let active=true
    setRecord(null)
    fetch(PARTY+'/api/afterhours/creator-content?area='+encodeURIComponent(area),{credentials:'include',cache:'no-store'})
      .then(async r=>{if(!r.ok)throw Error('Content unavailable');return r.json()})
      .then(d=>{if(active&&d?.content&&Array.isArray(d.content.posts)&&Array.isArray(d.media))setRecord({area,data:d})})
      .catch(()=>{})
    return ()=>{active=false}
  },[area])
  return record?.area===area?record.data:empty
}
const src=id=>PARTY+'/api/afterhours/media?id='+encodeURIComponent(id)
function lookup(data,id){return typeof id==='string'&&UUID.test(id)?data.media.find(x=>x.id===id):null}
export function managedAsset(data,field) {
  const item=lookup(data,data.content[field])
  return item ? {...item,src:src(item.id)} : null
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
export function ManagedCover({data,className,children,fallbackPoster}) {
  const item=lookup(data,data.content.bannerId)
  const [failed,setFailed]=useState(null)
  const [failedVideo,setFailedVideo]=useState(null)
  const video=managedAsset(data,'coverVideoId')
  const markVideoFailed=useCallback(()=>setFailedVideo(video?.id),[video?.id])
  if (video && video.id!==failedVideo && ['video/mp4','video/webm'].includes(video.type)) {
    return <ManagedCoverVideo key={video.id} video={video} className={className} poster={fallbackPoster}
      onFailure={fallbackPoster ? markVideoFailed : undefined}/>
  }
  if(!item?.type?.startsWith('image/')||failed===item.id)return children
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
export function BuiltinMedia({data,id,title,children}){
  const p=builtinOverride(data,id)
  if(p.mediaMode==='none')return null
  if(p.mediaMode!=='replace')return children
  const item=lookup(data,p.mediaId)
  if(!item)return <p role="status">Assigned media unavailable.</p>
  return item.type.startsWith('image/')?<img src={src(item.id)} alt={title} loading="lazy" style={{display:'block',width:'100%',maxHeight:'75vh',objectFit:'contain'}}/>:
    <ViewportVideo key={item.id} src={src(item.id)} loop budgeted respectReducedMotion aria-label={title} style={{display:'block',width:'100%',maxHeight:'75vh',objectFit:'contain'}}/>
}
export function BuiltinLink({data,id}){
  const link=builtinOverride(data,id).link
  return typeof link==='string'&&/^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(link)?<p><a href={link}>Open page</a></p>:null
}
export function ManagedPosts({data,name,desktop=false,query=''}) {
  const search=query.trim().toLowerCase()
  return data.content.posts.filter(p=>!search||[p.title,p.body].some(x=>typeof x==='string'&&x.toLowerCase().includes(search))).map(p=>{
    const item=lookup(data,p.mediaId)
    return <article key={p.id} className={desktop?'ah-desktop__post':'penny-fans__featured-post'} aria-label={p.title}>
      <div style={{padding:16}}><small>{name} ♠</small><h2>{p.title}</h2><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{p.body}</p>
      {item?.type?.startsWith('image/')&&<img loading="lazy" src={src(item.id)} alt={p.title} style={{display:'block',maxWidth:'100%',width:'100%',maxHeight:'75vh',objectFit:'contain'}}/>}
      {item?.type?.startsWith('video/')&&<ViewportVideo key={item.id} loop budgeted respectReducedMotion src={src(item.id)} aria-label={p.title} style={{display:'block',width:'100%',maxHeight:'75vh'}}/>}
      {typeof p.link==='string'&&/^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(p.link)&&<p><a href={p.link}>Open page ↗</a></p>}</div>
    </article>
  })
}

export function ManagedProfileVideo({data}) {
  const item=lookup(data,data.content.profileVideoId)
  const [failed,setFailed]=useState(null)
  const markFailed=useCallback(()=>setFailed(item?.id),[item?.id])
  if (!item || !['video/mp4','video/webm'].includes(item.type)) return null
  return <section aria-label="Profile video" style={{margin:'1rem 0'}}>
    {failed===item.id ? <p role="status">Profile video unavailable.</p> :
      <ViewportVideo key={item.id} loop budgeted respectReducedMotion src={src(item.id)}
        aria-label="Profile video" onPlaybackFailure={markFailed}
        style={{display:'block',width:'100%',maxHeight:'75dvh',objectFit:'contain',background:'#100a18',borderRadius:12}} />}
  </section>
}
