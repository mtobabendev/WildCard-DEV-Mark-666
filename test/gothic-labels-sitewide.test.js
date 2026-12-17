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

test('hub caption effects require an opened hub and each Grimoire accordion to be expanded', () => {
  const app = read('src/App.jsx'), source = read('src/components/PanelCaption.jsx'), bank = read('src/components/PennyCoinHub.jsx');
  assert.ok(app.includes('const hubCaptionActive = open && !isHome && !contactPanelDismissed && pageVisible && !isWatch;'));
  for (const name of ['contact-reception-subtitle','arcane-forge-subtitle','grimoire-hero-lead','penny-throne-caption','imp-workshop-subtitle','veil-subtitle']) assert.ok(app.includes('<PanelCaption className="' + name + '" active={hubCaptionActive}'));
  for (const value of ['project.description','experiment.description']) assert.ok(app.includes('active={hubCaptionActive && isExpanded} text={' + value + '}'));
  assert.ok(app.includes("active={hubCaptionActive && expandedGrimoireEntry === 'archive:mark3'}"));
  assert.ok(app.includes("active={hubCaptionActive && expandedGrimoireEntry === 'creative:kandy'}"));
  assert.ok(app.includes('captionActive={hubCaptionActive}'));
  assert.ok(bank.includes('active={captionActive} text="Currency without captivity."'));
  assert.ok(source.includes('active = false'));
  assert.ok(source.includes('if (!active || played.current'));
  assert.ok(source.includes("active && profile.name !== 'lightweight' && inking &&"));
});
