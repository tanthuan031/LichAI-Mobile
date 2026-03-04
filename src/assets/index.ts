/**
 * Assets Barrel Export
 * Export all assets (images, icons, etc.) from here
 *
 * Usage:
 * import { defaultImage } from '@assets';
 * <Image source={defaultImage} />
 */

// Images
export const defaultImage = require('./images/default.png');
export const logoImage = require('./images/logo.png');

export const imageHCM = require('./images/HCM.png');
export const imageHN = require('./images/HN.png');
export const imageDN = require('./images/DN.png');
export const imageHP = require('./images/HP.png');
export const imageBG1 = require('./images/BG_1.png');
export const imageBG2 = require('./images/BG_2.png');

/** Keys for background presets (stored in app store; resolved to require() in AppLayout) */
export const BACKGROUND_PRESET_KEYS = [
  'HCM',
  'HN',
  'DN',
  'HP',
  'BG_1',
  'BG_2',
] as const;

export type BackgroundPresetKey = (typeof BACKGROUND_PRESET_KEYS)[number];

export const BACKGROUND_PRESET_SOURCES: Record<
  BackgroundPresetKey,
  number
> = {
  HCM: imageHCM,
  HN: imageHN,
  DN: imageDN,
  HP: imageHP,
  BG_1: imageBG1,
  BG_2: imageBG2,
};
