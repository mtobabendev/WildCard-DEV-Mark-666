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
 assert.match(read('src/styles.css'),/grid-template-columns: minmax\(0, 1fr\) min\(45%, 5\.625rem\)/);
})
