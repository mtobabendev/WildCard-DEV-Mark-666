import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync,existsSync } from 'node:fs'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
test('both director spinners route independently to their two intended profile surfaces',()=>{
 const app=read('src/App.jsx')
 const routes=read('src/main.jsx')
 const gate=read('src/components/AfterHoursGate.jsx')
 const collections=read('src/components/PennyPrivateCollections.jsx')
 const profile=read('src/components/AfterHoursPublicProfile.jsx')
 const conf=JSON.parse(read('vercel.json'))
 for(const [id,name,asset] of [['lucy','Lucy','LucyAthleticDirector'],['erica','Erica','EricaDirectorIT']]){
  const line=app.split('\n').find(line=>line.includes('<TwoLinkSpinner person="'+name+'"'))
  assert.ok(line)
  assert.ok(line.includes('destination="/'+id+'/after-hours"'))
  assert.ok(line.includes('stripagram="https://party.wildcarddev.com/stripagram/?profile='+id+'"'))
  assert.ok(!line.includes('facebook='))
  assert.ok(routes.includes("'/"+id+"/after-hours'"))
  assert.ok(gate.includes(id+": '"+name+"'"))
  assert.ok(collections.includes("'"+id+"'"))
  assert.ok(profile.includes('/static/'+asset+'.webm'))
  assert.ok(existsSync(new URL('../public/static/'+asset+'.webm',import.meta.url)))
  for(const suffix of ['', '/']){
   const source='/'+id+'/after-hours'+suffix
   assert.ok(conf.rewrites.some(r=>r.source===source&&r.destination==='/index.html'))
   assert.ok(conf.headers.some(r=>r.source===source&&r.headers.some(h=>h.key==='X-Robots-Tag'&&h.value.includes('noindex'))))
  }
 }
})

test('director Stripagram artwork uses independent loops and reduced-motion posters',()=>{
 const app=read('src/App.jsx'), css=read('src/styles.css')
 for(const name of ['Lucy','Erica']){
  assert.ok(app.includes('stripagramArt="/static/'+name+'_Stripagram_Loop"'))
  for(const ext of ['gif','webp']) assert.ok(existsSync(new URL('../public/static/'+name+'_Stripagram_Loop.'+ext,import.meta.url)))
 }
 assert.ok(app.includes("srcSet={stripagramArt + '.webp'}"))
 assert.ok(app.includes("src={stripagramArt + '.gif'}"))
 assert.ok(css.includes('--mini-card-width: 82%'))
})

test('directors have their own LinkedOut parody profiles and animated Fans cards',()=>{
 const app=read('src/App.jsx'),conf=JSON.parse(read('vercel.json'))
 for(const [name,role] of [['Lucy','Athletic Director'],['Erica','Director of IT']]){
  const id=name.toLowerCase()
  const line=app.split('\n').find(l=>l.includes('<TwoLinkSpinner person="'+name+'"'))
  assert.ok(line.includes('fansArt="/static/'+name+'_OnlyFans_Loop"'))
  assert.ok(line.includes('linkedOut="/'+id+'/linkedout/"'))
  const profile=read('public/'+id+'/linkedout/index.html')
  assert.ok(profile.includes('<h1 id="profile-name">'+name+'</h1>'))
  assert.ok(profile.includes(role)&&profile.includes('Fictional profile'))
  assert.ok(profile.includes("video.src = '/static/"+name+"_LinkedOut_Avatar.mp4'"))
  assert.ok(profile.includes("video.removeAttribute('src')"))
  for(const suffix of ['', '/']) assert.ok(conf.rewrites.some(r=>r.source==='/'+id+'/linkedout'+suffix&&r.destination==='/'+id+'/linkedout/index.html'))
  for(const asset of ['OnlyFans_Loop.gif','OnlyFans_Loop.webp','LinkedOut_Avatar.mp4','LinkedOut_Avatar.webp']) assert.ok(existsSync(new URL('../public/static/'+name+'_'+asset,import.meta.url)))
 }
 for(const name of ['Lucy','Erica']){
  assert.ok(app.includes('linkedOutArt="/static/'+name+'_LinkedOut_Loop"'))
  for(const ext of ['gif','webp']) assert.ok(existsSync(new URL('../public/static/'+name+'_LinkedOut_Loop.'+ext,import.meta.url)))
 }
})
