import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Jenn has a quiet, noninteractive orange awareness ribbon in her panel corner', () => {
  const source = readFileSync(new URL('../src/components/JennPanel.jsx', import.meta.url), 'utf8');
  assert.match(source, /<svg className="jenn-awareness-ribbon"[^>]*aria-hidden="true" focusable="false">/);
  assert.match(source, /\.identity-card--jenn > \.jenn-awareness-ribbon\s*\{[^}]*position: absolute;[^}]*top: \.35rem;[^}]*right: \.35rem;[^}]*opacity: \.72;[^}]*pointer-events: none;/s);
  const svg = source.match(/<svg className="jenn-awareness-ribbon"[\s\S]*?<\/svg>/)?.[0];
  assert.ok(svg);
  assert.doesNotMatch(svg, /<title|<desc|<animate|onClick/);
  assert.ok(svg.includes('#ff891c'));
});
