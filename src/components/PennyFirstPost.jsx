import { ViewportMetadataVideo } from './ViewportVideo.jsx'

const TITLE = 'A little fun with Penny'
const COPY = 'A little something from Penny, just for After Hours.'

export default function PennyFirstPost({ desktop = false, query = '' }) {
  const search = query.trim().toLowerCase()
  if (search && ![TITLE, COPY].some(text => text.toLowerCase().includes(search))) return null
  return <article className={desktop ? 'ah-desktop__post' : 'penny-fans__featured-post'} aria-label={TITLE}>
    <div style={{padding:16}}>
      <small>Penny &#9824;</small>
      <h2>{TITLE}</h2>
      <p>{COPY}</p>
      <ViewportMetadataVideo src="/static/PennyOFFun.mp4" controls playsInline aria-label={TITLE}
        style={{display:'block',width:'100%',maxHeight:'75vh',objectFit:'contain'}} />
    </div>
  </article>
}
