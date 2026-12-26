import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { countCreatorMedia } from '../src/components/creatorMediaCounts.js'
import { INITIAL_LIKES_TENTHS, formatLikes, nextLikesTenths, randomLikesDelay } from '../src/components/PennyLikesCycle.js'
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')

test('Erica counts actual ready catalog photos and videos, not posts, audio, duplicate media or unavailable catalogs', () => {
  const record = { revision: 1, content: { posts: Array(20) }, media: [
    { id: 'a', type: 'image/webp' }, { id: 'b', type: 'video/mp4' },
    { id: 'a', type: 'image/webp' }, { id: 'c', type: 'audio/mpeg' }
  ] }
  assert.deepEqual(countCreatorMedia(record), { photos: 1, videos: 1 })
  assert.deepEqual(countCreatorMedia({ ...record, media: [...record.media, { id: 'd', type: 'video/webm' }] }), { photos: 1, videos: 2 })
  assert.deepEqual(countCreatorMedia({ ...record, media: [] }), { photos: 0, videos: 0 })
  assert.equal(countCreatorMedia({ media: [] }), null)
  assert.equal(countCreatorMedia({ ...record, inventoryUnavailable: true }), null)
})

test('both Erica and Lucy member covers use the real catalog and the isolated refresh; public cover stays private', () => {
  const member = read('src/AfterHoursPrivateArea.jsx')
  assert.equal([...member.matchAll(/creatorStats && <EricaCoverStats data=\{managed\} name=\{name\} \/>/g)].length, 2)
  assert.match(member, /const creatorStats = area === 'erica' \|\| area === 'lucy'/)
  assert.match(member, /useManagedContent\(area, creatorStats \? 60_000 : 0\)/)
  assert.doesNotMatch(read('src/components/AfterHoursPublicProfile.jsx'), /EricaCoverStats/)
  const managed = read('src/components/ManagedCreatorContent.jsx')
  assert.match(managed, /active && refreshMs && !document.hidden/)
  assert.match(managed, /request\?\.abort\(\)/)
  assert.match(managed, /inventoryUnavailable:true/)
  assert.match(managed, /document.removeEventListener\('visibilitychange',onVisibility\)/)
})

test('decorative popularity is labeled and reuses Penny timing, visibility and reduced motion behavior', () => {
  assert.equal(formatLikes(INITIAL_LIKES_TENTHS), '216K')
  assert.equal(formatLikes(nextLikesTenths(INITIAL_LIKES_TENTHS)), '216.1K')
  assert.equal(randomLikesDelay(() => 0), 1000)
  assert.equal(randomLikesDelay(() => .999999), 6000)
  const stats = read('src/components/EricaCoverStats.jsx')
  assert.match(stats, /Simulated popularity/)
  assert.match(stats, /setLikes\(nextLikesTenths\)/)
  assert.match(stats, /randomLikesDelay\(\)/)
  assert.match(stats, /if \(reduceMotion\)/)
  assert.match(stats, /document\.hidden/)
  assert.match(stats, /clearTimeout\(timer\)/)
})
