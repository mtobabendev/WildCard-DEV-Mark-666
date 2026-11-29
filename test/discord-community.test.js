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
 assert.match(app, /className="penny-destination-pill penny-destination-pill--office"\s+href=\{WILDCARD_DISCORD_INVITE\}/);
 for (const source of [app, bunker]) {
  assert.match(source, /href=\{WILDCARD_DISCORD_INVITE\}\s+target="_blank"\s+rel="noopener noreferrer"/);
  assert.match(source, /href=\{DISCORD_DOWNLOAD_URL\}/);
 }
 assert.doesNotMatch(bunker, /community and Penny bot are not open yet/);
 assert.match(app, /className="identity-link-card owner-link-card--discord"\s+href=\{WILDCARD_DISCORD_INVITE\}\s+target="_blank"\s+rel="noopener noreferrer"/);
 assert.doesNotMatch(app, /discord\.com\/users\/1503417641086488708/);
});
