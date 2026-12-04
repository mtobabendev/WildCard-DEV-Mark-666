import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'

const source = path => readFileSync(new URL(path, import.meta.url), 'utf8')

test('Nurse Penny tap toggle reuses one component on mobile and desktop', () => {
  const mobile = source('../src/PennyAfterHours.jsx')
  const desktop = source('../src/components/AfterHoursDesktop.jsx')
  assert.match(mobile, /<NursePennyEasterEgg className="penny-fans__nurse-easter-egg" \/>/)
  assert.match(desktop, /post\.id === 'nurse-post' \? <NursePennyEasterEgg className="ah-desktop__post-image" \/>/)
  assert.match(desktop, /onClick=\{\(\) => setSelected\(post\.media\)\}/)
})

test('Nurse post starts with the private video and taps toggle the original loop', () => {
  const component = source('../src/components/NursePennyEasterEgg.jsx')
  assert.ok(component.includes("const PRIMARY = pennyPrivateMedia('NursePenny.mp4')"))
  assert.ok(component.includes("const ALTERNATE = '/static/SpermBankPennyLoop.webm'"))
  assert.ok(component.includes('useState(false)'))
  assert.ok(component.includes('alternate ? ALTERNATE : PRIMARY'))
  assert.ok(component.includes('setAlternate(previous => !previous)'))
  assert.ok(component.includes('<ViewportVideo'))
  assert.ok(component.includes('budgeted respectReducedMotion'))
  assert.ok(component.includes('loop'))
  assert.ok(component.includes('failed ? <img'))
  assert.ok(component.includes('onPlaybackFailure={onFailure}'))
})

test('nurse media styles preserve the existing image footprint and clickable area', () => {
  const css = source('../src/components/NursePennyEasterEgg.css')
  assert.match(css, /aspect-ratio: 1496 \/ 1023/)
  assert.match(css, /object-fit: contain/)
  assert.match(css, /pointer-events: none/)
  assert.match(css, /focus-visible/)
})

test('user-supplied clip is packaged alongside the approved static post media', () => {
  const clip = new URL('../public/static/SpermBankPennyLoop.webm', import.meta.url)
  const bytes = readFileSync(clip)
  assert.ok(statSync(clip).size > 600000)
  assert.ok(statSync(clip).size < 1000000)
  assert.deepEqual([...bytes.subarray(0, 4)], [0x1a, 0x45, 0xdf, 0xa3])
})
