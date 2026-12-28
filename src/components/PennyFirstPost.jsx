import ViewportVideo from './ViewportVideo.jsx'

const TITLE = 'A little fun with Penny'
const COPY = 'A little something from Penny, just for After Hours.'

export const PENNY_FIRST_POST={id:'builtin:first',title:TITLE,body:COPY}

export default function PennyFirstPost({ desktop = false, query = '', actions }) {
  const search = query.trim().toLowerCase()
  if (search && ![TITLE, COPY].some(text => text.toLowerCase().includes(search))) return null
  return <article className={desktop ? 'ah-desktop__post' : 'penny-fans__featured-post'} aria-label={TITLE}>
    <div style={{padding:16}}>
      <small>Penny &#9824;</small>
      <h2>{TITLE}</h2>
      <p>{COPY}</p>
      <ViewportVideo src="/static/PennyOFFun.mp4" poster="/static/PennyOFFun-poster.webp" loop budgeted respectReducedMotion width={512} height={576} aria-label={TITLE}
        className="wcd-fluid-media" />
    </div>
    {actions}
  </article>
}
