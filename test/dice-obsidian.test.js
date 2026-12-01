import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../src/components/'+p,import.meta.url),'utf8');
test('obsidian dice retain white markings and frostfire effects',()=>{
 const css=read('DiceTray.css');
 const poly=read('PolyDie.jsx');
 assert.ok(css.includes('linear-gradient(148deg, #353535 0%, #161616 42%, #080808 73%, #020202 100%)'));
 assert.match(css,/\.dice-lab__pip\s*\{\s*background: #fff;/);
 assert.ok(css.includes('animation: frostfire-flame'));
 assert.ok(css.includes('animation: frostfire-spark'));
 for(const color of ['[52, 52, 52]','[22, 22, 22]','[5, 5, 5]'])assert.ok(poly.includes(color));
 assert.ok(poly.includes("context.fillStyle = '#ffffff'"));
 assert.ok(poly.includes("context.shadowColor = '#6df1ff'"));
 assert.ok(poly.includes("context.shadowColor = '#ff6926'"));
});
