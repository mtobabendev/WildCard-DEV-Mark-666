import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { ASHLEY_ARCHIVE, ashleyArchivePosts, ashleyTimeCapsulePosts } from '../src/ashleyArchive.js'

const files = ASHLEY_ARCHIVE.map(([file]) => file)
const media = files.map((file, i) => ({id: String(i), name: 'wc-vault__Time Capsule__' + file, type: 'video/webm'}))
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
test('Ashley archive uses six authorized catalog entries and avoids duplicate managed posts', () => {
  assert.equal(files.length, 6)
  assert.equal(ashleyArchivePosts({content:{posts:[]},media:[]}).length, 0)
  assert.equal(ashleyArchivePosts({content:{posts:[]},media}).length, 6)
  assert.equal(ashleyArchivePosts({content:{posts:[{mediaId:'0'}]},media}).length, 5)
})
test('old route redirects to the membership gate; archive media is not public', () => {
  assert.match(read('../src/main.jsx'), /window.location.replace\(legacyCreatorRoute\)/)
  assert.match(read('../src/main.jsx'), /<AfterHoursGate area=\{area\}>/)
  for (const file of files) assert.equal(existsSync(new URL('../public/static/' + file, import.meta.url)), false, file)
  for (const name of ['ashleyhotloop','ashleyintroloopmp4']) for (const ext of ['mp4','webm','webp']) {
    assert.equal(existsSync(new URL('../public/static/performance-v2/' + name + '.' + ext, import.meta.url)), false)
  }
  assert.doesNotMatch(read('../src/components/AshleyPanel.jsx'), /AshleyHotLoop|AshleyIntroLoopmp4/)
})

test('new public Ashley clips retain the flip and direct member link', () => {
  const panel = read('../src/components/AshleyPanel.jsx')
  assert.match(panel, /href="\/ashley\/after-hours"/)
  assert.match(panel, /active=\{!showPhoto\}/)
  for (const name of ['ashley-landing-intro','ashley-landing-fans']) {
    for (const ext of ['mp4','webm','webp']) {
      assert.ok(panel.includes('/static/' + name + '.' + ext))
      assert.ok(existsSync(new URL('../public/static/' + name + '.' + ext, import.meta.url)))
    }
  }
})

test('Time Capsule combines authorized originals, new catalog entries and Owner posts without synthesized duplicates',()=>{
 const owner={id:'owner',mediaId:'0',title:'Owner title'}
 const data={content:{posts:[owner,{id:'unrelated',mediaId:'other'}]},media:[...media,{id:'new',name:'wc-vault__Time Capsule__new.mp4',type:'video/mp4'},{id:'other',name:'wc-vault__Other__clip.mp4',type:'video/mp4'}]}
 const result=ashleyTimeCapsulePosts(data)
 assert.equal(result.length,7);assert.equal(result[0],owner);assert.ok(result.some(p=>p.mediaId==='new'));assert.ok(!result.some(p=>p.mediaId==='other'))
 assert.equal(new Set(result.map(p=>p.mediaId)).size,result.length)
 assert.deepEqual(ashleyTimeCapsulePosts({content:{posts:[]},media:[]}),[])
})
