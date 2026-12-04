export interface ImageVariant {
  src: string;
  width: number;
}

export interface ResponsiveImageAsset {
  src: string;
  width: number;
  height: number;
  fallbackSrcSet: readonly ImageVariant[];
  webpSrcSet?: readonly ImageVariant[];
  defaultSizes?: string;
}

export interface ImageLoadingOptions {
  priority?: boolean;
  loading?: 'lazy' | 'eager';
  decoding?: 'sync' | 'async' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes?: string;
  defaultSizes?: string;
}

export interface ResolvedImageLoadingConfig {
  loading: 'lazy' | 'eager';
  decoding: 'sync' | 'async' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes: string;
}

/**
 * Builds a sorted, width-deduplicated HTML `srcset` descriptor string.
 */
export function buildSrcSet(variants?: readonly ImageVariant[]): string | undefined {
  if (!variants || variants.length === 0) {
    return undefined;
  }

  const byWidth = new Map<number, string>();
  for (const variant of variants) {
    if (!variant.src || !Number.isFinite(variant.width) || variant.width <= 0) {
      continue;
    }
    byWidth.set(Math.round(variant.width), variant.src);
  }

  if (byWidth.size === 0) {
    return undefined;
  }

  return Array.from(byWidth.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([width, src]) => `${src} ${width}w`)
    .join(', ');
}

/**
 * Resolves native loading, decoding, fetchPriority, and sizes attributes.
 * Priority (LCP) images default to eager + high fetchPriority;
 * all other images default to native lazy-loading + async decoding.
 */
export function resolveImageLoadingConfig(
  options: ImageLoadingOptions = {}
): ResolvedImageLoadingConfig {
  const isPriority = Boolean(options.priority);

  const loading: 'lazy' | 'eager' =
    options.loading ?? (isPriority ? 'eager' : 'lazy');

  const decoding: 'sync' | 'async' | 'auto' =
    options.decoding ?? 'async';

  const fetchPriority: 'high' | 'low' | 'auto' | undefined =
    options.fetchPriority ?? (isPriority ? 'high' : undefined);

  const sizes = options.sizes ?? options.defaultSizes ?? '100vw';

  return {
    loading,
    decoding,
    fetchPriority,
    sizes,
  };
}
