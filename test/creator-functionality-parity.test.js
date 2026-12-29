import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('other creators reuse the managed controls without inheriting Penny media',()=>{
 const member=read('src/AfterHoursPrivateArea.jsx')
 const spinner=read('src/components/PennyAfterHoursSpinner.jsx')
 const managed=read('src/components/ManagedCreatorContent.jsx')
 assert.match(member,/<PennyAfterHoursSpinner managed=\{managed\} area=\{area\} name=\{name\}/)
 assert.match(member,/<ManagedProfileVideo data=\{managed\}/)
 assert.match(member,/managedAsset\(managed,'avatarId'\)/)
 assert.match(member,/<PennyThoughtBubble provider="gemini" placement="after-hours"/)
 const model=spinner.slice(spinner.indexOf('export const PANEL_IMAGES'),spinner.indexOf('export default function')).replaceAll('export ','')
 const resolve=runInNewContext(model+';resolveOrbitCards')
 const penny=resolve(null,'penny')
 for(const area of ['kandy','ashley','lucy','erica','beth','jenna','annie','ling','jenn']){
  const cards=resolve(null,area)
  assert.equal(cards.length,8)
  assert.ok(cards.every(card=>!penny.some(original=>original.src===card.src)),area)
 }
 assert.match(managed,/managedAsset\(data,'coverVideoId'\)/)
 assert.match(member,/<PennyPrivateCollections key=\{tab\} area=\{area\}/)
})
