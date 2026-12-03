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
 assert.ok(app.includes("stripagramAnimation = '.gif'"))
 assert.ok(app.includes("src={stripagramArt + stripagramAnimation}"))
 for(const name of ['Lucy','Erica']){
  const line=app.split('\n').find(l=>l.includes('<TwoLinkSpinner person="'+name+'"'))
  assert.ok(!line.includes('stripagramAnimation='))
 }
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

test('Ashley uses the animated WebP and a static reduced-motion poster',()=>{
 const app=read('src/App.jsx')
 const line=app.split('\n').find(l=>l.includes('<TwoLinkSpinner person="Ashley"'))
 assert.ok(line.includes('stripagramArt="/static/Ashley_Stripagram" stripagramAnimation=".animated.webp"'))
 assert.ok(line.includes('stripagram="https://party.wildcarddev.com/stripagram/?profile=ashley"'))
 const motion=readFileSync(new URL('../public/static/Ashley_Stripagram.animated.webp',import.meta.url))
 const poster=readFileSync(new URL('../public/static/Ashley_Stripagram.webp',import.meta.url))
 const chunks=buffer=>{
  const result=[]
  assert.equal(buffer.toString('ascii',0,4),'RIFF')
  assert.equal(buffer.toString('ascii',8,12),'WEBP')
  for(let pos=12;pos+8<=buffer.length;){
   const size=buffer.readUInt32LE(pos+4)
   result.push({tag:buffer.toString('ascii',pos,pos+4),offset:pos+8})
   pos+=8+size+(size%2)
  }
  return result
 }
 const parts=chunks(motion)
 assert.equal(parts.filter(c=>c.tag==='ANMF').length,60)
 const anim=parts.find(c=>c.tag==='ANIM')
 assert.ok(anim)
 assert.equal(motion.readUInt16LE(anim.offset+4),0)
 assert.ok(!chunks(poster).some(c=>c.tag==='ANIM'||c.tag==='ANMF'))
 assert.ok(motion.length<450000)
})
