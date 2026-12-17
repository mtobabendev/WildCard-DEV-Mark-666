import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('Garage and Labs use existing branded art in all project link contexts',()=>{
 const app=read('src/App.jsx'),css=read('src/styles.css')
 const art=app.slice(app.indexOf('function ProjectButtonArt'),app.indexOf('const GRIMOIRE_PROJECTS'))
 for(const asset of ['PennyGarage.mp4','PennyGarage.webp','Penny-Labs-Banner.webp','Penny-Owner-Gate-Banner.webp','pennys-labs.webm','pennys-owner-gate.webm'])assert.ok(art.includes('/static/'+asset))
 assert.match(art,/ViewportVideo budgeted respectReducedMotion active=\{active\}/)
 const home=app.slice(app.indexOf('<div className="arcane-project-links">'),app.indexOf('<div className="arcane-forge">'))
 for(const [id,href] of [['garage','pennysoffice'],['labs','labs']]){assert.ok(home.includes('https://'+href+'.wildcarddev.com/'));assert.ok(home.includes('<ProjectButtonArt destination="'+id+'"'))}
 assert.ok(!home.includes('PENNY’S GARAGE\n'));assert.ok(!home.includes('WILDCARD LABS\n'))
 const forge=app.slice(app.indexOf('<div className="arcane-forge-links">'),app.indexOf('className="arcane-forge-footer"'))
 for(const id of ['garage','labs'])assert.ok(forge.includes('<ProjectButtonArt destination="'+id+'"'))
 const throne=app.slice(app.indexOf('<nav className="penny-throne-destinations"'),app.indexOf('</nav>',app.indexOf('<nav className="penny-throne-destinations"')))
 assert.ok(throne.includes('<ProjectButtonArt destination="garage"'))
 assert.ok(app.includes('<ProjectButtonArt destination={link.destination} />'))
 assert.match(css,/\.project-button-garage > img, \.project-button-garage > video \{[^}]*pointer-events: none/)
 assert.match(css,/html\[data-performance="lightweight"\] \.project-button-garage > video \{ display: none; \}/)
})

test('Labs and Owner Gate keep the original banner footprint and use budgeted playback',()=>{
 const app=read('src/App.jsx'),css=read('src/styles.css')
 const art=app.slice(app.indexOf('function ProjectButtonArt'),app.indexOf('const GRIMOIRE_PROJECTS'))
 assert.match(art,/className="project-button-banner"/)
 assert.match(art,/ViewportVideo budgeted respectReducedMotion active=\{active\}\s+src=\{src\} poster=\{poster\} loop disablePictureInPicture/)
 assert.match(css,/\.project-button-banner \{[^}]*aspect-ratio: 960 \/ 203/)
 assert.match(css,/\.project-button-banner > img, \.project-button-banner > video \{[^}]*pointer-events: none/)
 assert.match(css,/html\[data-performance="lightweight"\] \.project-button-banner > video \{ display: none; \}/)
})
