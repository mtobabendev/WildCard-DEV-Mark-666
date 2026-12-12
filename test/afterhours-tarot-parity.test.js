import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('Penny member layouts opt into the same divination table as the main casino, while retaining chamber controls',()=>{
 const chamber=read('src/components/TarotChamber.jsx')
 assert.match(read('src/PennyAfterHours.jsx'),/divinationTable budgetedBacks/)
 assert.match(read('src/components/AfterHoursDesktop.jsx'),/divinationTable budgetedBacks/)
 assert.match(chamber,/const divination=\(casino\|\|divinationTable\)&&penny/)
 assert.ok(chamber.includes('divination&&open&&mode'))
 assert.ok(chamber.includes('!casino&&<button'))
})
test('Kandy mobile Tarot opens the existing creator deck and preserves Music and other links',()=>{
 const member=read('src/AfterHoursPrivateArea.jsx'),features=read('src/components/CreatorPublicFeatures.jsx')
 const nav=member.slice(member.indexOf('<nav className="penny-fans__bottom-nav"'))
 for(const label of ['Home','Explore','Messages','Tarot','Music','Profile'])assert.ok(nav.includes('<span>'+label+'</span>'))
 assert.ok(nav.includes("openFeature('tarot')"))
 assert.ok(member.includes('setTarotOpenRequest(value => value + 1)'))
 assert.ok(features.includes('<TarotChamber host="kandy" openRequest={tarotOpenRequest} budgetedBacks member={member} />'))
})
