import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('Penny contact clip uses the existing viewport player in both layouts',()=>{
 for(const p of ['src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx']){
  const s=read(p)
  assert.ok(s.includes('className="penny-contact-layout"'))
  assert.ok(s.includes('<ViewportVideo className="penny-contact-video" src="/static/Penny-Contact.mp4" poster="/static/Penny-Contact.webp" loop budgeted respectReducedMotion aria-hidden="true" />'))
  assert.ok(s.includes('Penny@WildCardDEV.com'))
 }
 const css=read('src/PennyAfterHours.css')
 assert.ok(css.includes('aspect-ratio: 160 / 203'))
 assert.ok(css.includes('@media (max-width: 340px)'))
 assert.ok(statSync(new URL('../public/static/Penny-Contact.mp4',import.meta.url)).size<800000)
 assert.ok(statSync(new URL('../public/static/Penny-Contact.webp',import.meta.url)).size<30000)
})
