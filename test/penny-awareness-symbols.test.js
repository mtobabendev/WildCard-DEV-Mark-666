import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('Penny has three decorative awareness symbols in her upper-right corner', () => {
  const app = read('src/App.jsx');
  const css = read('src/styles.css');
  assert.match(app, /<article className="identity-card identity-card--penny">\s*<div className="penny-awareness-symbols" aria-hidden="true">/);
  const symbols = app.match(/<div className="penny-awareness-symbols"[^>]*>[\s\S]*?<\/div>/)?.[0];
  assert.ok(symbols);
  assert.equal((symbols.match(/<svg /g) || []).length, 3);
  for (const key of ['penny-awareness-ribbon--pink', 'penny-awareness-ribbon--purple', 'penny-awareness-puzzle', '#ff5bd6', '#8d72ff', '#60cfff']) assert.ok(symbols.includes(key));
  assert.doesNotMatch(symbols, /<title|<desc|<animate|onClick/);
  assert.match(css, /\.identity-card--penny > \.penny-awareness-symbols\s*\{[^}]*position: absolute;[^}]*top: \.35rem;[^}]*right: \.35rem;[^}]*opacity: \.72;[^}]*pointer-events: none;/s);
});
