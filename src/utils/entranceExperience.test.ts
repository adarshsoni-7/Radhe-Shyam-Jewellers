import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ENTRANCE_CONFIG,
  shouldRunBrandEntrance,
} from './entranceExperience.ts';

test('shouldRunBrandEntrance runs only on clean initial home visit with motion enabled', () => {
  assert.equal(
    shouldRunBrandEntrance({
      isHomeRoute: true,
      reducedMotion: false,
      sessionAlreadyShown: false,
      isCrawler: false,
    }),
    true,
  );
});

test('shouldRunBrandEntrance skips on deep routes, reduced motion, repeat session visits, and crawlers', () => {
  assert.equal(
    shouldRunBrandEntrance({
      isHomeRoute: false,
      reducedMotion: false,
      sessionAlreadyShown: false,
    }),
    false,
  );
  assert.equal(
    shouldRunBrandEntrance({
      isHomeRoute: true,
      reducedMotion: true,
      sessionAlreadyShown: false,
    }),
    false,
  );
  assert.equal(
    shouldRunBrandEntrance({
      isHomeRoute: true,
      reducedMotion: false,
      sessionAlreadyShown: true,
    }),
    false,
  );
  assert.equal(
    shouldRunBrandEntrance({
      isHomeRoute: true,
      reducedMotion: false,
      sessionAlreadyShown: false,
      isCrawler: true,
    }),
    false,
  );
});

test('ENTRANCE_CONFIG enforces fast non-blocking safety timeout', () => {
  assert.ok(ENTRANCE_CONFIG.safetyTimeoutMs <= 1500);
  assert.ok(ENTRANCE_CONFIG.heroTriggerDelaySec < ENTRANCE_CONFIG.holdDelaySec);
});
