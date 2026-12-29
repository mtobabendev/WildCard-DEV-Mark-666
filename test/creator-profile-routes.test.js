import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {creatorRedirect,creatorTabs,creatorPublicTabs,CREATOR_IDS} from '../src/creator-profile-routes.js'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('legacy bookmarks redirect with their selected tab and query',()=>{
 for(const [from,to] of [['/kandy/showcase','/kandy/after-hours?tab=music'],['/lucy/showcase/','/lucy/after-hours?tab=profile'],['/erica/showcase','/erica/after-hours?tab=profile'],['/ashley/memorial','/ashley/after-hours?tab=memorial'],['/ashley/what-if','/ashley/after-hours?tab=time-capsule'],['/jenn/art','/jenn/after-hours?tab=art']])assert.equal(creatorRedirect(from),to)
 assert.equal(creatorRedirect('/kandy/showcase','?tab=tarot&x=1','#kandy-creative'),'/kandy/after-hours?tab=tarot&x=1#creator-features')
 assert.equal(creatorRedirect('/kandy/showcase','?tab=about'),'/kandy/after-hours?tab=profile')
 assert.equal(creatorRedirect('/kandy/after-hours'),null)
})
test('unified profiles retain public features and private boundaries',()=>{
 assert.deepEqual(CREATOR_IDS,['penny','kandy','lucy','erica','ashley','beth','jenna','annie','ling','jenn'])
 assert.ok(creatorTabs('kandy').includes('tarot'))
 assert.ok(creatorTabs('ashley').includes('time-capsule'))
 assert.deepEqual(creatorPublicTabs('jenn'),['art'])
 const publicFeatures=read('src/components/CreatorPublicFeatures.jsx')
 assert.doesNotMatch(publicFeatures,/useManagedContent|afterhours\/media|afterhours-members/)
 assert.ok(read('src/AfterHoursPrivateArea.jsx').includes('ashleyTimeCapsulePosts(managed)'))
 assert.ok(read('src/main.jsx').includes('<AfterHoursGate area={area}>'))
 assert.ok(read('src/main.jsx').includes("'/jenn/after-hours'"))
 assert.ok(creatorTabs('jenn').includes('art'))
 assert.ok(read('src/components/AfterHoursGate.jsx').includes("jenn: 'Jenn'"))
 assert.ok(read('src/components/AfterHoursPublicProfile.jsx').includes('?profile=jenn'))
 assert.ok(publicFeatures.includes("area==='jenn'&&tab==='art'"))
 assert.ok(!existsSync(new URL('../src/CreatorShowcase.jsx',import.meta.url)))
 for(const route of ['/jenn/after-hours','/jenn/after-hours/'])assert.ok(JSON.parse(read('vercel.json')).rewrites.some(r=>r.source===route&&r.destination==='/index.html'))
})

test('each staff creator has both canonical routes, noindex headers and the shared membership gate',()=>{
 const config=JSON.parse(read('vercel.json')),source=read('src/main.jsx'),label=read('src/components/AfterHoursPublicProfile.jsx'),gate=read('src/components/AfterHoursGate.jsx')
 for(const area of ['beth','jenna','annie','ling']){
  for(const suffix of ['', '/']){
   const path='/'+area+'/after-hours'+suffix
   assert.ok(config.rewrites.some(r=>r.source===path&&r.destination==='/index.html'))
   assert.ok(config.headers.some(r=>r.source===path&&r.headers.some(h=>h.key==='X-Robots-Tag'&&h.value==='noindex, noarchive')))
  }
  assert.ok(source.includes("'/"+area+"/after-hours'"))
  assert.ok(label.includes("?profile="+area))
  assert.ok(gate.includes(area+": "))
  assert.deepEqual(creatorTabs(area),['posts','photos','videos','profile'])
 }
})
