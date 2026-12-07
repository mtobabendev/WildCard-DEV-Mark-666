// The archive is rendered only from Ashley's server-authorized media catalog.
export const ASHLEY_ARCHIVE = [
  ['AshleyKandyHot.webm', 'Ashley & Kandy', 'The first new addition to the Time Capsule.'],
  ['AshleyKandyHot2-optimized.webm', 'Ashley & Kandy II', 'Another moment together.'],
  ['NaughtyAshley.webm', 'Naughty Ashley', 'An after-hours moment with Ashley.'],
  ['AshleyPennyKandyClub.webm', 'Ashley, Penny & Kandy | Club Night', 'A night out together.'],
  ['AshleyIntroLoopmp4.webm', 'The Introduction', 'A familiar beginning.'],
  ['AshleyHotLoop.webm', 'Another Moment', 'Another glimpse of Ashley.'],
]
const prefix = 'wc-vault__Time Capsule__'
export function ashleyArchivePosts(data) {
  const assigned = new Set(data.content.posts.map(post => post.mediaId))
  return ASHLEY_ARCHIVE.flatMap(([file, title, body]) => {
    const item = data.media.find(media => media.name === prefix + file && media.type === 'video/webm')
    return item && !assigned.has(item.id)
      ? [{ id: 'time-capsule-' + item.id, title, body, mediaId: item.id }]
      : []
  })
}

// The dedicated Time Capsule also includes additional catalog media in that collection.
// Preserve any Owner-authored post and avoid listing the same media twice.
export function ashleyTimeCapsulePosts(data) {
  const items=data.media.filter(item=>item.name?.startsWith(prefix)&&/^(image|video)\//.test(item.type))
  const ids=new Set(items.map(item=>item.id))
  const assigned=data.content.posts.filter(post=>ids.has(post.mediaId))
  const builtins=ashleyArchivePosts(data)
  const listed=new Set([...assigned,...builtins].map(post=>post.mediaId))
  return [...assigned,...builtins,...items.filter(item=>!listed.has(item.id)).map(item=>({
    id:'time-capsule-'+item.id, mediaId:item.id,
    title:item.name.slice(prefix.length).replace(/\.[^.]+$/,'').replace(/[-_]/g,' '),body:'',
  }))]
}
