import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PORTFOLIO_ASSETS } from '../data/assets';
import { buildSrcSet, resolveImageLoadingConfig } from './responsiveImage';

test('buildSrcSet sorts widths ascending and deduplicates identical widths', () => {
  const result = buildSrcSet([
    { src: '/img-1200.webp', width: 1200 },
    { src: '/img-480.webp', width: 480 },
    { src: '/img-800-old.webp', width: 800 },
    { src: '/img-800.webp', width: 800 },
  ]);

  assert.equal(
    result,
    '/img-480.webp 480w, /img-800.webp 800w, /img-1200.webp 1200w'
  );
});

test('buildSrcSet ignores invalid variants and returns undefined when empty', () => {
  assert.equal(buildSrcSet([]), undefined);
  assert.equal(buildSrcSet([{ src: '', width: 400 }, { src: '/bad.jpg', width: 0 }]), undefined);
});

test('resolveImageLoadingConfig uses native lazy-loading by default and eager high-priority for LCP', () => {
  const lazyDefaults = resolveImageLoadingConfig();
  assert.equal(lazyDefaults.loading, 'lazy');
  assert.equal(lazyDefaults.decoding, 'async');
  assert.equal(lazyDefaults.fetchPriority, undefined);
  assert.equal(lazyDefaults.sizes, '100vw');

  const lcpDefaults = resolveImageLoadingConfig({
    priority: true,
    defaultSizes: '(max-width: 639px) 412px, 540px',
  });
  assert.equal(lcpDefaults.loading, 'eager');
  assert.equal(lcpDefaults.decoding, 'async');
  assert.equal(lcpDefaults.fetchPriority, 'high');
  assert.equal(lcpDefaults.sizes, '(max-width: 639px) 412px, 540px');
});

test('resolveImageLoadingConfig respects explicit overrides', () => {
  const overridden = resolveImageLoadingConfig({
    priority: true,
    loading: 'lazy',
    decoding: 'sync',
    fetchPriority: 'low',
    sizes: '320px',
    defaultSizes: '640px',
  });

  assert.equal(overridden.loading, 'lazy');
  assert.equal(overridden.decoding, 'sync');
  assert.equal(overridden.fetchPriority, 'low');
  assert.equal(overridden.sizes, '320px');
});

test('PORTFOLIO_ASSETS responsive variants exist in public directory', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  const assetsToCheck = [
    PORTFOLIO_ASSETS.responsive.heroCutout,
    PORTFOLIO_ASSETS.responsive.editorialBlazer,
    ...Object.values(PORTFOLIO_ASSETS.avatarPoses),
  ];

  for (const asset of assetsToCheck) {
    assert.ok(asset.width > 0 && asset.height > 0);
    assert.ok(asset.fallbackSrcSet.length >= 1);
    assert.ok((asset.webpSrcSet?.length ?? 0) >= 2);

    const allSrcs = [
      asset.src,
      ...asset.fallbackSrcSet.map((v) => v.src),
      ...(asset.webpSrcSet ?? []).map((v) => v.src),
    ];

    for (const urlPath of allSrcs) {
      const diskPath = path.join(publicDir, urlPath.replace(/^\//, ''));
      assert.equal(
        fs.existsSync(diskPath),
        true,
        `Missing responsive asset file: ${diskPath}`
      );
    }
  }
});
