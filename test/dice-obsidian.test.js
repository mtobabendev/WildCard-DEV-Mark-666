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

test('special effects are color-specific, decorative and acid only appears on a roll',()=>{
 const tray=read('DiceTray.jsx'),css=read('DiceTray.css');
 assert.match(tray,/color === 'obsidian' && <span className="dice-lab__shadow-smoke" aria-hidden="true"/);
 assert.match(tray,/color === 'acid' && rolling && \(\s*<span key=\{die.rollKey\} className="dice-lab__acid-splash" aria-hidden="true">\s*<i \/><i \/><i \/>/);
 assert.match(css,/\.dice-lab__shadow-smoke\s*\{[^}]*pointer-events: none/);
 assert.match(css,/\.dice-lab__acid-splash\s*\{[^}]*pointer-events: none/);
 assert.ok(css.includes('animation: dice-shadow-drift'));
 assert.ok(css.includes('animation: dice-acid-drop'));
 assert.ok(css.includes('[data-performance="lightweight"] .dice-lab__acid-splash i { animation: none; }'));
 assert.ok(css.includes('.dice-lab__acid-splash { display: none; }'));
 assert.ok(css.includes('animation: frostfire-flame'));
 assert.ok(css.includes('animation: frostfire-spark'));
});
