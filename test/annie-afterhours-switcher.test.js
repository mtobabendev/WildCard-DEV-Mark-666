import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
const source=readFileSync(new URL('../src/AfterHoursPrivateArea.jsx',import.meta.url),'utf8')
test('Annie profile switches between the two exact protected Erica videos',()=>{
 const section=source.slice(source.indexOf('function AnnieVideoSwitcher'),source.indexOf('export default function AfterHoursPrivateArea'))
 assert.ok(source.includes("{area === 'erica' && <AnnieVideoSwitcher />}"))
 assert.ok(section.includes("'wc-vault__Annie__Annie-Administrative-Assistant.mp4', 'Annie-After-Hours.mp4'"))
 assert.ok(section.includes("'/api/afterhours/media?area=erica&name=' + encodeURIComponent(names[selected])"))
 assert.ok(section.includes('useState(0)'))
 assert.ok(section.includes('setSelected(value => 1 - value)'))
 assert.ok(section.includes('<ViewportVideo key={src} src={src} loop'))
 assert.ok(section.includes('budgeted={selected === 0}'))
 assert.ok(section.includes('onPlaybackFailure={markFailed}'))
 assert.doesNotMatch(section,/managedAsset|data\.media|\/static\//)
 assert.equal(existsSync(new URL('../public/static/Annie-After-Hours.mp4',import.meta.url)),false)
})
test('Annie retains fluid-media intrinsic portrait sizing instead of forcing full-width cropping',()=>{
 const section=source.slice(source.indexOf('function AnnieVideoSwitcher'),source.indexOf('export default function AfterHoursPrivateArea'))
 const video=section.match(/<ViewportVideo\b[\s\S]*?\/>/)?.[0]
 assert.ok(video)
 assert.match(video,/className="wcd-fluid-media"/)
 assert.doesNotMatch(video,/\b(?:width|height)\s*[:=]/)
})
