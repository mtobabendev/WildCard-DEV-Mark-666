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

test('all homepage spinner pictures keep animated art mounted independent of profile',()=>{
 const app=readFileSync(new URL('src/App.jsx',root),'utf8');
 const source=readFileSync(new URL('src/components/PerformanceStillSource.jsx',root),'utf8');
 const blocks=app.match(/<picture className="(?:director-stripagram-art|penny-link-card-art)" aria-hidden="true">[\s\S]*?<\/picture>/g)||[];
 assert.equal(blocks.length,24);
 assert.ok(!app.includes('DeferredSpinnerPicture'));
 for(const block of blocks){
  assert.ok(block.includes('<PerformanceStillSource spinnerProtected '));
  assert.ok(block.includes('loading="eager"'));
  assert.ok(!block.includes('loading="lazy"'));
  assert.match(block,/<img\s+src=/);
 }
 assert.ok(source.includes("media='(prefers-reduced-motion: reduce)'"));
 assert.ok(source.includes("media={spinnerProtected?media:profile.reduceEffects?'all':media}"));
});

test('main, creator and archive orbit media opt out of global decoder throttling',()=>{
 const read=p=>readFileSync(new URL(p,root),'utf8');
 const spinner=read('src/components/Spinner.jsx');
 const viewport=read('src/components/ViewportVideo.jsx');
 assert.ok(!spinner.includes('selectedSpinnerOnly'));
 assert.ok(!spinner.includes('constrained'));
 assert.ok(!spinner.includes('usePerformance'));
 assert.match(spinner,/channel.video\s*&& open\s*&& \(!isWatch \|\| index === activeIndex\)/);
 assert.ok(spinner.includes('spinnerProtected={!isWatch} respectReducedMotion'));
 assert.ok(spinner.includes('active={open && pageVisible && ((!isWatch && !compact) || index === activeIndex)}'));
 assert.ok(spinner.includes('!compact && time > resumeAtRef.current'));
 assert.ok(viewport.includes('spinnerProtected = false'));
 assert.ok(viewport.includes('const profile = spinnerProtected ? PROFILES.cinematic : deviceProfile'));
 assert.ok(viewport.includes('budget: budgeted && profile.releaseOffscreen ? decorativeVideoBudget : undefined'));
 assert.ok(viewport.includes('poster={posterSource}'));
 assert.ok(read('src/components/CreatorDisplayOrbit.jsx').includes('budgeted spinnerProtected respectReducedMotion loop'));
 assert.ok(read('src/components/MarkThreeCarousel.jsx').includes('<ViewportVideo spinnerProtected src='));
 assert.doesNotMatch(read('src/performance.css'),/data-performance[^\n]*\.(?:mini-spinner|spinner-center-panel|spinner-card|spinner-deck|mark3-carousel__center)/);
});

test('offscreen spinner suspends its frame loop and decorative CSS without changing media gates',()=>{
 const spinner=readFileSync(new URL('src/components/Spinner.jsx',root),'utf8');
 const css=readFileSync(new URL('src/performance.css',root),'utf8');
 assert.match(spinner,/const \[inViewport, setInViewport\] = useState\(true\)/);
 assert.ok(spinner.includes("typeof IntersectionObserver === 'undefined'"));
 assert.ok(spinner.includes('if (entry.target === stage) setInViewport(entry.isIntersecting)'));
 assert.ok(spinner.includes('return () => observer.disconnect()'));
 assert.match(spinner,/!open\s*\|\| !inViewport\s*\|\| !pageVisible/);
 assert.match(spinner,/compact,\s*inViewport,\s*isWatch,/);
 assert.ok(spinner.includes('cancelAnimationFrame(frameRef.current)'));
 assert.ok(spinner.includes("inViewport ? '' : ' is-offscreen'"));
 assert.ok(css.includes('.mini-spinner.is-offscreen:not(:focus-within):not(.is-dragging) .mini-spinner-track,'));
 assert.ok(css.includes('.mini-spinner.is-offscreen:not(:focus-within):not(.is-dragging) .mini-spinner-track > a::after,'));
 assert.ok(css.includes('.spinner-stage.is-offscreen .spinner-center-panel img,'));
 assert.ok(css.includes('animation-play-state: paused !important;'));
 assert.ok(!css.includes('content-visibility: hidden'));
});
