import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('public and signed-in creator profiles use real broadcast status, never simulated online state',()=>{
 const src=read('src/components/CreatorLiveStatus.jsx')
 assert.match(src,/\/api\/afterhours\/live/)
 assert.match(src,/room\.live===true/)
 assert.match(src,/credentials:'omit'/)
 assert.match(src,/setRooms\(\[\]\)/)
 assert.match(src,/\?app=live&area=/)
 for(const p of ['src/components/AfterHoursPublicProfile.jsx','src/AfterHoursPrivateArea.jsx','src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx'])assert.match(read(p),/<CreatorLiveLink area=/)
 const discover=read('src/components/CreatorDiscover.jsx')
 assert.match(discover,/useLiveRooms\(open\)/)
 assert.match(discover,/Watch \{LABEL\[room.area\]\.short\} live/)
})
