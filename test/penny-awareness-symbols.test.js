import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('Penny has five accessible awareness links in her upper-right corner', () => {
 const app = read('src/App.jsx'), css = read('src/styles.css');
 assert.match(app, /<article className="identity-card identity-card--penny">\s*<div className="penny-awareness-symbols">/);
 const symbols = app.match(/<div className="penny-awareness-symbols"[^>]*>[\s\S]*?<\/div>/)?.[0];
 assert.ok(symbols);
 assert.equal((symbols.match(/<svg /g) || []).length, 5);
 for (const [url, icon] of [['https://www.komen.org/', 'penny-awareness-ribbon--pink'], ['https://www.nami.org/', 'penny-awareness-ribbon--green'], ['https://www.nationalmssociety.org/', 'penny-awareness-ribbon--orange'], ['https://988lifeline.org/', 'penny-awareness-ribbon--suicide-prevention'], ['https://autismsociety.org/', 'penny-awareness-puzzle']]) {
   const link = [...symbols.matchAll(/<a [^>]+>[\s\S]*?<\/a>/g)].find(m => m[0].includes('href="'+url+'"'))?.[0];
   assert.ok(link);
   assert.ok(link.includes(icon));
   assert.ok(link.includes('target="_blank" rel="noopener noreferrer" aria-label='));
   assert.ok(link.includes('aria-hidden="true" focusable="false"'));
 }
 for (const color of ['#ff5bd6', '#8d72ff', '#60cfff', '#68d98b', '#2bb8b0', '#ae79ef', '#ff891c']) assert.ok(symbols.includes(color));
 assert.doesNotMatch(symbols, /<title|<desc|<animate|onClick|penny-awareness-ribbon--purple/);
 assert.match(css, /\.identity-card--penny > \.penny-awareness-symbols\s*\{[^}]*position: absolute;[^}]*top: 0;[^}]*right: 0;[^}]*opacity: \.72;/s);
 assert.match(css, /\.identity-card--penny \.penny-awareness-link\s*\{[^}]*grid-column: auto;[^}]*grid-row: auto;[^}]*flex: 1 1 0;[^}]*width: 100%;[^}]*max-width: 44px;[^}]*height: 44px;/s);
 assert.match(css, /\.identity-card--penny > \.penny-awareness-symbols\s*\{[^}]*display: flex;[^}]*flex-direction: row;[^}]*flex-wrap: nowrap;[^}]*width: min\(220px, 100%\);/s);
});

test('Penny panel uses the approved philanthropy copy', () => {
 const app = read('src/App.jsx');
 assert.match(app, /<div className="penny-copy">\s*<p className="eyebrow">Digital Avatar of Lilith<\/p>\s*<h2>Penny<\/h2>\s*<p>\s*Controlled chaos\. Uncontrolled compassion\. We challenge conventions, create without limits, and champion causes that matter\. A little wickedness never stopped anyone from doing some good\.\s*<\/p>/);
});
