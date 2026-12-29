import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {creatorTabs} from '../src/creator-profile-routes.js'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('every member creator has accessible horizontal collection and social navigation',()=>{
 const member=read('src/AfterHoursPrivateArea.jsx')
 assert.match(member,/<CreatorCollectionRow tabs={TABS} name={name} image={profile.image} onOpen={openFeature} \/>[\s\S]*?<CreatorCarousel/)
 assert.match(member,/<CreatorFeaturedRow area={area} name={name} onSelect={openFeature} \/><CreatorCarousel/)
 assert.match(member,/area !== 'lucy' && <CreatorCollectionRow/)
 assert.match(member,/creator-member__links creator-social-row/)
 assert.match(read('src/components/AfterHoursPublicProfile.jsx'),/afterhours-public__links creator-social-row/)
 assert.match(read('src/components/CreatorSocialPill.css'),/flex-wrap: nowrap/)
 assert.match(read('src/components/CreatorCollectionRow.css'),/overflow-x:auto/)
 const row=read('src/components/CreatorCollectionRow.jsx')
 assert.match(row,/onClick={\(\)=>onOpen\(id\)}/)
 for (const area of ['erica','lucy','ashley','kandy','beth','jenna','annie','ling','jenn']) for (const id of creatorTabs(area)) assert.ok(row.includes(id),area+' '+id)
})
test('Penny preserves featured media and adds links to real content tabs on mobile and desktop',()=>{
 const row=read('src/components/PennySpotlightRow.jsx')
 assert.match(row,/<PennyKandyReel/)
 assert.match(row,/<PennyRoleplayTile/)
 assert.match(row,/<CreatorCollectionCards/)
 assert.match(read('src/PennyAfterHours.jsx'),/onOpenCollection={next=>{openTab\(next\)/)
 assert.match(read('src/components/AfterHoursDesktop.jsx'),/onOpenCollection={next=>{chooseTab\(next\)/)
})
