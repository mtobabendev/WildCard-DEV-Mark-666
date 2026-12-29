import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {CREATOR_IDS} from '../src/creator-profile-routes.js'
const read = p => readFileSync(new URL('../'+p, import.meta.url), 'utf8')
const component = read('src/components/CreatorCarousel.jsx')
const cards = read('src/components/PennyFriends.jsx')
const css = read('src/components/CreatorCarousel.css')

// Execute the actual pure panel mapping with fixture artwork, including a member-only
// managed film, to test the guest/member split without making any account requests.
const LABEL = Object.fromEntries(CREATOR_IDS.map(id => [id, {
 short: id, headline: 'Role '+id, image: '/static/'+id+'.webp'
}]))
LABEL.ling.image='/static/wildcard-logo-main.png'
const FRIENDS = [{url:'/erica/after-hours', image:'/private/member-fallback.webp', managedArea:'erica', videos:{cover:'/private/cover.mp4'}}]
const panel = runInNewContext(component.slice(component.indexOf('const BRAND_ART'),component.indexOf('export default'))+'\ncreatorPanel', {LABEL, FRIENDS})

test('all ten canonical profiles have a panel, with the current profile marked',()=>{
 for (const area of CREATOR_IDS) {
  const result=CREATOR_IDS.map(id=>panel(id,area,false))
  assert.equal(result.length,10)
  assert.equal(result.filter(card=>card.current).length,1)
  assert.equal(result.find(card=>card.current).url,'/'+area+'/after-hours')
  assert.deepEqual(result.map(card=>card.url),CREATOR_IDS.map(id=>'/'+id+'/after-hours'))
 }
 assert.match(component,/cards\.map\(id => <PennyFriendCard/)
 assert.match(cards,/href=\{friend\.current \? undefined : friend\.url\}/)
})

test('guest mapping never inherits private, managed or video artwork',()=>{
 for (const id of CREATOR_IDS) {
  const card=panel(id,'lucy',false)
  assert.equal(card.image,LABEL[id].image)
  assert.equal(card.videos,undefined)
  assert.equal(card.managedArea,undefined)
 }
 assert.equal(panel('ling','lucy',false).avatarImage,null)
 assert.equal(panel('erica','lucy',true).managedArea,'erica')
 assert.equal(panel('erica','lucy',true).videos.cover,'/private/cover.mp4')
 assert.equal(panel('ling','lucy',true).managedArea,'ling')
 assert.match(cards,/useManagedContent\(friend\.managedArea, 0, visible\)/)
 assert.match(read('src/components/ManagedCreatorContent.jsx'),/if \(!enabled\) return/)
})

test('the single shared row appears in every public and member layout and Penny retains external friends',()=>{
 assert.match(read('src/components/AfterHoursPublicProfile.jsx'),/<CreatorCarousel area=\{area\} \/>/)
 const member=read('src/AfterHoursPrivateArea.jsx')
 assert.equal((member.match(/<CreatorCarousel area=\{area\} member \/>/g)||[]).length,3)
 for (const p of ['src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx']) {
  assert.match(read(p),/<CreatorCarousel area="penny" member \/>/)
  assert.match(read(p),/EXTERNAL_FRIENDS\.map/)
 }
 assert.match(cards,/EXTERNAL_FRIENDS = FRIENDS\.filter\(friend => !friend\.platform\)/)
})

test('native horizontal snapping, real position controls, keyboard access and reduced motion',()=>{
 assert.match(css,/scroll-snap-type: x mandatory/)
 assert.match(css,/scroll-snap-align: start/)
 assert.match(css,/overflow-x: auto/)
 assert.match(component,/onScroll=\{sync\} onKeyDown=\{onKeyDown\}/)
 assert.match(component,/ArrowLeft: active - 1, ArrowRight: active \+ 1, Home: 0, End: cards\.length - 1/)
 assert.match(component,/disabled=\{active === 0\}/)
 assert.match(component,/disabled=\{active === cards\.length - 1\}/)
 assert.match(component,/aria-pressed=\{index === active\}/)
 assert.match(component,/prefers-reduced-motion: reduce/)
})
