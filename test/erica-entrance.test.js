import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const helper = readFileSync(new URL('../src/components/erica-entrance.js', import.meta.url),'utf8');
test('Erica intro is one shot, skippable, and fails open',()=>{
 assert.match(helper,/prefers-reduced-motion: reduce/);
 assert.match(helper,/tap.addEventListener\('click', finish\)/);
 assert.match(helper,/skip.addEventListener\('click', finish\)/);
 assert.match(helper,/video.addEventListener\('ended', finish\)/);
 assert.match(helper,/video.addEventListener\('error', finish\)/);
 assert.match(helper,/setTimeout\(finish, 4000\)/);
 assert.match(helper,/setTimeout\(finish, 15000\)/);
 assert.match(helper,/video.pause\(\); video.removeAttribute\('src'\); video.load\(\)/);
 assert.match(helper,/video.muted = true/);
 assert.doesNotMatch(helper,/video.loop\s*=/);
});
test('all Erica member-profile entry routes share one intro before the unchanged gate',()=>{
 const src=readFileSync(new URL('../src/main.jsx', import.meta.url),'utf8');
 assert.match(src,/if \(area === 'erica'\) \{[\s\S]*?await playEricaEntrance\('\/static\/erica-entrance.mp4'\)/);
 assert.match(src,/<AfterHoursGate area=\{area\}><AfterHoursPrivateArea area=\{area\}/);
});
