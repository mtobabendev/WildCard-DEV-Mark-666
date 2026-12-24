import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('spinner and matching tiles and viewer share the managed image array',()=>{
 const s=read('src/components/PennyAfterHoursSpinner.jsx')
 assert.match(s,/const panels=resolveOrbitCards\(managed,area\)/)
 assert.equal((s.match(/panels\.map\(\{?/g)||[]).length,2)
 assert.match(s,/viewerOpen \? panels\[viewerIndex\]/)
 assert.match(s,/id==='blank'/)
 assert.match(s,/orbit-card-placeholder\.svg/)
 for(const p of ['src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx']) assert.match(read(p),/<PennyAfterHoursSpinner managed=\{managed\} \/>/)
})

 test('Penny original eight public cards preserve their order and exact historic files; other creators stay isolated',()=>{
 const source=read('src/components/PennyAfterHoursSpinner.jsx')
 const model=source.slice(source.indexOf('export const PANEL_IMAGES'),source.indexOf('export default function')).replaceAll('export ','')
 const {defaults,kandy,managed,blank}=runInNewContext(model+";({defaults:resolveOrbitCards(null),kandy:resolveOrbitCards(null,'kandy'),managed:resolveOrbitCards({content:{orbitCards:['custom']},media:[{id:'custom',type:'image/jpeg'}]}),blank:resolveOrbitCards({content:{orbitCards:['blank']}})})")
 assert.deepEqual(Array.from(defaults,p=>p.src),[2,1,3,4,5,6,7,8].map(n=>'/static/'+n+'.jpg'))
 assert.deepEqual(Array.from(kandy,p=>p.src),["01_Beach_Daybed.webp","02_Poolside.webp","03_Beach_Cafe.webp","04_Sunset_Promenade.webp","05_Pink_Cabana.webp","06_Sunset_Tiki_Bar.webp","07_Pink_Poolside.webp","08_Classic_Tarot.webp"].map(n=>'/static/kandy-orbit/'+n))
 for(const p of kandy){
  const bytes=readFileSync(new URL('../public'+p.src,import.meta.url))
  assert.equal(bytes.toString('ascii',0,4),'RIFF')
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
 }
 const resolve=runInNewContext(model+';resolveOrbitCards')
 for(const area of ['ashley','erica']) assert.ok(resolve(null,area).every(p=>p.src==='/static/orbit-card-placeholder.svg'))
 assert.equal(resolve({content:{orbitCards:['custom']},media:[{id:'custom',type:'image/webp'}]},'kandy')[0].src,'https://party.wildcarddev.com/api/afterhours/media?id=custom')
 assert.equal(resolve({content:{orbitCards:['blank']}},'kandy')[0].src,'/static/orbit-card-placeholder.svg')
 assert.equal(resolve({content:{orbitCards:['missing']}},'kandy')[0].src,kandy[0].src)
 assert.equal(managed[0].src,'https://party.wildcarddev.com/api/afterhours/media?id=custom')
 assert.equal(blank[0].src,'/static/orbit-card-placeholder.svg')
 const expected=['7d7b5f23f967a64423d93474f0761503d83803d6','a3ce02c408a4ee2037b96177770ee3a74f360c0d','9a1e42cf2f50655d214e3101928dc98ed19eadd4','26729d8807f780e3ab9d267a397dcb97436daafe','b40ea4e08f87ad7e88a921c07e175810138557c6','16e8e451d74bce1e1c33a03340b919e29e0fe2ad','dd3832b91a569c019060d7cc3e05f8540d8995cc','147564f44431cdbd1efa5faf5a40de6ec1cf1e03']
 for(const [index,sha] of expected.entries()){
  const bytes=readFileSync(new URL('../public/static/'+(index+1)+'.jpg',import.meta.url))
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),sha)
 }
 })

 test('Lucy uses the eight updated local portraits in the same tiles, spinner and viewer, independent of stale managed slots',()=>{
 const source=read('src/components/PennyAfterHoursSpinner.jsx')
 const model=source.slice(source.indexOf('export const PANEL_IMAGES'),source.indexOf('export default function')).replaceAll('export ','')
 const resolve=runInNewContext(model+';resolveOrbitCards')
 const expected=Array.from({length:8},(_,i)=>'/static/lucy-orbit/Lucy'+(i+1)+'.webp')
 for(const data of [null,{content:{orbitCards:['old','blank','missing']},media:[{id:'old',type:'image/jpeg'}]}]){
  const cards=resolve(data,'lucy')
  assert.deepEqual(Array.from(cards,c=>c.src),expected)
  assert.deepEqual(Array.from(cards,c=>c.number),[1,2,3,4,5,6,7,8])
 }
 for(const path of expected){
  const bytes=readFileSync(new URL('../public'+path,import.meta.url))
  assert.equal(bytes.toString('ascii',0,4),'RIFF')
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
 }
 })

 test('all six original animated classic cards and posters use exact historical static blobs',()=>{
 const source=read('src/components/PennyClassicCards.jsx')
 const expected=[["public/static/penny-classic-cards/Card2.webm","bfeb42dd4aa222b2eb5c574d9f43bed259e23f0d"],["public/static/penny-classic-cards/PennyCard1.webm","ac88e3abe0b1fe650eec565076188eaf5f4f76b2"],["public/static/penny-classic-cards/PennyCard3.webm","05804a750f4593d11c843ed97484eed1bbb65f34"],["public/static/penny-classic-cards/PennyCard4.webm","644069c47b23adcc8a6cb1bdee080cf4b2c39733"],["public/static/penny-classic-cards/PennyQueen.mp4","f46ba40615421a2373a2b055041f16d637e9784e"],["public/static/penny-classic-cards/Yoga.mp4","c04774b02bfc987342e9b6e21ee824b44bce7585"],["public/static/penny-classic-cards/poster-1.jpg","2b9426e576cd2c9882b94cd34fad04fbfcc1d4f0"],["public/static/penny-classic-cards/poster-2.jpg","9a7d4045d91e7dfa64e5e3935b0a917a3b5f83c8"],["public/static/penny-classic-cards/poster-3.jpg","922d33d286bbcfa1bbebeb04a9e69587179f1171"],["public/static/penny-classic-cards/poster-4.jpg","ac9c065fae45d05d367f7d294bef398b8a747914"],["public/static/penny-classic-cards/poster-5.jpg","4e82a450987d8dd3ecb816499d6a109bf3acfbc7"],["public/static/penny-classic-cards/poster-6.jpg","ae7689a7b0f9dc0d177e942180c85487e9912ffe"]]
 for(const [path,sha] of expected){
  const bytes=readFileSync(new URL('../'+path,import.meta.url))
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),sha)
  assert.ok(source.includes('/'+path.replace(/^public\//,'')),path)
 }
 assert.doesNotMatch(source,/pennyPrivateMedia/)
 assert.match(source,/videoCards/)
 })
