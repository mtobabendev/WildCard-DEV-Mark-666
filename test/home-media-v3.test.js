import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const size=p=>statSync(new URL('../'+p,import.meta.url)).size;
test('new homepage media variants retain smaller files and preserve original sources',()=>{
 for(const [original,optimized] of [
 ['public/static/JennToon.webm','public/static/performance-v3/jenn-toon.webm'],
 ['public/static/kandy-suno.webm','public/static/performance-v3/kandy-suno.webm'],
 ['public/static/kandy-looking-glass.webm','public/static/performance-v3/kandy-looking-glass.webm'],
 ['assets/PennyWildCardIntro-new-mobile-optimized.webm','assets/PennyWildCardIntro-mobile-v3.webm'],
 ['assets/wildcard-logo-penny.png','assets/wildcard-logo-penny-ui.webp']]){
  assert.ok(size(optimized)<size(original)*.6);
 }
 assert.match(read('src/App.jsx'), /<ViewportVideo budgeted respectReducedMotion\s+poster="\/static\/performance-v3\/kandy-looking-glass.webp"\s+src="\/static\/kandy-looking-glass.webm"/);
 assert.doesNotMatch(read('src/App.jsx'), /className="kandy-suno-cta"/);
 assert.match(read('src/App.jsx'), /className="kandy-suno-video-label"/);
 assert.match(read('src/main.jsx'),/max-width: 600px/);
 assert.match(read('src/main.jsx'),/source src=\{pennySaysHelloWebm\}/);
});
test('versioned media caching is immutable but replaceable media remains revalidated',()=>{
 const headers=JSON.parse(read('vercel.json')).headers;
 assert.ok(headers.some(h=>h.source==='/static/performance-v3/(.*)'&&h.headers.some(v=>v.value.includes('immutable'))));
 assert.ok(headers.some(h=>h.source==='/static/JennToon.webm'&&h.headers.some(v=>v.value.includes('must-revalidate'))));
});
