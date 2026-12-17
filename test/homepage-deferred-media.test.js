import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('homepage casino defers heavy game until near screen, keeps the existing game instance',()=>{
 const app=read('src/App.jsx'),defer=read('src/components/DeferredHomeCasino.jsx');
 assert.ok(app.includes('<DeferredHomeCasino><DiceCasino compact initialMode="slots" /></DeferredHomeCasino>'));
 assert.ok(defer.includes("rootMargin:'160px'"));
 assert.ok(defer.includes('if(ready)return <Suspense'));
 assert.ok(defer.includes('{children}</Suspense>'));
 assert.ok(app.includes("const DiceCasino = lazy(() => import('./components/DiceCasino.jsx'))"));
 assert.ok(!app.includes("import DiceCasino from './components/DiceCasino.jsx'"));
 assert.ok(defer.includes("typeof IntersectionObserver==='undefined'"));
});
test('decorative posters remain available without starting playback; native controls are unchanged',()=>{
 const src=read('src/components/ViewportVideo.jsx');
 assert.ok(src.includes('const posterSource = props.poster || poster;'));
 assert.ok(src.includes('poster={posterSource}'));
 assert.ok(!src.includes('posterReady'));
 assert.ok(src.includes('autoPlay={false}'));
 assert.ok(src.includes('preload="none"'));
 assert.ok(src.includes('waitingForInteraction'));
 assert.ok(src.includes('return <video {...props} ref={ref} preload="none" />;'));
});
