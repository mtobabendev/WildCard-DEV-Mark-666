import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('shared Gothic style covers branded destinations without changing functional controls or orbit geometry', () => {
  const css = read('src/midnight-royalty.css');
  const rule = css.slice(css.indexOf('/* WildCard Gothic:'));
  for (const selector of ['.wildcard-gothic-label','.landing .identity-link-card-label','.landing .spinner-card > strong','.penny-fans__friend-name','.penny-after-orbit__tile-label','.wc-tarot__position']) assert.ok(rule.includes(selector));
  assert.ok(rule.includes('font-family: var(--font-display, Georgia, serif)'));
  assert.ok(!rule.includes('transform:'));
  assert.ok(!rule.includes('grid-template'));
  assert.ok(!rule.includes('animation:') || rule.includes('.wildcard-panel-caption__ink > span'));
});
test('caption has permanently visible real text and a separate optional decorative ink layer', () => {
  const source = read('src/components/PanelCaption.jsx'), css = read('src/midnight-royalty.css');
  assert.ok(source.includes('<span className="wildcard-panel-caption__text">{text}</span>'));
  assert.ok(source.includes('inking && <span className="wildcard-panel-caption__ink" aria-hidden="true">'));
  assert.ok(source.includes('played.current = true'));
  assert.ok(source.includes('profile.name === \'lightweight\''));
  assert.ok(source.includes('window.setTimeout(() => setInking(false)'));
  assert.ok(css.includes('html[data-performance="lightweight"] .wildcard-panel-caption__ink { display: none; }'));
  const base = css.slice(css.indexOf('.wildcard-panel-caption__text {')).split('}')[0];
  assert.ok(!/visibility:\s*hidden|opacity:\s*0|display:\s*none|animation:/.test(base));
  const app = read('src/App.jsx');
  assert.ok(app.includes('Original music and cover art by Kopacetic Kandle.'));
  assert.ok(app.includes('<PanelCaption className="arcane-forge-subtitle"'));
});
