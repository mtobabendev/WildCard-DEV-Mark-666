import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
test('public and member After Hours profile actions point to the matching existing creator inbox',()=>{
 const source=readFileSync(new URL('../src/components/PennyProfileActions.jsx',import.meta.url),'utf8')
 assert.match(source,/\['penny', 'kandy', 'ashley', 'lucy', 'erica', 'beth', 'jenna', 'annie', 'ling', 'jenn'\]\.includes\(area\)/)
 assert.match(source,/PENNY_MESSAGE_URL \+ '&creator=' \+ encodeURIComponent\(area\) : PENNY_MESSAGE_URL/)
 assert.match(source,/<a href=\{messageUrl\}/)
 assert.match(source,/automated inbox/)
 // Every layout shares the same action component; general Messenger links remain unchanged.
 assert.match(readFileSync(new URL('../src/components/AfterHoursPublicProfile.jsx',import.meta.url),'utf8'),/<PennyProfileActions area=\{area\}/)
 assert.match(readFileSync(new URL('../src/AfterHoursPrivateArea.jsx',import.meta.url),'utf8'),/<PennyProfileActions area=\{area\}/)
})
