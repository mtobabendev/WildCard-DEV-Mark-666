import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
test('Penny first post precedes managed posts on both layouts', () => {
  for (const path of ['../src/PennyAfterHours.jsx', '../src/components/AfterHoursDesktop.jsx']) {
    const code = read(path)
    const first = code.indexOf('<PennyFirstPost')
    assert.ok(first >= 0 && first < code.indexOf('<ManagedPosts'))
  }
  const post = read('../src/components/PennyFirstPost.jsx')
  assert.match(post, /src="\/static\/PennyOFFun\.mp4"/)
  assert.match(post, /<ViewportVideo[^>]*loop budgeted respectReducedMotion/)
  assert.doesNotMatch(post, /\bcontrols\b/)
  assert.doesNotMatch(post, /pennyPrivateMedia|api\/afterhours/)
})
test('Both optimized clips ship as static media', () => {
  for (const [name, max] of [['PennyOFFun.mp4', 1400000], ['NursePenny.mp4', 250000]]) {
    const path = new URL('../public/static/' + name, import.meta.url)
    assert.ok(statSync(path).size < max)
    assert.equal(readFileSync(path).subarray(4,8).toString(), 'ftyp')
  }
})

test('Penny shares the requested Instagram reel as its own post on both layouts', () => {
  const component = read('../src/components/PennySharedReelPost.jsx')
  assert.match(component, /THIS girl has the WildCard DEV attitude! 💋😈/)
  assert.match(component, /https:\/\/www\.instagram\.com\/reel\/DfstZOICYMz\//)
  assert.match(component, /loading="lazy"/)
  assert.match(component, /href=\{ORIGINAL\} target="_blank" rel="noopener noreferrer"/)
  assert.match(read('../src/PennyAfterHours.jsx'), /sharedVisible&&<PennySharedReelPost actions=\{savePost/)
  assert.match(read('../src/components/AfterHoursDesktop.jsx'), /sharedVisible&&<PennySharedReelPost desktop actions=\{savePost/)
})
