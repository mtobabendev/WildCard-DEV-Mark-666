import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('Owner-only Gothic pilot keeps the caption and all five real destinations', () => {
  const app = read('src/App.jsx');
  const owner = app.slice(app.indexOf('<article className="identity-card identity-card--matt">'), app.indexOf('</article>', app.indexOf('<article className="identity-card identity-card--matt">')));
  assert.ok(app.includes('Meet Penny and Kandy — WildCard DEV’s mystical advisors, creative muses, and mischief makers.'));
  assert.ok(owner.indexOf('<OwnerMusesCaption active={open && pageVisible} />') > owner.indexOf('className="owner-feature-video-shell"'));
  for (const [href, label] of [['/penny/after-hours','Penny’s After Hours'], ['https://party.wildcarddev.com/stripagram/?profile=penny','Penny’s Strip-A-Gram'], ['https://labs.wildcarddev.com/','Penny’s Labs'], ['https://pennysoffice.wildcarddev.com/','Penny’s Garage'], ['https://party.wildcarddev.com/?app=afterhours-admin','Penny’s Owner Gate']]) {
    const link = owner.indexOf('href="' + href + '"');
    assert.ok(link >= 0 && owner.slice(link, owner.indexOf('</a>', link)).includes(label));
  }
  assert.equal((app.match(/<OwnerMusesCaption /g) || []).length, 1);
});
test('caption reveals once, reserves text, respects low motion, and labels are static', () => {
  const app = read('src/App.jsx'), css = read('src/styles.css');
  assert.ok(app.includes('played.current = true'));
  assert.ok(app.includes('setVisibleCount(OWNER_MUSES_CAPTION.length)'));
  assert.ok(app.includes('window.setTimeout(finish, 1600)'));
  assert.ok(app.includes('window.clearInterval(interval)'));
  assert.ok(app.includes('observer.disconnect()'));
  assert.ok(app.includes('profile.name === \'lightweight\''));
  assert.ok(app.includes('className="owner-caption-sr"'));
  assert.ok(css.includes('.owner-feature-caption .owner-caption-letter.is-unrevealed { visibility: hidden; }'));
  assert.ok(css.includes('html[data-performance="lightweight"] .owner-feature-caption .owner-caption-letter.is-unrevealed { visibility: visible; }'));
  assert.ok(css.includes('font-family: var(--font-display, Georgia, serif)'));
  for (const name of ['owner-tile-label','owner-project-label']) {
    const style = css.slice(css.lastIndexOf('.identity-card--matt .' + name + ' {')).split('}')[0];
    assert.ok(!style.includes('animation:'));
  }
});
