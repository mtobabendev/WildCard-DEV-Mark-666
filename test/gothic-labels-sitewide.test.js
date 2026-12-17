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
test('caption types only the visible prefix while full text reserves space and remains accessible', () => {
  const source = read('src/components/PanelCaption.jsx'), css = read('src/midnight-royalty.css');
  assert.ok(source.includes('useState(0)'));
  assert.ok(source.includes('letters.slice(0, count).join(\'\')'));
  assert.ok(source.includes('<span className="wildcard-panel-caption__measure">{text}</span>'));
  assert.ok(source.includes('<span className="wildcard-panel-caption__text" aria-hidden="true">'));
  assert.ok(source.includes("profile.name !== 'lightweight'"));
  assert.ok(source.includes('deadline = window.setTimeout(finish, duration + 80)'));
  assert.ok(source.includes('window.clearInterval(timer)'));
  assert.match(css, /\.wildcard-panel-caption__measure \{\s*opacity: 0/);
  assert.ok(css.includes('grid-area: 1 / 1'));
  assert.ok(!source.includes('wildcard-panel-caption__ink'));
  assert.ok(!css.includes('wildcard-caption-ink'));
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
  assert.ok(source.includes('if (active && profile.name'));
  assert.ok(source.includes("active && profile.name !== 'lightweight' && motionAllowed"));
});
