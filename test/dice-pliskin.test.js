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
  assert.match(read('src/App.jsx').toString(),/<DiceCasino compact/);
  assert.match(read('src/DiceLab.jsx').toString(),/<DiceCasino initialMode/);
  assert.match(read('src/components/DiceCasino.jsx').toString(),/<DiceTray compact=\{compact\} onRoll=\{onRoll\}/);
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

test('Tiefling and Pliskin flank the existing dice using the same playback guards', () => {
  const s=read('src/components/DiceTray.jsx').toString();
  const left=s.indexOf('src="/static/dice/PennyTieflingDice.mp4"');
  const right=s.indexOf('src="/static/dice/PennyPliskinDice.mp4"');
  assert.ok(left>=0 && right>left && s.indexOf('className="dice-lab__dice"')>right);
  assert.equal((s.match(/active=\{!rolling\} loop budgeted respectReducedMotion/g)||[]).length,2);
  assert.equal((s.match(/performance\.name !== 'lightweight' && <ViewportVideo/g)||[]).length,2);
  assert.match(read('src/components/DiceTray.css').toString(),/\.dice-lab__pliskin\.dice-lab__tiefling\s*\{[^}]*inset: 0 auto 0 0/);
  const clip=read('public/static/dice/PennyTieflingDice.mp4');
  const poster=read('public/static/dice/PennyTieflingDice.webp');
  assert.equal(clip.toString('ascii',4,8),'ftyp');
  assert.equal(poster.toString('ascii',0,4),'RIFF');
  assert.equal(poster.toString('ascii',8,12),'WEBP');
  assert.ok(clip.length<700000);
  assert.ok(poster.length<100000);
});
