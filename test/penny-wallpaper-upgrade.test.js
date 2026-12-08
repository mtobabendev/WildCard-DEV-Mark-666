import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync, existsSync } from 'node:fs'

const source = (name) => readFileSync(new URL(name, import.meta.url), 'utf8')

test('Penny cover reuses the public first-post video on both layouts', () => {
  for (const file of ['../src/PennyAfterHours.jsx', '../src/components/AfterHoursDesktop.jsx']) {
    const contents = source(file)
    assert.ok(contents.includes('src="/static/PennyOFFun.mp4"'))
    assert.ok(contents.includes('poster="/static/PennyOFFun-poster.webp"'))
    assert.ok(contents.includes('width={512} height={576}'))
    assert.ok(contents.includes('ignoredVideoId="b478f834-2cd2-4a8c-a544-f19445acce65"'))
    assert.ok(!contents.includes('wc-vault__Penny Cover Art__5066.mp4'))
  }
  const managed=source('../src/components/ManagedCreatorContent.jsx')
  assert.ok(managed.includes('video.id!==ignoredVideoId'))
  assert.ok(managed.includes('video.id!==failedVideo'))
  assert.ok(existsSync(new URL('../public/static/PennyOFFun.mp4', import.meta.url)))
  assert.ok(existsSync(new URL('../public/static/PennyOFFun-poster.webp', import.meta.url)))
})

test('existing viewport playback is used for video error fallback without changing privacy checks', () => {
  const c = source('../src/components/ViewportVideo.jsx')
  const binder = source('../src/components/viewport-video-playback.js')
  assert.match(c, /\[src, fallbackSrc\]\.filter\(Boolean\)/)
  assert.match(c, /fallbackSrc: fallbacks/)
  assert.match(c, /fallbackSrc, viewportRef/)
  assert.match(binder, /video\.addEventListener\('error', onError\)/)
  assert.match(binder, /currentSource = fallbacks\[nextFallback\+\+\]/)
})

test('public route includes only the five-second safe teaser and still poster', () => {
  const video = new URL('../public/static/penny-wallpaper-teaser.mp4', import.meta.url)
  const poster = new URL('../public/static/penny-wallpaper-poster.webp', import.meta.url)
  assert.ok(existsSync(video))
  assert.ok(existsSync(poster))
  assert.ok(statSync(video).size > 20000 && statSync(video).size < 1000000)
  assert.ok(statSync(poster).size > 4000 && statSync(poster).size < 100000)
  assert.equal(existsSync(new URL('../public/static/PennyNewFansBanner1-silent.webm', import.meta.url)), false)
  assert.equal(existsSync(new URL('../public/static/wc-vault__Penny Cover Art__5066.mp4', import.meta.url)), false)
})

test('wallpaper fills the banner proportionally with centered cropping on both layouts', () => {
  for (const [file, selector] of [
    ['../src/PennyAfterHours.css', '.penny-fans__cover-image'],
    ['../src/components/AfterHoursDesktop.css', '.ah-desktop__cover-video'],
  ]) {
    const rule = source(file).split(selector + ' {')[1]?.split('}')[0] || ''
    assert.match(rule, /width:\s*100%/)
    assert.match(rule, /height:\s*100%/)
    assert.match(rule, /object-fit:\s*cover/)
    assert.match(rule, /object-position:\s*center;/)
  }
})
