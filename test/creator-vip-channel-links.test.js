import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
test('creator public and member profiles and Discover link to the native VIP Messenger view',()=>{
 const link=read('src/components/CreatorVipLink.jsx')
 assert.match(link,/https:\/\/party\.wildcarddev\.com\/\?app=messenger&view=vip&area=/)
 assert.match(link,/if\(!AREAS.includes\(area\)\)return null/)
 for(const file of ['src/AfterHoursPrivateArea.jsx','src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx','src/components/AfterHoursPublicProfile.jsx','src/components/CreatorDiscover.jsx']){
  assert.match(read(file),/<CreatorVipLink /,file)
 }
})
