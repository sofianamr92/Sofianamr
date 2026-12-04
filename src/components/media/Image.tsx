import React from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import {
  buildSrcSet,
  resolveImageLoadingConfig,
  type ImageVariant,
  type ResponsiveImageAsset,
} from '../../utils/responsiveImage';

export type ImageMotionProps = Pick<
  HTMLMotionProps<'img'>,
  'initial' | 'animate' | 'exit' | 'transition' | 'whileInView' | 'viewport' | 'style'
>;

export interface CustomImageProps
  extends Omit<
    React.ImgHTMLAttributes<HTMLImageElement>,
    'src' | 'srcSet' | 'sizes' | 'loading' | 'decoding' | 'fetchPriority'
  > {
  /** Pre-configured multi-resolution responsive asset descriptor */
  asset?: ResponsiveImageAsset;
  /** Direct fallback URL when not passing an `asset` object */
  src?: string;
  /** Optional responsive fallback variants (JPEG/PNG) */
  fallbackSrcSet?: readonly ImageVariant[];
  /** Optional responsive WebP variants for <source type="image/webp"> */
  webpSrcSet?: readonly ImageVariant[];
  /** Responsive `sizes` attribute describing rendered slot width */
  sizes?: string;
  /** Mark true for above-the-fold LCP images (eager + high fetchPriority) */
  priority?: boolean;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  /** Class applied to wrapping <picture>; defaults to 'contents' to preserve parent layout & blend modes */
  pictureClassName?: string;
  /** Optional Motion animation props applied directly to the rendered <img> */
  motionProps?: ImageMotionProps;
  'data-testid'?: string;
}

export const Image = React.forwardRef<HTMLImageElement, CustomImageProps>(
  (
    {
      asset,
      src,
      fallbackSrcSet,
      webpSrcSet,
      sizes,
      priority = false,
      loading,
      decoding,
      fetchPriority,
      width,
      height,
      alt = '',
      referrerPolicy = 'no-referrer',
      pictureClassName = 'contents',
      motionProps,
      className,
      ...rest
    },
    ref
  ) => {
    const resolvedSrc = src ?? asset?.src ?? '';
    const resolvedWidth = width ?? asset?.width;
    const resolvedHeight = height ?? asset?.height;
    const resolvedFallbackVariants = fallbackSrcSet ?? asset?.fallbackSrcSet;
    const resolvedWebpVariants = webpSrcSet ?? asset?.webpSrcSet;

    const fallbackSet = buildSrcSet(resolvedFallbackVariants);
    const webpSet = buildSrcSet(resolvedWebpVariants);

    const loadingConfig = resolveImageLoadingConfig({
      priority,
      loading,
      decoding,
      fetchPriority,
      sizes,
      defaultSizes: asset?.defaultSizes,
    });

    const imgElement = motionProps ? (
      <motion.img
        ref={ref}
        src={resolvedSrc}
        srcSet={fallbackSet}
        sizes={fallbackSet ? loadingConfig.sizes : undefined}
        width={resolvedWidth}
        height={resolvedHeight}
        loading={loadingConfig.loading}
        decoding={loadingConfig.decoding}
        fetchPriority={loadingConfig.fetchPriority}
        referrerPolicy={referrerPolicy}
        alt={alt}
        className={className}
        {...motionProps}
        {...(rest as Omit<HTMLMotionProps<'img'>, 'ref'>)}
      />
    ) : (
      <img
        ref={ref}
        src={resolvedSrc}
        srcSet={fallbackSet}
        sizes={fallbackSet ? loadingConfig.sizes : undefined}
        width={resolvedWidth}
        height={resolvedHeight}
        loading={loadingConfig.loading}
        decoding={loadingConfig.decoding}
        fetchPriority={loadingConfig.fetchPriority}
        referrerPolicy={referrerPolicy}
        alt={alt}
        className={className}
        {...rest}
      />
    );

    if (!webpSet) {
      return imgElement;
    }

    return (
      <picture className={pictureClassName}>
        <source type="image/webp" srcSet={webpSet} sizes={loadingConfig.sizes} />
        {imgElement}
      </picture>
    );
  }
);

Image.displayName = 'Image';
