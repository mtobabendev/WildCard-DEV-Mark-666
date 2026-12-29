import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('creator-only code is not a static dependency of the homepage entry', () => {
  const entry = read('src/main.jsx');
  for (const name of ['AfterHoursGate', 'AfterHoursPublicProfile']) {
    assert.ok(!entry.includes("import " + name + " from"));
  }
  assert.ok(read('src/components/AfterHoursGate.jsx').includes("import AfterHoursPublicProfile from './AfterHoursPublicProfile.jsx'"));
  assert.ok(entry.includes("Promise.all([import('./PennyAfterHours.jsx'), import('./components/AfterHoursGate.jsx')])"));
  assert.ok(entry.includes("Promise.all([import('./AfterHoursPrivateArea.jsx'), import('./components/AfterHoursGate.jsx')])"));
  assert.ok(entry.includes('<AfterHoursGate area="penny"><PennyAfterHours /></AfterHoursGate>'));
  assert.ok(entry.includes('<AfterHoursGate area={area}><AfterHoursPrivateArea area={area} /></AfterHoursGate>'));
  assert.ok(entry.includes("'/jenn/after-hours'"));
  assert.ok(!entry.includes('<AfterHoursPublicProfile area="jenn"/>'));
});

test('PennyCoin and Veil modules are lazy with local loading states', () => {
  const app = read('src/App.jsx');
  for (const name of ['PennyCoinHub', 'VeilEffectsPlayground']) {
    assert.ok(!app.includes('import ' + name + ' from'));
    assert.ok(app.includes("const " + name + " = lazy(() => import('./components/" + name + ".jsx'));"));
  }
  assert.ok(app.includes('<Suspense fallback={<p role="status">Opening the Bank of Penny...</p>}>'));
  assert.ok(app.includes('<Suspense fallback={<p role="status">Opening the Veil...</p>}>'));
  assert.ok(app.includes('<PennyCoinHub active={open && pageVisible && !isWatch} captionActive={hubCaptionActive} />'));
  assert.ok(app.includes('<VeilEffectsPlayground />'));
});
