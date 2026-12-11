import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('the mystical border belongs only to the tarot tile and respects motion preferences',()=>{
 const jsx=read('src/components/DiceCasino.jsx'),css=read('src/components/DiceCasino.css');
 assert.ok(jsx.includes("game.id==='tarot'?' dice-casino__selector--tarot':''"));
 for(const c of ['#ff80cf','#67bfff','#b18aff','#dce4f0'])assert.ok(css.includes(c));
 assert.ok(css.includes('wc-tarot-border 8s ease-in-out infinite'));
 assert.ok(css.includes('@media(prefers-reduced-motion:reduce){.dice-casino .dice-casino__selector--tarot{animation:none}}'));
 assert.ok(css.includes('[data-performance="lightweight"] .dice-casino .dice-casino__selector--tarot{animation:none}'));
 assert.ok(css.includes('.dice-casino__selector--tarot[aria-pressed="true"]'));
});
