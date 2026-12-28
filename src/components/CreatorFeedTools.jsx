import {CREATOR_FEED_FILTERS} from '../creator-feed-state.js'
const labels={all:'All',photos:'Photos',videos:'Videos',saved:'Saved'}
export function CreatorFeedTools({filter,onFilter,query,onQuery}){
 return <header className="creator-feed__tools">
  <h2>Latest posts</h2>
  <label className="creator-feed__search"><span>Search posts</span><input type="search" value={query} onChange={e=>onQuery(e.target.value)} placeholder="Search Erica’s posts"/></label>
  <div className="creator-feed__filters" role="group" aria-label="Filter posts">{CREATOR_FEED_FILTERS.map(id=><button type="button" key={id} aria-pressed={filter===id} onClick={()=>onFilter(id)}>{labels[id]}</button>)}</div>
  {filter==='saved'&&<small>Saved on this browser</small>}
 </header>
}
export function CreatorSaveButton({title,saved,onToggle}){
 return <button type="button" className="creator-feed__save" aria-label={(saved?'Remove saved ':'Save ')+title} aria-pressed={saved} onClick={onToggle}><svg viewBox="0 0 24 24" fill={saved?'currentColor':'none'} stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg><span>{saved?'Saved':'Save'}</span></button>
}
