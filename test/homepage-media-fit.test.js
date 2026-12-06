import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('homepage media aspect ratios apply before desktop-only layout overrides',()=>{
 const css=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
 const start=css.indexOf('/* Homepage media frames:');
 const end=css.indexOf('/* Desktop homepage:',start);
 assert.ok(start>=0&&end>start);
 const shared=css.slice(start,end);
 assert.doesNotMatch(shared,/@media/);
 assert.match(shared,/\.penny-video-shell\s*\{\s*height: auto;\s*aspect-ratio: 3 \/ 2;/);
 assert.match(shared,/data-clip-index="1"\]\)\s*\{\s*aspect-ratio: 2 \/ 3;/);
 assert.match(shared,/data-clip-index="2"\]\)\s*\{\s*aspect-ratio: 31 \/ 37;/);
 assert.match(shared,/\.ashley-video-shell\s*\{\s*aspect-ratio: 80 \/ 107;/);
 assert.match(shared,/aria-pressed="true"\]\s*\{\s*aspect-ratio: 457 \/ 500;/);
 assert.doesNotMatch(css,/\.penny-loop-video\[src\*="ClubPennyLapDance1"\]/);
 assert.doesNotMatch(css.slice(end),/\.penny-video-shell|\.ashley-video-shell|\.ashley-memory-flip/);
});
