// Count the authenticated Party ready-media catalog, not preview posters,
// decorative counter values or a count of posts. An unavailable catalog is not zero.
export function countCreatorMedia(data) {
  if (!Number.isSafeInteger(data?.revision) || data.inventoryUnavailable || !Array.isArray(data.media)) return null
  const counts = { photos: 0, videos: 0 }
  const seen = new Set()
  for (const item of data.media) {
    if (!item?.id || typeof item.type !== 'string' || seen.has(item.id)) continue
    if (item.type.startsWith('image/')) counts.photos++
    else if (item.type.startsWith('video/')) counts.videos++
    else continue
    seen.add(item.id)
  }
  return counts
}
