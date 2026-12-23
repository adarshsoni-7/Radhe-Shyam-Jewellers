import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { SITE_CONFIG } from '../data/siteConfig';

test('SITE_CONFIG.brandLogo uses the transparent RS logo PNG asset on disk at balanced luxury sizes', () => {
  const { desktopSrc, tabletSrc, mobileSrc, alt, dimensions } = SITE_CONFIG.brandLogo;

  assert.equal(alt, 'RS Necklace and Jewellery luxury monogram logo');
  assert.deepEqual(dimensions, {
    desktop: 88,
    tablet: 80,
    mobile: 72,
  });

  for (const webPath of [desktopSrc, tabletSrc, mobileSrc]) {
    assert.ok(
      webPath.endsWith('.png') || webPath.endsWith('.jpg') || webPath.endsWith('.webp'),
      `Expected valid raster logo asset: ${webPath}`,
    );
    const relativePath = webPath.replace(/^\/+/, '');
    const diskPath = relativePath.startsWith('src/')
      ? resolve(process.cwd(), relativePath)
      : resolve(process.cwd(), 'public', relativePath);
    assert.equal(existsSync(diskPath), true, `Missing brand logo asset on disk: ${diskPath}`);
  }
});

test('SITE_CONFIG.navigation defines exactly four primary links and updated hero CTAs', () => {
  assert.deepEqual(
    SITE_CONFIG.navigation.map((item) => item.label),
    ['Home', 'Shop', 'Collection', 'About'],
  );
  assert.equal(SITE_CONFIG.hero.primaryCta.label, 'Explore Collection');
  assert.equal(SITE_CONFIG.hero.secondaryCta.label, 'Discover Our Story');
});
