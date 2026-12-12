import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('Penny rune dice retain actual rune paths and accessible reveal controls with compact faceted artwork',()=>{
 const jsx=read('src/components/RuneReading.jsx'),css=read('src/components/TarotChamber.css')
 assert.ok(jsx.includes('function RuneDie({rune,shown})'))
 assert.ok(jsx.includes('d={rune.path}'))
 assert.ok(jsx.includes('aria-label={shown?entry.rune.name'))
 assert.ok(jsx.includes('setCastVersion(v=>v+1)'))
 assert.ok(jsx.includes('const id=useId()'))
 assert.ok(css.includes('max-width:164px;min-height:44px'))
 assert.ok(css.includes('.wc-runes__facets{display:block;width:100%;height:100%'))
 assert.match(css,/prefers-reduced-motion:reduce[^\n]+wc-runes__die\{animation:none/)
 assert.ok(css.includes('[data-performance="lightweight"] .wc-runes__die'))
})
