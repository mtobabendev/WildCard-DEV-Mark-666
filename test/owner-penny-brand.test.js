import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
test('Owner panel brand tile uses existing viewport playback and links to Penny After Hours',()=>{
 const app=read('src/App.jsx')
 const start=app.indexOf('<article className="identity-card identity-card--matt">')
 const tile=app.slice(start,app.indexOf('className="owner-project-pills"',start))
 assert.match(tile,/className="owner-brand-tile" href="\/penny\/after-hours"/)
 assert.match(tile,/<ViewportVideo budgeted respectReducedMotion\s+src="\/static\/Penny-Owner-Brand.mp4"\s+poster="\/static\/Penny-Owner-Brand.webp"\s+active=\{open && pageVisible\}/)
 assert.ok(statSync(new URL('../public/static/Penny-Owner-Brand.mp4',import.meta.url)).size<400000)
 assert.ok(statSync(new URL('../public/static/Penny-Owner-Brand.webp',import.meta.url)).size<30000)
 assert.match(read('src/styles.css'),/\.owner-brand-tile video\s*\{[^}]*object-fit: cover/)
})

test('owner heading has one name and a two-column brand layout',()=>{
 const app=read('src/App.jsx'); const start=app.indexOf('<article className="identity-card identity-card--matt">'); const panel=app.slice(start,app.indexOf('className="owner-project-pills"',start));
 assert.equal((panel.match(/<h2>Matt Tobaben<\/h2>/g)||[]).length,1);
 assert.match(read('src/styles.css'),/grid-template-columns: minmax\(0, 1fr\) min\(48%, 7rem\)/);
})

test('Owner lower-left tile preserves existing links and viewport playback',()=>{
 const app=read('src/App.jsx')
 const panel=app.slice(app.indexOf('<article className="identity-card identity-card--matt">'),app.indexOf('className="owner-project-pills"'))
 assert.ok(panel.includes('className="owner-stripagram-tile" href="https://party.wildcarddev.com/stripagram/?profile=penny"'))
 assert.ok(panel.includes('src="/static/Penny-Owner-Stripagram.mp4"'))
 assert.ok(panel.includes('poster="/static/Penny-Owner-Stripagram.webp"'))
 assert.ok(statSync(new URL('../public/static/Penny-Owner-Stripagram.mp4',import.meta.url)).size<350000)
 assert.ok(statSync(new URL('../public/static/Penny-Owner-Stripagram.webp',import.meta.url)).size<30000)
})

test('Owner custom icon shortcuts preserve existing destinations',()=>{
 const app=read('src/App.jsx')
 const panel=app.slice(app.indexOf('<div className="owner-project-pills">'),app.indexOf('className="identity-link-deck owner-link-deck'))
 for(const [url,destination] of [['https://labs.wildcarddev.com/','labs'],['https://party.wildcarddev.com/?app=afterhours-admin','owner-gate']]){
  assert.ok(panel.includes('href="'+url+'"'))
  assert.ok(panel.includes('<ProjectButtonArt destination="'+destination+'" active={open && pageVisible} />'))
 }
 for(const [file,maxSize] of [['pennys-labs.webm',500000],['pennys-owner-gate.webm',1000000]])assert.ok(statSync(new URL('../public/static/'+file,import.meta.url)).size<maxSize)
 assert.ok(panel.includes('href="https://pennysoffice.wildcarddev.com/"'))
 assert.ok(panel.includes('<ProjectButtonArt destination="garage" active={open && pageVisible} />'))
})

test('Owner shortcuts use stacked native-ratio banners',()=>{const css=read('src/styles.css'); const block=css.slice(css.indexOf('/* Custom Owner shortcuts:')); assert.ok(block.includes('grid-template-columns: minmax(0, 1fr)')); assert.ok(block.includes('aspect-ratio: 960 / 203')); for(const file of ['Penny-Labs','Penny-Possibilities','Penny-Owner-Gate'])assert.ok(statSync(new URL('../public/static/'+file+'-Banner.webp',import.meta.url)).size<100000)})

test('desktop Owner layout explicitly places all five rows without changing mobile',()=>{
 const css=read('src/styles.css')
 const block=css.slice(css.indexOf('/* Desktop Owner card:'))
 assert.match(block,/@media \(min-width: 900px\)/)
 assert.ok(block.includes('grid-template-rows: repeat(5, auto)'))
 assert.ok(block.includes('grid-row: 1 / span 5'))
 assert.ok(block.includes('aspect-ratio: 9 / 16'))
 assert.ok(block.includes('grid-row: 5'))
})
