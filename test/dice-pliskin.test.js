import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../'+p, import.meta.url));
test('shared tray uses local media and preserves reduced-motion, lightweight and roll guards', () => {
  const s=read('src/components/DiceTray.jsx').toString();
  assert.match(s,/performance\.name !== 'lightweight' && <ViewportVideo/);
  assert.match(s,/active=\{!rolling\} loop budgeted respectReducedMotion/);
  assert.match(s,/onPointerDown=\{onPointerDown\} onPointerUp=\{onPointerUp\}/);
  assert.match(s,/randomDie\(sides\)/);
  assert.match(read('src/App.jsx').toString(),/<DiceTray compact/);
  assert.match(read('src/DiceLab.jsx').toString(),/<DiceTray onRoll=\{onRoll\}/);
  assert.match(read('src/components/DiceTray.css').toString(),/\.dice-lab__pliskin\s*\{[^}]*pointer-events:\s*none/);
});
test('local Penny Pliskin media is present and uses expected container formats', () => {
  const clip=read('public/static/dice/PennyPliskinDice.mp4');
  const poster=read('public/static/dice/PennyPliskinDice.webp');
  assert.equal(clip.toString('ascii',4,8),'ftyp');
  assert.equal(poster.toString('ascii',0,4),'RIFF');
  assert.equal(poster.toString('ascii',8,12),'WEBP');
  assert.ok(clip.length<600000);
  assert.ok(poster.length<100000);
});
