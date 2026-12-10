import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read = p => readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('variable-aspect media uses intrinsic sizing rather than a stretched capped rectangle',()=>{
 const css=read('src/responsive-media.css')
 assert.match(css,/width: auto;/)
 assert.match(css,/height: auto;/)
 assert.match(css,/max-width: 100%;/)
 assert.match(css,/max-height: 75dvh;/)
 assert.match(css,/object-fit: cover;/)
 assert.match(read('src/main.jsx'),/responsive-media\.css/)
 assert.match(read('src/components/PennyFirstPost.jsx'),/className="wcd-fluid-media"/)
 assert.equal((read('src/components/ManagedCreatorContent.jsx').match(/className="wcd-fluid-media"/g)||[]).length,5)
})
test('fixed frame previews cover the available box and zoom viewers retain full-image fit',()=>{
 const css=read('src/PennyAfterHours.css')
 assert.match(css,/\.penny-fans__post-video\s*\{[^}]*object-fit: cover;/s)
 assert.match(css,/\.penny-fans__media-viewport img, \.penny-fans__media-viewport video\s*\{[^}]*object-fit: contain;/s)
})

test('public fixed-size motion previews fill their allocated frames',()=>{
 assert.match(read('src/components/PennyVideoSlots.css'),/\.pvs__wallpaper video\s*\{[^}]*object-fit:cover/)
 assert.match(read('src/styles.css'),/\.identity-card--penny \.directors-mini-panel video\s*\{[^}]*object-fit: cover;/s)
 assert.match(read('src/components/JennPanel.jsx'),/\.jenn-tiger-frame > :is\(video, img\)\s*\{[^}]*object-fit: cover;/s)
 assert.match(read('src/components/PennyCoinHub.css'),/\.pennycoin-hub__video\s*\{[^}]*aspect-ratio: auto 480 \/ 250;[^}]*object-fit: cover;/s)
})

test('inline feed media preserves intrinsic aspect ratios independently of height caps',()=>{
 const pair=read('src/components/SeatAnimationPair.css')
 assert.match(pair,/\.seat-pair__clip video\s*\{[^}]*width: auto; height: auto; max-width: 100%; object-fit: contain;/)
 const css=read('src/PennyAfterHours.css')
 assert.match(css,/\.penny-fans__post-photo\s*\{[^}]*height: auto;[^}]*object-fit: contain;/s)
 assert.doesNotMatch(css,/\.penny-fans__post--vault \.penny-fans__post-art\s*\{[^}]*aspect-ratio:/s)
})

test('featured modal uses intrinsic sizing and inline frames do not add dark padding',()=>{
 const spotlight=read('src/components/PennySpotlightRow.css')
 assert.match(spotlight,/\.penny-spotlight__dialog-video\s*\{[^}]*width: auto; height: auto; max-width: 100%; max-height: 75dvh; margin-inline: auto; object-fit: contain;/)
 const css=read('src/PennyAfterHours.css')
 assert.match(css,/\.penny-fans__featured-media\s*\{[^}]*background: transparent;/)
 assert.doesNotMatch(css,/\.penny-fans__gallery-video video\s*\{[^}]*aspect-ratio:/)
 assert.match(read('src/components/SeatAnimationPair.css'),/justify-self: center; align-self: center; max-width: 100%;/)
})
