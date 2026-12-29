import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {isLockedMedia,paidMediaLink} from '../src/creator-paid-media.js'
const id='12345678-1234-1234-1234-123456789abc'
test('free, paid, and purchased media are treated differently',()=>{
 assert.equal(isLockedMedia(null),false)
 assert.equal(isLockedMedia({id}),false)
 assert.equal(isLockedMedia({id,pnyPrice:0}),false)
 assert.equal(isLockedMedia({id,pnyPrice:216}),true)
 assert.equal(isLockedMedia({id,pnyPrice:216,unlocked:false}),true)
 assert.equal(isLockedMedia({id,pnyPrice:216,unlocked:true}),false)
})
test('unlock links target exact private catalog ID and a known creator',()=>{
 for(const area of ['penny','kandy','ashley','lucy','erica','beth','jenna','annie','ling','jenn']){
  const link=new URL(paidMediaLink(area,{id,pnyPrice:216,unlocked:false}))
  assert.equal(link.origin,'https://party.wildcarddev.com')
  assert.equal(link.pathname,'/afterhours-members.html')
  assert.equal(link.searchParams.get('area'),area)
  assert.equal(link.searchParams.get('item'),id)
 }
 assert.equal(paidMediaLink('other',{id,pnyPrice:216}),null)
 assert.equal(paidMediaLink('erica',{id:'bad',pnyPrice:216}),null)
 assert.equal(paidMediaLink('erica',{id,pnyPrice:216,unlocked:true}),null)
})
test('both managed post variants avoid requesting the media until unlocked',()=>{
 const s=readFileSync(new URL('../src/components/ManagedCreatorContent.jsx',import.meta.url),'utf8')
 assert.match(s,/if\(isLockedMedia\(item\)\)return <PaidAttachment area=\{data.area\} item=\{item\}\/>/)
 assert.match(s,/const media=isLockedMedia\(item\)\?<PaidAttachment area=\{data.area\} item=\{item\}\/>:<\>/)
 assert.match(s,/item && !isLockedMedia\(item\) \?/)
})
