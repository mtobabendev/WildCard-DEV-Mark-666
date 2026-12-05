import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../src/' + p, import.meta.url), 'utf8');

test('gallery viewers reuse viewport autoplay and preserve an accessible pause gesture', () => {
  const loop = read('components/GalleryLoopVideo.jsx');
  assert.match(loop, /<ViewportVideo/);
  assert.match(loop, /active=\{active && !paused\}/);
  assert.match(loop, /role="button" tabIndex=\{0\}/);
  assert.match(loop, /prefers-reduced-motion/);
  for (const p of ['components/PennyMediaViewer.jsx', 'components/AfterHoursDesktop.jsx', 'components/CreatorDisplayOrbit.jsx']) {
    const source = read(p);
    assert.match(source, /<GalleryLoopVideo/);
    assert.doesNotMatch(source, /<UserLoopVideo|<video\b/);
  }
});

test('Bunker, avatar and video previews defer loading to the shared viewport controller', () => {
  assert.match(read('Bunker.jsx'), /<ViewportVideo className="bunker-wallpaper"/);
  assert.doesNotMatch(read('Bunker.jsx'), /<video\b/);
  assert.match(read('PennyAfterHours.jsx'), /active=\{!profilePaused && !activeMedia && !bottomPage\}/);
  assert.match(read('PennyAfterHours.jsx'), /src=\{video.src\} poster=\{video.poster\} active=\{!activeMedia\}/);
  assert.doesNotMatch(read('PennyAfterHours.jsx'), /<video\b/);
  assert.match(read('App.jsx'), /<ViewportVideo className="grimoire-accordion-video" src=\{experiment.video\}/);
});
