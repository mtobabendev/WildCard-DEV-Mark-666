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
 assert.ok(kandy.every(p=>p.src==='/static/orbit-card-placeholder.svg'))
 assert.equal(managed[0].src,'https://party.wildcarddev.com/api/afterhours/media?id=custom')
 assert.equal(blank[0].src,'/static/orbit-card-placeholder.svg')
 const expected=['7d7b5f23f967a64423d93474f0761503d83803d6','a3ce02c408a4ee2037b96177770ee3a74f360c0d','9a1e42cf2f50655d214e3101928dc98ed19eadd4','26729d8807f780e3ab9d267a397dcb97436daafe','b40ea4e08f87ad7e88a921c07e175810138557c6','16e8e451d74bce1e1c33a03340b919e29e0fe2ad','dd3832b91a569c019060d7cc3e05f8540d8995cc','147564f44431cdbd1efa5faf5a40de6ec1cf1e03']
 for(const [index,sha] of expected.entries()){
  const bytes=readFileSync(new URL('../public/static/'+(index+1)+'.jpg',import.meta.url))
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),sha)
 }
 })
