import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('Ashley tribute occupies its own lower-left tile without altering the memorial portal or spinner',()=>{
 const s=read('src/components/AshleyPanel.jsx'), css=read('src/styles.css')
 assert.match(s,/className="ashley-lower-row"[\s\S]*className="ashley-tribute-tile"[\s\S]*className="ashley-lower-links">\{links\}/)
 for(const t of ['budgeted respectReducedMotion','/static/Ashley-Landing-Tribute.mp4','/static/Ashley-Landing-Tribute.webp','/static/ashley-landing-intro.mp4','href="/ashley/after-hours"','Forever part of our story.'])assert.ok(s.includes(t))
 assert.ok(css.includes('grid-template-columns: minmax(0, 2fr) minmax(0, 3fr)'))
 assert.ok(statSync(new URL('../public/static/Ashley-Landing-Tribute.mp4',import.meta.url)).size<400000)
})
