import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('Jenn has a quiet orange awareness link in her panel corner', () => {
 const source = readFileSync(new URL('../src/components/JennPanel.jsx', import.meta.url), 'utf8');
 assert.match(source, /<a className="jenn-awareness-link" href="https:\/\/www\.nationalmssociety\.org\/" target="_blank" rel="noopener noreferrer" aria-label="[^"]+">\s*<svg className="jenn-awareness-ribbon"[^>]*aria-hidden="true" focusable="false">/);
 assert.match(source, /\.identity-card--jenn > \.jenn-awareness-link\s*\{[^}]*position: absolute;[^}]*top: 0;[^}]*right: 0;[^}]*width: 44px;[^}]*height: 44px;[^}]*opacity: \.72;/s);
 const svg = source.match(/<svg className="jenn-awareness-ribbon"[\s\S]*?<\/svg>/)?.[0];
 assert.ok(svg);
 assert.doesNotMatch(svg, /<title|<desc|<animate|onClick/);
 assert.ok(svg.includes('#ff891c'));
});
