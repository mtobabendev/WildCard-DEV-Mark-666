import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
test('featured Penny and Kandy opens a modal and promotes the magazine rather than the empty gallery', () => {
 const src=readFileSync(new URL('../src/components/PennyKandyReel.jsx',import.meta.url),'utf8')
 assert.match(src,/showModal\(\)/)
 assert.match(src,/aria-haspopup="dialog"/)
 assert.match(src,/Penny_Kandy_Featured_Loop\.mp4/)
 assert.match(src,/penny-kandy-reel-teaser\.webp/)
 assert.match(src,/active=\{!open\}/)
 assert.match(src,/\{open && <ViewportVideo/)
 assert.match(src,/close\(\); onOpenMagazine\?\.\(\)/)
 assert.doesNotMatch(src,/afterhours-members\.html|href=\{GALLERY\}/)
})
