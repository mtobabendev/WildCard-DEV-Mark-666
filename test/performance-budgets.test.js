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

test('constrained spinner artwork is deferred without removing native links or picture sources',()=>{
 const app=readFileSync(new URL('src/App.jsx',root),'utf8');
 const wrappers=app.match(/<DeferredSpinnerPicture className="(?:director-stripagram-art|penny-link-card-art)" aria-hidden="true">/g)||[];
 assert.equal(wrappers.length,24);
 assert.equal((app.match(/<\/DeferredSpinnerPicture>/g)||[]).length,wrappers.length);
 assert.ok(app.includes("ref.current?.closest('.mini-spinner')"));
 assert.ok(app.includes("{ rootMargin: '64px' }"));
 assert.ok(app.includes("if (ready || !releaseOffscreen) return undefined"));
 assert.ok(app.includes("typeof IntersectionObserver === 'undefined'"));
 assert.ok(app.includes("target.addEventListener('focusin', activate)"));
 assert.ok(app.includes("target.addEventListener('pointerdown', activate)"));
 assert.ok(app.includes("observer.disconnect()"));
 assert.ok(app.includes("return <picture {...props} ref={ref}>{(!releaseOffscreen || ready) && children}</picture>"));
});

test('activated spinner pictures do not wait on a second native lazy-loading gate',()=>{
 const app=readFileSync(new URL('src/App.jsx',root),'utf8');
 const blocks=app.match(/<DeferredSpinnerPicture\b[\s\S]*?<\/DeferredSpinnerPicture>/g)||[];
 assert.equal(blocks.length,24);
 for(const block of blocks){
  assert.ok(block.includes('loading="eager"'));
  assert.ok(!block.includes('loading="lazy"'));
 }
});

test('offscreen spinner suspends its frame loop and decorative CSS without changing media gates',()=>{
 const spinner=readFileSync(new URL('src/components/Spinner.jsx',root),'utf8');
 const css=readFileSync(new URL('src/performance.css',root),'utf8');
 assert.match(spinner,/const \[inViewport, setInViewport\] = useState\(true\)/);
 assert.ok(spinner.includes("typeof IntersectionObserver === 'undefined'"));
 assert.ok(spinner.includes('if (entry.target === stage) setInViewport(entry.isIntersecting)'));
 assert.ok(spinner.includes('return () => observer.disconnect()'));
 assert.match(spinner,/!open\s*\|\| !inViewport\s*\|\| !pageVisible/);
 assert.match(spinner,/constrained,\s*inViewport,\s*isWatch,/);
 assert.ok(spinner.includes('cancelAnimationFrame(frameRef.current)'));
 assert.ok(spinner.includes("inViewport ? '' : ' is-offscreen'"));
 assert.ok(css.includes('.mini-spinner.is-offscreen:not(:focus-within):not(.is-dragging) .mini-spinner-track,'));
 assert.ok(css.includes('.mini-spinner.is-offscreen:not(:focus-within):not(.is-dragging) .mini-spinner-track > a::after,'));
 assert.ok(css.includes('.spinner-stage.is-offscreen .spinner-center-panel img,'));
 assert.ok(css.includes('animation-play-state: paused !important;'));
 assert.ok(!css.includes('content-visibility: hidden'));
});
