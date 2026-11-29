import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('Jenn cartoon uses decorative muted looping playback without native controls',()=>{
 const source=readFileSync(new URL('../src/components/JennPanel.jsx',import.meta.url),'utf8');
 const player=source.match(/<ViewportVideo\s+budgeted\s+src=\{TOON\}[\s\S]*?\/>/)?.[0];
 assert.ok(player);assert.match(player,/\bloop\b/);assert.doesNotMatch(player,/\bcontrols\b/);assert.match(player,/poster=\{TOON_POSTER\}/);assert.match(player,/respectReducedMotion/);
});
