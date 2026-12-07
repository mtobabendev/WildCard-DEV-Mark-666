import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {casinoMode} from '../src/components/casino-mode.js';
const read=name=>readFileSync(new URL('../src/components/'+name,import.meta.url),'utf8');
test('casino deep links resolve to one game',()=>{
 assert.equal(casinoMode('?mode=craps'),'craps');
 assert.equal(casinoMode('?mode=slots'),'slots');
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
