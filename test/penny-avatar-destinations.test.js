import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('Penny destination links sit immediately below her avatar, outside the watch media condition', () => {
 const app = read('src/App.jsx'), css = read('src/styles.css');
 const panel = app.slice(app.indexOf('<article className="identity-card identity-card--penny">'));
 const avatar = panel.indexOf('<div className="penny-video-static">');
 const media = panel.indexOf('<PennyLoopVideo', avatar);
 const pills = panel.indexOf('<div className="penny-destination-pills">', media);
 const copy = panel.indexOf('<div className="penny-copy">', pills);
 const directors = panel.indexOf('<aside className="directors-mini-panel"', copy);
 assert.ok(avatar > 0 && media > avatar && pills > media && copy > pills && directors > copy);
 assert.match(panel.slice(media, pills), /<\/div>\s*<\/>\s*\)\}/);
 const links = panel.slice(pills, copy);
 assert.match(links, /href=\{WILDCARD_DISCORD_INVITE\}/);
 assert.match(links, /href="https:\/\/pennysoffice\.wildcarddev\.com\/"/);
 assert.equal((panel.match(/className="penny-destination-pills"/g) || []).length, 1);
 assert.match(css, /\.identity-card--penny > \.penny-video-static,\s*\.identity-card--penny > \.penny-copy\s*\{[^}]*align-self: start;[^}]*grid-row: auto;/s);
 assert.match(css, /\.identity-card--penny \.penny-video-static \.penny-destination-pill\s*\{[^}]*grid-column: 1;[^}]*min-height: 44px;/s);
});

test('Penny portrait is a viewport-aware looping video below the destination links, with no active destination', () => {
 const app = read('src/App.jsx'), css = read('src/styles.css');
 assert.match(app, /const PENNY_PORTRAIT_PORTAL_URL = undefined;/);
 const panel = app.slice(app.indexOf('<article className="identity-card identity-card--penny">'));
 const pills = panel.indexOf('<div className="penny-destination-pills">');
 const card = panel.indexOf('className="penny-portrait-portal"');
 const copy = panel.indexOf('<div className="penny-copy">');
 assert.ok(pills > 0 && card > pills && copy > card);
 assert.match(panel.slice(card,copy), /href=\{PENNY_PORTRAIT_PORTAL_URL\}[\s\S]*?aria-disabled=\{!PENNY_PORTRAIT_PORTAL_URL \|\| undefined\}[\s\S]*?<ViewportVideo budgeted budgetExempt respectReducedMotion[\s\S]*?active=\{pennyVideoActive\}[\s\S]*?src="\/static\/5472-panel\.mp4"[\s\S]*?poster="\/static\/5472-panel\.webp"[\s\S]*?fallbackSrc="\/static\/5472-panel\.webm"[\s\S]*?\bloop\b/);
 assert.match(css, /\.identity-card--penny \.penny-portrait-portal > video\s*\{[^}]*aspect-ratio: 1 \/ 1;[^}]*object-fit: contain;/s);
});
