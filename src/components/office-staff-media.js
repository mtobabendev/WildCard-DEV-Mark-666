const VIDEO_TYPES = new Set(['video/mp4', 'video/webm'])
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const PREFIX = 'wc-vault__'

export function staffVideos(media, member) {
  const eligible = (Array.isArray(media) ? media : []).filter(item => {
    if (!item || !UUID.test(item.id || '') || !VIDEO_TYPES.has(item.type)) return false
    const name = typeof item.name === 'string' ? item.name : ''
    const marker = name.startsWith(PREFIX) ? name.slice(PREFIX.length) : ''
    const split = marker.indexOf('__')
    const tagged = split > 0 && marker.slice(split + 2) ? marker.slice(0,split) : ''
    const collection = typeof item.collection === 'string' && /^[a-zA-Z0-9 _-]{1,48}$/.test(item.collection) && item.collection.trim() === item.collection
      ? item.collection : tagged
    return collection === member.name
  })
  const intro = eligible.find(item => item.name === member.filename)
  const seen = new Set(intro ? [intro.id] : [])
  const extras = eligible.filter(item => {
    if (item.name === member.filename || seen.has(item.id)) return false
    seen.add(item.id)
    return true
  }).sort((a,b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
  return [intro || null, ...extras]
}

