import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('Penny contact card shares the viewport player and native links across layouts',()=>{
 for(const p of ['src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx'])assert.ok(read(p).includes('<PennyContactCard emailHref='))
 const s=read('src/components/PennyContactCard.jsx')
 for(const value of ['className="penny-contact-layout"','/static/Penny-Contact.mp4','/static/Penny-Contact.webp','loop budgeted respectReducedMotion','tel:+14029150789','sms:+14029150789','https://www.wildcarddev.com/','https://party.wildcarddev.com/','--10-31'])assert.ok(s.includes(value),value)
 const css=read('src/PennyAfterHours.css')
 for(const value of ['aspect-ratio: 160 / 203','46%','prefers-reduced-motion: no-preference','[data-performance="lightweight"]','@media (max-width: 340px)'])assert.ok(css.includes(value),value)
 assert.ok(statSync(new URL('../public/static/Penny-Contact.mp4',import.meta.url)).size<800000)
 assert.ok(statSync(new URL('../public/static/Penny-Contact.webp',import.meta.url)).size<30000)
})
