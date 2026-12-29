import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('shared account menu covers public and member creators, mobile and desktop',()=>{
 for(const p of ['src/PennyAfterHours.jsx','src/AfterHoursPrivateArea.jsx','src/components/AfterHoursDesktop.jsx','src/components/AfterHoursPublicProfile.jsx'])assert.match(read(p),/<CreatorMenu /)
 const menu=read('src/components/CreatorMenu.jsx')
 assert.match(menu,/fetchAccountWallet\(\)/)
 assert.match(menu,/wallet\.wallet\.balance\.toLocaleString\(\)/)
 assert.match(menu,/\?app=pny-collection/)
 assert.match(menu,/navigator\.clipboard\.writeText\(publicUrl\)/)
 assert.match(menu,/<CreatorMessages\/>/)
 assert.match(read('src/components/CreatorActivity.jsx'),/href=\{MESSENGER\}/)
 assert.match(menu,/perform\(openMessenger\)/)
 assert.match(menu,/wildcard:contact-route/)
 assert.match(menu,/dialog\.current\?\.close\(\)/)
 assert.doesNotMatch(menu,/hasVault=area!=='jenn'/)
 assert.match(menu,/perform\(goVault\)/)
 assert.match(menu,/href=\{reels\}/)
})
