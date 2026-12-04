import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync,readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
test('existing entry media must stay within reviewed size ceilings',()=>{
 for(const [file,limit] of [
  ['assets/PennyWildCardIntro-mobile-v3.webm',1800000],
  ['assets/WitchPennyAndKandy2-lightweight.mp4',1000000],
  ['assets/wildcard-home-bg-v2.webp',225000],
  ['public/static/performance-v2/ask-penny-16bit-still.webp',10000],
  ['public/static/Ask_Penny_16bit_Animated.gif',110000]
 ])assert.ok(statSync(new URL(file,root)).size<=limit,file+' exceeds reviewed ceiling');
});
test('existing still artwork is selected through the performance profile',()=>{
 const app=readFileSync(new URL('src/App.jsx',root),'utf8');
 const source=readFileSync(new URL('src/components/PerformanceStillSource.jsx',root),'utf8');
 assert.match(source,/profile.reduceEffects\?'all':media/);
 assert.ok((app.match(/<PerformanceStillSource /g)||[]).length>=20);
});
