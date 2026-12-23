import test from 'node:test';
import assert from 'node:assert/strict';
import { FOUNDER_STORY_DATA, hasFounderPortrait } from './founderData';

test('FOUNDER_STORY_DATA defaults to an explicit founder portrait placeholder with no fabricated image', () => {
  assert.equal(FOUNDER_STORY_DATA.founder.photoSrc, null);
  assert.equal(hasFounderPortrait(FOUNDER_STORY_DATA.founder), false);
  assert.equal(FOUNDER_STORY_DATA.founder.founderName.trim().length > 0, true);
});

test('hasFounderPortrait detects valid non-empty founder photography paths', () => {
  assert.equal(hasFounderPortrait({ photoSrc: '   ' }), false);
  assert.equal(hasFounderPortrait({ photoSrc: '/assets/founder.jpg' }), true);
});

test('FOUNDER_STORY_DATA includes exactly three brand principles with unique images', () => {
  const { principles } = FOUNDER_STORY_DATA.philosophy;
  assert.equal(principles.length, 3);
  assert.deepEqual(
    principles.map((p) => p.title),
    ['Natural Beauty', 'Thoughtful Design', 'Individual Expression'],
  );
  assert.equal(new Set(principles.map((p) => p.image)).size, 3);
});
