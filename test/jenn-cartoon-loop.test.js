import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('Jenn cartoon uses decorative muted looping playback without native controls',()=>{
 const source=readFileSync(new URL('../src/components/JennPanel.jsx',import.meta.url),'utf8');
 const player=source.match(/<ViewportVideo\s+budgeted\s+src=\{TOON\}[\s\S]*?\/>/)?.[0];
 assert.ok(player);assert.match(player,/\bloop\b/);assert.doesNotMatch(player,/\bcontrols\b/);assert.match(player,/poster=\{TOON_POSTER\}/);assert.match(player,/respectReducedMotion/);
});

test('Jenn frames follow the actual artwork and preserve the intro full-height ending',()=>{
 const source=readFileSync(new URL('../src/components/JennPanel.jsx',import.meta.url),'utf8');
 const css=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
 assert.ok(source.includes("video.toggleAttribute('data-full-frame', video.currentTime >= 29.75)"));
 assert.ok(source.includes('onTimeUpdate={fitJennIntro}'));
 assert.ok(source.includes('onSeeking={fitJennIntro}'));
 assert.ok(source.includes('aspect-ratio: auto 25 / 34;'));
 assert.match(css,/\.jenn-video-shell video\s*\{[^}]*aspect-ratio: 64 \/ 81;[^}]*object-fit: cover;/s);
 assert.match(css,/\.jenn-video-shell video\[data-full-frame\]\s*\{[^}]*aspect-ratio: 2 \/ 3;[^}]*object-fit: contain;/s);
});

test('Jenn Wednesday artwork fills the mobile intro column with budgeted motion and a static fallback',()=>{
 const source=readFileSync(new URL('../src/components/JennPanel.jsx',import.meta.url),'utf8');
 assert.match(source,/<ViewportVideo budgeted src=\{WEDNESDAY\} poster=\{WEDNESDAY_POSTER\} loop respectReducedMotion/);
 assert.match(source,/min-width: 241px\) and \(max-width: 600px\)/);
 for(const file of ['JennWednesday.mp4','JennWednesday.webp']) assert.ok(readFileSync(new URL('../public/static/'+file,import.meta.url)).length>0);
});
