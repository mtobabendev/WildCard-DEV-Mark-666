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
