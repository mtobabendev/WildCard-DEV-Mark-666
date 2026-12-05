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
