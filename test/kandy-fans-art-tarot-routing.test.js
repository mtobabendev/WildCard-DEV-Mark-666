import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')

test('Kandy homepage spinner points Fans and Music to After Hours, and Art & Tarot to the unified profile', () => {
  const app = read('src/App.jsx')
  const styles = read('src/styles.css')
  assert.match(app, /kandy-link-card--fans" href="\/kandy\/after-hours"/)
  assert.match(app, /kandy-link-card--music" href="\/kandy\/after-hours\?tab=music"/)
  assert.match(app, /kandy-link-card--tarot" href="\/kandy\/after-hours\?tab=tarot"/)
  assert.match(app, /kandy-link-card--stripagram/)
  assert.match(app, /kandy-link-card--suno/)
  assert.doesNotMatch(app, /kandy-link-card--play"|kandy-link-card--apple"/)
  assert.match(styles, /"facebook hub suno"[\s\S]*"music hub tarot"[\s\S]*"fans hub stripagram"/)
  assert.match(styles, /\.kandy-link-card--music \{[\s\S]*?grid-area: music;/)
  assert.match(styles, /\.kandy-link-card--tarot \{[\s\S]*?grid-area: tarot;/)
  assert.match(styles, /\.mini-spinner--kandy \.mini-spinner-track > a:nth-child\(6\)/)
})

test('Kandy public creative features preserve tarot, art and Suno releases; member music remains hosted',()=>{
 const features=read('src/components/CreatorPublicFeatures.jsx'), guest=read('src/components/AfterHoursPublicProfile.jsx'), member=read('src/AfterHoursPrivateArea.jsx')
 assert.ok(features.includes('src="/static/KandyRealTarotHot.webm"'))
 assert.ok(features.includes('<TarotChamber host="kandy"'))
 for(const url of ['https://suno.com/s/JwxHfnS6IWD0exoW','https://suno.com/song/34d73d33-56ab-4beb-adab-cde275ca1ad3?sh=HRAX1Ir73RfDIBmF','https://suno.com/s/8wuDm8yj3GZIab9M'])assert.ok(features.includes(url))
 assert.ok(guest.includes('<CreatorPublicFeatures area={area}'))
 assert.ok(member.includes("<CreatorFeature area={area} tab={tab} member"))
 assert.ok(member.includes("tab === 'music' ? 'music'"))
})
