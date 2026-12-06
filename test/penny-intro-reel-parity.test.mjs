import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const source = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')

test('desktop and mobile show the same Penny bio and More Info, with reel moved into featured row', () => {
  const desktop = source('src/components/AfterHoursDesktop.jsx')
  const mobile = source('src/PennyAfterHours.jsx')
  const shared = source('src/components/PennyAfterHoursIntro.jsx')
  const spotlight = source('src/components/PennySpotlightRow.jsx')

  for (const layout of [desktop, mobile]) {
    assert.match(layout, /import \{ PennyAfterHoursBio, PennyAfterHoursMoreInfo \}/)
    assert.match(layout, /<PennyAfterHoursBio\b/)
    assert.match(layout, /<PennyAfterHoursMoreInfo\s*\/>/)
    assert.match(layout, /<PennySpotlightRow onOpenMagazine=/)
  }
  assert.match(desktop, /showInfo && <div className="ah-desktop__more-info"/)
  assert.match(mobile, /hidden=\{!bioExpanded\}/)
  assert.match(shared, /Hey there, gorgeous/)
  assert.match(shared, /midnight confessions/)
  assert.match(shared, /♠💋/)
  assert.match(shared, /😈/)
  assert.match(shared, /🖤/)
  assert.doesNotMatch(shared, /PennyKandyReel/)
  assert.match(spotlight, /<PennyKandyReel onOpenMagazine=\{onOpenMagazine\}/)
})

test('featured teaser opens a modal and both layouts navigate to the magazine cover', () => {
  const reel = source('src/components/PennyKandyReel.jsx')
  assert.match(reel, /showModal\(\)/)
  assert.match(reel, /aria-label="Open Penny and Kandy video"/)
  assert.match(reel, /Read the October After Hours Magazine/)
  const mobile = source('src/PennyAfterHours.jsx')
  const desktop = source('src/components/AfterHoursDesktop.jsx')
  assert.match(mobile, /<PennySpotlightRow onOpenMagazine=\{\(\) => \{\s*selectBottomPage\('profile'\)/)
  assert.match(desktop, /<PennySpotlightRow onOpenMagazine=\{\(\) => \{\s*chooseTab\('about'\)/)
  for(const layout of [mobile,desktop])assert.match(layout,/querySelector\('\.oct-mag__cover'\)\?\.focus\(\)/)
})