import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {casinoMode} from '../src/components/casino-mode.js';
const read=name=>readFileSync(new URL('../src/components/'+name,import.meta.url),'utf8');
test('casino deep links resolve to one game',()=>{
 assert.equal(casinoMode('?mode=craps'),'craps');
 assert.equal(casinoMode('?mode=slots'),'slots');
 assert.equal(casinoMode('?mode=tarot'),'tarot');
 assert.equal(casinoMode('?mode=other'),'dice');
 assert.equal(casinoMode(''),'dice');
});
test('old craps shortcut opens the canonical table, not a second game',()=>{
 const tray=read('DiceTray.jsx'),hub=read('DiceCasino.jsx');
 assert.ok(tray.includes('onClick={onOpenCraps}'));
 assert.ok(hub.includes("onOpenCraps={()=>setMode('craps')}"));
 assert.equal((hub.match(/<PennyCraps/g)||[]).length,1);
 assert.equal(existsSync(new URL('../src/components/craps-game.js',import.meta.url)),false);
 assert.ok(!tray.includes('crapsMode'));
});
test('wallpaper and single roll button are inside the table, ahead of betting groups',()=>{
 const jsx=read('PennyCraps.jsx'),css=read('PennyCraps.css');
 assert.equal((jsx.match(/<ViewportVideo/g)||[]).length,1);
 assert.equal((jsx.match(/className="pcr__roll"/g)||[]).length,1);
 assert.ok(jsx.indexOf('className="pcr__wallpaper"')<jsx.indexOf('className="pcr__table-content"'));
 assert.ok(jsx.indexOf('className="pcr__roll"')<jsx.indexOf('SPOT_GROUPS.map'));
 assert.match(css,/\.pcr__wallpaper\{[^}]*position:sticky[^}]*pointer-events:none/);
 assert.match(css,/\.pcr__wallpaper video\{[^}]*object-fit:cover/);
});

test('shared swipe handler restores touch rolls without intercepting table scrolling',()=>{
 const tray=read('DiceTray.jsx'),craps=read('PennyCraps.jsx'),swipe=read('dice-swipe.js'),css=read('PennyCraps.css');
 assert.ok(tray.includes('useDiceSwipe(roll,rolling)'));
 assert.ok(craps.includes('useDiceSwipe(roll,locked)'));
 assert.ok(craps.includes('{...swipe}'));
 assert.match(swipe,/onPointerCancel/);
 assert.match(swipe,/Math\.hypot.*>45/);
 assert.match(css,/\.pcr__shoot\{touch-action:pan-y/);
 assert.match(css,/@container \(min-width:480px\)\{[^}]*background-position:center top/);
});

test('casino selectors use all three local WebP assets and accessible pressed states',()=>{
 const jsx=read('DiceCasino.jsx'),css=read('DiceCasino.css');
 for(const name of ['dice-tray.webp','penny-slots.webp','kandy-craps.webp']){
  assert.ok(jsx.includes(name));
  const data=readFileSync(new URL('../public/static/dice/casino-icons/'+name,import.meta.url));
  assert.equal(data.toString('ascii',0,4),'RIFF');
  assert.equal(data.toString('ascii',8,12),'WEBP');
  assert.ok(data.length<100000);
 }
 assert.ok(jsx.includes('aria-pressed={mode===game.id}'));
 assert.ok(jsx.includes('onClick={()=>setMode(game.id)}'));
 assert.ok(jsx.includes('{game.label}'));
 assert.ok(css.includes('repeat(4,minmax(0,1fr))'));
 assert.ok(css.includes('object-fit:contain'));
});

test('Kandy action skins preserve native action handlers and use local silent video with static fallbacks',()=>{
 const tray=read('DiceTray.jsx'),craps=read('PennyCraps.jsx'),media=read('KandyButtonMedia.jsx'),css=read('KandyButtonMedia.css');
 assert.ok(tray.includes('onClick={onOpenCraps}><KandyButtonMedia kind="play"'));
 assert.ok(craps.includes('onClick={roll}><KandyButtonMedia kind="roll"'));
 assert.ok(craps.includes('useDiceSwipe(roll,locked)'));
 assert.ok(media.includes("profile.name!=='lightweight'"));
 assert.ok(media.includes('loop budgeted respectReducedMotion'));
 assert.ok(media.includes('onPlaybackFailure={fail}'));
 assert.match(css,/aspect-ratio:3\/1/);
 for(const kind of ['play','roll'])for(const ext of ['mp4','webp'])assert.ok(existsSync(new URL('../public/static/dice/kandy-buttons/kandy-'+kind+'-button.'+ext,import.meta.url)));
});

test('Tarot is the fourth selection using the shared chamber and no wallet',()=>{const hub=read('DiceCasino.jsx'),chamber=read('TarotChamber.jsx');assert.ok(hub.includes("mode==='tarot'?<Suspense"));assert.ok(hub.includes('<TarotChamber host="penny" casino budgetedBacks />'));assert.ok(hub.includes("(mode==='slots'||mode==='craps')&&!compact"));assert.ok(chamber.includes('[open,setOpen]=useState(casino)'));for(const kind of ['idle','active'])for(const ext of ['mp4','webm','webp'])assert.ok(existsSync(new URL('../public/static/dice/casino-icons/penny-tarot-'+kind+'.'+ext,import.meta.url)));});

test('desktop point rail is outside the wallpaper; phone retains the overlay',()=>{
 const jsx=read('PennyCraps.jsx'),css=read('PennyCraps.css');
 assert.equal((jsx.match(/className="pcr__points"/g)||[]).length,1);
 assert.ok(jsx.indexOf('className="pcr__points"')<jsx.indexOf('className="pcr__table-content"'));
 assert.ok(css.includes('.pcr__wallpaper{grid-area:1/1/3/2'));
 assert.match(css,/@media \(min-width:601px\) and \(pointer:fine\)\{[\s\S]*?\.pcr__wallpaper\{grid-area:2\/1;background-position:center top\}/);
});
