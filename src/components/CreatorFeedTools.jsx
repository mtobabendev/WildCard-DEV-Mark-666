import {useState} from 'react'
import {CREATOR_FEED_FILTERS,readSavedCreatorPosts,writeSavedCreatorPosts} from '../creator-feed-state.js'

// A single browser-local save namespace per creator, shared between layouts.
export function useCreatorFeed(area){
 const [query,setQuery]=useState(''),[filter,setFilter]=useState('all')
 const [saved,setSaved]=useState(()=>{try{return readSavedCreatorPosts(window.localStorage,area)}catch{return []}})
 const [notice,setNotice]=useState('')
 function toggle(id){
  const next=saved.includes(id)?saved.filter(item=>item!==id):[id,...saved].slice(0,500)
  setSaved(next)
  let stored=false
  try{stored=writeSavedCreatorPosts(window.localStorage,area,next)}catch{}
  setNotice(stored?'':'Saved for this visit only; browser storage is unavailable.')
 }
 function reset(){setQuery('');setFilter('all')}
 return {query,setQuery,filter,setFilter,saved,toggle,notice,reset}
}
const labels={all:'All',photos:'Photos',videos:'Videos',saved:'Saved'}
export function CreatorFeedTools({name='Creator',filter,onFilter,query,onQuery}){
 return <header className="creator-feed__tools">
  <h2>Latest posts</h2>
  <label className="creator-feed__search"><span>Search posts</span><input type="search" value={query} onChange={e=>onQuery(e.target.value)} placeholder={'Search '+name+'’s posts'}/></label>
  <div className="creator-feed__filters" role="group" aria-label="Filter posts">{CREATOR_FEED_FILTERS.map(id=><button type="button" key={id} aria-pressed={filter===id} onClick={()=>onFilter(id)}>{labels[id]}</button>)}</div>
  {filter==='saved'&&<small>Saved on this browser</small>}
 </header>
}
export function CreatorSaveButton({title,saved,onToggle}){
 return <button type="button" className="creator-feed__save" aria-label={(saved?'Remove saved ':'Save ')+title} aria-pressed={saved} onClick={onToggle}><svg viewBox="0 0 24 24" fill={saved?'currentColor':'none'} stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg><span>{saved?'Saved':'Save'}</span></button>
}
