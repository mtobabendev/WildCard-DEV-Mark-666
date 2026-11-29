import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('Ashley retains her Stripagram link while Jenn keeps her two-card deck',()=>{
 const app=read('src/App.jsx'),css=read('src/styles.css')
 assert.match(app,/<AshleyPanel[^\n]*stripagram="https:\/\/party\.wildcarddev\.com\/stripagram\/\?profile=ashley"/)
 assert.doesNotMatch(app,/<JennPanel[^\n]*stripagram=/)
 assert.match(app,/\{stripagram && <a className="identity-link-card ashley-link-card--stripagram"/)
 assert.match(css,/mini-spinner--three-person[^\n]*nth-child\(2\) \{ --mini-angle: 120deg/)
 assert.match(css,/mini-spinner--three-person[^\n]*nth-child\(3\) \{ --mini-angle: 240deg/)
 assert.match(css,/mini-spinner--three-person[^\n]*repeat\(3,minmax\(0,1fr\)\)/)
})

test('Ashley alone has a memorial candle with a fourth orbit position and secure external link',()=>{
 const app=read('src/App.jsx'),css=read('src/styles.css')
 assert.match(app,/<AshleyPanel[^\n]*memorial="https:\/\/oilcity\.news\/general\/2023\/02\/13\/obituary-ashley-stilwell\//)
 assert.equal((app.match(/memorial="https:\/\/oilcity\.news/g)||[]).length,1)
 assert.doesNotMatch(app,/<JennPanel[^\n]*memorial=/)
 assert.match(app,/\{memorial && <a[^\n]*href=\{memorial\} target="_blank" rel="noopener noreferrer"/)
 assert.ok(app.includes('🕯️'))
 assert.ok(app.includes('IN LOVING MEMORY'))
 assert.match(css,/mini-spinner--four-person\s*\{\s*grid-template-columns: repeat\(4,minmax\(0,1fr\)\)/)
 for (const [n,angle] of [[2,90],[3,180],[4,270]]) assert.ok(css.includes('mini-spinner--four-person .mini-spinner-track > a:nth-child('+n+') { --mini-angle: '+angle+'deg; }'))
})
