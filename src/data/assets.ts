import type { ChannelDirection } from '../types/portfolio';
import type { ResponsiveImageAsset } from '../utils/responsiveImage';

const HERO_CUTOUT_ASSET: ResponsiveImageAsset = {
  src: '/assets/aistudio/IMG-20261130-WA0111_8956f3fc.jpg',
  width: 1600,
  height: 900,
  defaultSizes: '(max-width: 639px) 412px, (max-width: 1023px) 455px, 540px',
  fallbackSrcSet: [
    { src: '/assets/portraits/hero-cutout-480w.jpg', width: 480 },
    { src: '/assets/portraits/hero-cutout-800w.jpg', width: 800 },
    { src: '/assets/portraits/hero-cutout-1200w.jpg', width: 1200 },
    { src: '/assets/aistudio/IMG-20261130-WA0111_8956f3fc.jpg', width: 1600 },
  ],
  webpSrcSet: [
    { src: '/assets/portraits/hero-cutout-480w.webp', width: 480 },
    { src: '/assets/portraits/hero-cutout-800w.webp', width: 800 },
    { src: '/assets/portraits/hero-cutout-1200w.webp', width: 1200 },
    { src: '/assets/portraits/hero-cutout-1600w.webp', width: 1600 },
  ],
};

const EDITORIAL_BLAZER_ASSET: ResponsiveImageAsset = {
  src: '/assets/aistudio/IMG-20261130-WA0096_fe44e23e.jpg',
  width: 1206,
  height: 1567,
  defaultSizes: '(max-width: 639px) 92vw, (max-width: 1023px) 420px, 530px',
  fallbackSrcSet: [
    { src: '/assets/portraits/editorial-blazer-400w.jpg', width: 400 },
    { src: '/assets/portraits/editorial-blazer-768w.jpg', width: 768 },
    { src: '/assets/aistudio/IMG-20261130-WA0096_fe44e23e.jpg', width: 1206 },
  ],
  webpSrcSet: [
    { src: '/assets/portraits/editorial-blazer-400w.webp', width: 400 },
    { src: '/assets/portraits/editorial-blazer-768w.webp', width: 768 },
    { src: '/assets/portraits/editorial-blazer-1206w.webp', width: 1206 },
  ],
};

const createAvatarPoseAsset = (pose: 'front' | 'q3-right' | 'right' | 'q3-left' | 'left'): ResponsiveImageAsset => ({
  src: `/assets/avatars/avatar-${pose}.png`,
  width: 512,
  height: 512,
  defaultSizes: '(max-width: 639px) 160px, 224px',
  fallbackSrcSet: [{ src: `/assets/avatars/avatar-${pose}.png`, width: 512 }],
  webpSrcSet: [
    { src: `/assets/avatars/avatar-${pose}-280w.webp`, width: 280 },
    { src: `/assets/avatars/avatar-${pose}-512w.webp`, width: 512 },
  ],
});

const AVATAR_FRONT = createAvatarPoseAsset('front');
const AVATAR_Q3_RIGHT = createAvatarPoseAsset('q3-right');
const AVATAR_RIGHT = createAvatarPoseAsset('right');
const AVATAR_Q3_LEFT = createAvatarPoseAsset('q3-left');
const AVATAR_LEFT = createAvatarPoseAsset('left');

/**
 * Asset Registry & Management Map
 *
 * Replace or extend paths here as final photography, studio reels,
 * brand marks, and 8-direction avatar gaze frames are delivered.
 * Never substitute random stock photos for Sofian Amr's authentic portraits.
 */
export const PORTFOLIO_ASSETS = {
  portraits: {
    // Supplied studio portrait (black t-shirt, arms crossed)
    heroCutout: HERO_CUTOUT_ASSET.src,
    // Supplied formal portrait (navy blazer, warm cream backdrop)
    editorialBlazer: EDITORIAL_BLAZER_ASSET.src,
  },
  avatarPoses: {
    front: AVATAR_FRONT,
    'q3-right': AVATAR_Q3_RIGHT,
    right: AVATAR_RIGHT,
    'q3-left': AVATAR_Q3_LEFT,
    left: AVATAR_LEFT,
  },
  responsive: {
    heroCutout: HERO_CUTOUT_ASSET,
    editorialBlazer: EDITORIAL_BLAZER_ASSET,
    avatarDirections: {
      center: AVATAR_FRONT,
      top: AVATAR_FRONT,
      'top-right': AVATAR_Q3_RIGHT,
      right: AVATAR_RIGHT,
      'bottom-right': AVATAR_Q3_RIGHT,
      bottom: AVATAR_FRONT,
      'bottom-left': AVATAR_Q3_LEFT,
      left: AVATAR_LEFT,
      'top-left': AVATAR_Q3_LEFT,
    } satisfies Record<ChannelDirection, ResponsiveImageAsset>,
  },
  // Directional 3D turnaround poses extracted from Sofian's 5-angle portrait sheet
  avatarDirections: {
    center: AVATAR_FRONT.src,
    top: AVATAR_FRONT.src,
    'top-right': AVATAR_Q3_RIGHT.src,
    right: AVATAR_RIGHT.src,
    'bottom-right': AVATAR_Q3_RIGHT.src,
    bottom: AVATAR_FRONT.src,
    'bottom-left': AVATAR_Q3_LEFT.src,
    left: AVATAR_LEFT.src,
    'top-left': AVATAR_Q3_LEFT.src,
  } satisfies Record<ChannelDirection, string>,
  assetGuide: [
    {
      slot: 'Personal Portrait (Hero & About)',
      recommendedPath: 'public/assets/aistudio/IMG-20261130-WA0111_8956f3fc.jpg',
      status: 'supplied',
    },
    {
      slot: 'Formal Editorial Portrait',
      recommendedPath: 'public/assets/aistudio/IMG-20261130-WA0096_fe44e23e.jpg',
      status: 'supplied',
    },
    {
      slot: 'Project Photography & Studio Reels',
      recommendedPath: 'public/assets/projects/<project-slug>/*.webp',
      status: 'pending_supply',
    },
    {
      slot: '3D Character Turnaround Avatar Set (5-Angle)',
      recommendedPath: 'public/assets/avatars/avatar-<pose>.webp',
      status: 'supplied',
    },
  ],
} as const;
