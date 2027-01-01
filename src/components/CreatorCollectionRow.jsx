import {creatorTabLabel} from '../creator-profile-routes.js'
import './CreatorCollectionRow.css'

const LABELS = {
  posts: ['Latest posts', 'Feed', 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h5'],
  photos: ['Photo vault', 'Collections', 'M3 5h18v14H3zM6 16l4-5 4 4 2-2 3 3M16 9h.01'],
  videos: ['Videos', 'Collections', 'M3 5h18v14H3zM10 8l6 4-6 4z'],
  profile: ['About', 'Meet the creator', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a8 8 0 0 1 16 0v2Z'],
  music: ['Music', 'Creative studio', 'M10 18V5l10-2v13M10 18a3 3 0 1 1-3-3h3M20 16a3 3 0 1 1-3-3h3'],
  art: ['Art', 'Creative studio', 'M12 3 3 12l9 9 9-9zM12 8v8M8 12h8'],
  tarot: ['Tarot', 'Creative studio', 'M6 3h12v18H6zM12 8l3 4-3 4-3-4z'],
  memorial: ['Memorial', 'Remembering', 'M12 20S3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12Z'],
  'time-capsule': ['Time Capsule', 'Archive', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l4 2'],
}
const ERICA_COLLECTION_COVERS = {
  posts: '/static/erica-collections/erica-latest-posts.webp',
  photos: '/static/erica-collections/erica-photo-vault.webp',
  videos: '/static/erica-collections/erica-videos.webp',
}

export function CreatorCollectionCards({tabs,name,image,onOpen}) {
  return tabs.map(id => {
    const [label,caption,path] = LABELS[id] || [creatorTabLabel(id),'Collection',LABELS.posts[2]]
    const cover = id==='profile' ? image : name==='Erica' ? ERICA_COLLECTION_COVERS[id] : undefined
    return <button key={id} type="button" className={'creator-collection-card creator-collection-card--'+id+(cover?' creator-collection-card--artwork':'')}
      onClick={()=>onOpen(id)} aria-label={name+' — '+label}>
      {cover?<img src={cover} alt="" loading="lazy"/>:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>}
      <span><small>{caption}</small><strong>{label}</strong></span>
    </button>
  })
}
export default function CreatorCollectionRow({tabs,name,image,onOpen}) {
  return <section className="creator-collections" aria-label={name+' featured collections'}>
    <header><h2>FEATURED COLLECTIONS</h2><small aria-hidden="true">↔</small></header>
    <div className="creator-collections__track" role="region" aria-label={name+' collections, scroll horizontally'} tabIndex={0}>
      <CreatorCollectionCards tabs={tabs} name={name} image={image} onOpen={onOpen}/>
    </div>
  </section>
}
