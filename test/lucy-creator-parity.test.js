import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('Lucy keeps her existing profile, gallery and area-specific vault; featured row uses real Lucy assets',()=>{
 const member=read('src/AfterHoursPrivateArea.jsx')
 const cards=member.slice(member.indexOf('const FEATURED ='),member.indexOf('function CreatorFeaturedRow'))
 for(const tab of ['photos','videos','profile']) assert.ok(cards.includes("tab: '"+tab+"'"))
 for(const [,path] of cards.matchAll(/image: '(\/static\/[^']+)'/g)) assert.ok(existsSync(new URL('../public'+path,import.meta.url)),path)
 assert.match(member,/LUCY_MEMBER_INTRO/)
 assert.match(member,/<PennyAfterHoursSpinner managed=\{managed\} area=\{area\} name=\{name\}/)
 assert.match(member,/<PennyPrivateCollections key=\{tab\} area=\{area\}/)
 assert.match(member,/<CreatorFeaturedRow area=\{area\} name=\{name\} onSelect=\{openFeature\} \/>\s*\{area === 'lucy' && <CreatorFriends area=\{area\} horizontal/)
 assert.match(member,/<CreatorFeaturedRow area=\{area\} name=\{name\} onSelect=\{openFeature\} \/><CreatorFriends area=\{area\} horizontal=\{area === 'lucy'\}/)
})
test('Lucy social strip and featured cards scroll horizontally and use existing routes',()=>{
 const css=read('src/CreatorMemberProfile.css')
 assert.match(css,/\.creator-member__links\.creator-member__social-row\s*\{[^}]*flex-wrap: nowrap;[^}]*overflow-x: auto/)
 assert.match(css,/\.creator-member__featured-list\s*\{[^}]*flex-wrap: nowrap;[^}]*overflow-x: auto/)
 const profile=read('src/components/AfterHoursPublicProfile.jsx')
 const lucy=profile.slice(profile.indexOf('  lucy: {'),profile.indexOf('  erica: {'))
 assert.ok(lucy.includes('/stripagram/?profile=lucy'))
 assert.ok(lucy.includes('https://x.com/Dev_WildCard'))
 assert.ok(lucy.includes('/lucy/linkedout/'))
 assert.ok(existsSync(new URL('../public/lucy/linkedout/index.html',import.meta.url)))
})
