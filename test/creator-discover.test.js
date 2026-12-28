import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {CREATOR_IDS} from '../src/creator-profile-routes.js'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('Discover routes through the shared creator directory and canonical protected profile routes',()=>{
 const component=read('src/components/CreatorDiscover.jsx')
 assert.deepEqual(CREATOR_IDS,['penny','kandy','lucy','erica','ashley','beth','jenna','annie','ling','jenn'])
 assert.match(component,/CREATOR_IDS\.filter/)
 assert.match(component,/href=\{'\/'\+id\+'\/after-hours'\}/)
 assert.match(component,/profile\.image/)
 assert.doesNotMatch(component,/api\/afterhours\/media/)
 assert.match(read('src/components/CreatorMenu.jsx'),/<CreatorDiscover area=\{area\}\/>/)
 assert.match(read('src/AfterHoursPrivateArea.jsx'),/<CreatorDiscover area=\{area\} desktop\/>/)
 assert.match(read('src/components/AfterHoursDesktop.jsx'),/<CreatorDiscover area="penny" desktop\/>/)
})
