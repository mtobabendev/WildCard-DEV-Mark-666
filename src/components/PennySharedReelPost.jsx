const CAPTION = 'THIS girl has the WildCard DEV attitude! 💋😈'
const ORIGINAL = 'https://www.instagram.com/reel/DfstZOICYMz/'

export const PENNY_SHARED_REEL={id:'builtin:shared-reel',title:CAPTION,body:CAPTION}

export default function PennySharedReelPost({desktop = false, query = '', actions}) {
  const search = query.trim().toLowerCase()
  if (search && !CAPTION.toLowerCase().includes(search)) return null
  return <article className={desktop ? 'ah-desktop__post' : 'penny-fans__featured-post'} aria-label={CAPTION}>
    <div style={{padding:16}}>
      <small>Penny &#9824;</small>
      <p>{CAPTION}</p>
      <iframe src={ORIGINAL+'embed/'} title="Penny's shared Instagram reel"
        loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen; encrypted-media"
        allowFullScreen style={{display:'block',width:'100%',maxWidth:360,height:'min(145vw,560px)',minHeight:290,margin:'12px auto',border:0,borderRadius:8}} />
      <a href={ORIGINAL} target="_blank" rel="noopener noreferrer">Watch original on Instagram ↗</a>
    </div>
    {actions}
  </article>
}
