import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('Kandy wallpaper follows member reading state with public-safe fallback and one video',()=>{
 const jsx=read('src/components/TarotChamber.jsx'),features=read('src/components/CreatorPublicFeatures.jsx'),css=read('src/components/TarotChamber.css')
 assert.ok(jsx.includes("host==='kandy'&&open&&<KandyWallpaper active={member&&reading.length>0}/>"))
 assert.ok(features.includes('budgetedBacks member={member}'))
 assert.ok(jsx.includes('area=kandy&name=KandyTarotActive-silent.mp4'))
 assert.ok(!existsSync(new URL('../public/static/KandyTarotActive-silent.mp4',import.meta.url)))
 assert.ok(!existsSync(new URL('../public/static/KandyTarotActive.mp4',import.meta.url)))
 for(const ext of ['mp4','webm','webp'])assert.ok(existsSync(new URL('../public/static/KandyTarotIdle.'+ext,import.meta.url)))
 assert.ok(jsx.includes("fallbackSrc={active?KANDY_IDLE+'.mp4':KANDY_IDLE+'.webm'}"))
 assert.ok(jsx.includes("active={profile.name!=='lightweight'}"))
 assert.ok(css.includes('.wc-tarot--kandy{position:relative;isolation:isolate;overflow:hidden}'))
 assert.ok(css.includes('prefers-reduced-motion:reduce){.wc-tarot__wallpaper--kandy video{animation:none}'))
})
