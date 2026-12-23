import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VISUAL_VIEWS,
  getAdjacentViewId,
  getVisualViewById,
} from './visualData';

test('VISUAL_VIEWS defines exactly three perspectives with distinct images and copy', () => {
  assert.equal(VISUAL_VIEWS.length, 3);
  const ids = VISUAL_VIEWS.map((view) => view.id);
  assert.deepEqual(ids, ['macro', 'profile', 'lifestyle']);

  const images = new Set(VISUAL_VIEWS.map((view) => view.image));
  assert.equal(images.size, 3);
});

test('getVisualViewById resolves matching perspective cleanly', () => {
  const profile = getVisualViewById(VISUAL_VIEWS, 'profile');
  assert.equal(profile.modeLabel, 'SIDE PROFILE');

  const lifestyle = getVisualViewById(VISUAL_VIEWS, 'lifestyle');
  assert.equal(lifestyle.modeLabel, 'WORN WITH ELEGANCE');
});

test('getAdjacentViewId cycles forward and backward across viewing modes', () => {
  assert.equal(getAdjacentViewId(VISUAL_VIEWS, 'macro', 'next'), 'profile');
  assert.equal(getAdjacentViewId(VISUAL_VIEWS, 'lifestyle', 'next'), 'macro');
  assert.equal(getAdjacentViewId(VISUAL_VIEWS, 'macro', 'prev'), 'lifestyle');
  assert.equal(getAdjacentViewId(VISUAL_VIEWS, 'profile', 'prev'), 'macro');
});
