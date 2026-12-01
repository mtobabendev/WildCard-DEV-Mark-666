import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DICE_COLORS, DEFAULT_DICE_COLOR, dicePalette, diceColorStyle} from '../src/components/dice-colors.js';
const read=p=>readFileSync(new URL('../src/components/'+p,import.meta.url),'utf8');
test('three selectable palettes share colors across both renderers',()=>{
 assert.deepEqual(Object.keys(DICE_COLORS),['white','obsidian','acid']);
 assert.equal(DEFAULT_DICE_COLOR,'white');
 assert.equal(dicePalette('invalid'),DICE_COLORS.white);
 for(const id of Object.keys(DICE_COLORS)){
  const p=dicePalette(id),style=diceColorStyle(id);
  assert.equal(style['--dice-marking'],p.marking);
  assert.equal(style['--dice-face-mid'],'rgb('+p.faces[1].join(',')+')');
 }
 assert.equal(dicePalette('obsidian').marking,'#ffffff');
 assert.equal(dicePalette('white').marking,'#111111');
 assert.equal(dicePalette('acid').marking,'#111111');
 const css=read('DiceTray.css'),poly=read('PolyDie.jsx'),tray=read('DiceTray.jsx');
 assert.ok(css.includes('var(--dice-face-mid)'));
 assert.ok(css.includes('background: var(--dice-marking);'));
 assert.ok(css.includes('animation: frostfire-flame'));
 assert.ok(css.includes('animation: frostfire-spark'));
 assert.ok(poly.includes('context.fillStyle = palette.marking'));
 assert.ok(poly.includes("context.shadowColor = '#6df1ff'"));
 assert.ok(poly.includes("context.shadowColor = '#ff6926'"));
 assert.equal((tray.match(/<PolyDie color=\{color\}/g)||[]).length,3);
 assert.match(tray,/<select value=\{color\} disabled=\{rolling\} onChange=\{event => setColor\(event.target.value\)\}/);
 assert.ok(poly.includes('previousRoll.current === rollKey'));
});
