import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {creatorTabs} from '../src/creator-profile-routes.js'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')

test('Kandy mobile exposes the same private Music tab as desktop', () => {
  const view = read('src/AfterHoursPrivateArea.jsx')
  const css = read('src/components/CreatorMenu.css')
  const menu = read('src/components/CreatorMenu.jsx')

  assert.ok(creatorTabs('kandy').includes('music'))
  assert.match(view,/const TABS = creatorTabs\(area\)/)
  assert.match(view, /area === 'kandy' && !desktop && <button[^>]*className="creator-member__music-shortcut"/)
  assert.match(view, /menuExtras=TABS\.filter/)
  assert.match(view, /label:creatorTabLabel\(id\),action:\(\)=>openFeature\(id\)/)
  assert.match(menu, /extras\.map\(extra=>/)
  assert.match(menu, /perform\(extra\.action\)/)
  assert.match(view, /const openFeature = next => \{/)
  assert.match(view, /openFeature\('music'\)/)
  assert.match(view, /scrollIntoView\(\{ behavior: 'auto', block: 'start' \}\)/)
  assert.match(css, /grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/)
})

test('Music deep link preserves other query parameters and uses the private vault player', () => {
  const view = read('src/AfterHoursPrivateArea.jsx')
  const collections = read('src/components/PennyPrivateCollections.jsx')
  assert.match(view, /new URLSearchParams\(window.location.search\)\.get\('tab'\)/)
  assert.match(view, /url\.searchParams\.set\('tab', next\)/)
  assert.match(view, /window\.history\.replaceState\(null, '', url\)/)
  assert.match(view, /tab === 'music' \? 'music' : 'galleries'/)
  assert.match(collections, /'reels', 'music'/)
  assert.match(collections, /party\.wildcarddev\.com/)
})
