import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WILDCARD_DISCORD_INVITE, DISCORD_DOWNLOAD_URL } from '../src/components/discord-community.js';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('all public WildCard DEV Discord entry points use the same community invite', () => {
 const app = read('src/App.jsx'), bunker = read('src/Bunker.jsx');
 assert.equal(WILDCARD_DISCORD_INVITE, 'https://discord.gg/VSrg3XKceC');
 assert.equal(DISCORD_DOWNLOAD_URL, 'https://discord.com/download');
 assert.equal((app.match(/href=\{WILDCARD_DISCORD_INVITE\}/g) || []).length, 4);
 assert.match(app, /className="penny-link-card penny-link-card--discord"\s+href=\{WILDCARD_DISCORD_INVITE\}/);
 for (const source of [app, bunker]) {
  assert.match(source, /href=\{WILDCARD_DISCORD_INVITE\}\s+target="_blank"\s+rel="noopener noreferrer"/);
  assert.match(source, /href=\{DISCORD_DOWNLOAD_URL\}/);
 }
 assert.doesNotMatch(bunker, /community and Penny bot are not open yet/);
 assert.match(app, /className="identity-link-card owner-link-card--discord"\s+href=\{WILDCARD_DISCORD_INVITE\}\s+target="_blank"\s+rel="noopener noreferrer"/);
 assert.doesNotMatch(app, /discord\.com\/users\/1503417641086488708/);
});

test('Discord Bunker feature uses the animated banner without changing the invite or download link', () => {
 const app = read('src/App.jsx'), css = read('src/styles.css');
 const feature = app.slice(app.indexOf('<div className="penny-bunker-feature">'), app.indexOf(') : (', app.indexOf('<div className="penny-bunker-feature">')));
 assert.match(feature, /href=\{WILDCARD_DISCORD_INVITE\}[^>]*aria-label="Join the Discord Bunker"/);
 assert.ok(feature.includes('<ProjectButtonArt destination="discord" active={open && pageVisible} />'));
 assert.ok(feature.includes('href={DISCORD_DOWNLOAD_URL}'));
 const art = app.slice(app.indexOf("if (destination === 'discord')"), app.indexOf("if (destination === 'labs'"));
 assert.ok(art.includes('width="960" height="320"'));
 assert.match(art, /ViewportVideo budgeted respectReducedMotion active=\{active\}/);
 assert.ok(art.includes('loop disablePictureInPicture'));
 assert.ok(art.includes('src="/static/pennys-discord-bunker.webm" poster="/static/pennys-discord-bunker.webp"'));
 assert.match(css, /\.project-button-banner\.project-button-discord \{ aspect-ratio: 3 \/ 1; \}/);
 assert.match(css, /html\[data-performance="lightweight"\] \.project-button-banner > video \{ display: none; \}/);
 const video = readFileSync(new URL('../public/static/pennys-discord-bunker.webm', import.meta.url));
 const poster = readFileSync(new URL('../public/static/pennys-discord-bunker.webp', import.meta.url));
 assert.equal(video.subarray(0,4).toString('hex'), '1a45dfa3');
 assert.equal(poster.subarray(8,12).toString(), 'WEBP');
 assert.ok(video.length < 1000000 && poster.length < 100000);
});
