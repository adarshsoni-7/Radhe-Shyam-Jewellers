export const SMOOTH_SCROLL_CONFIG = {
  lerp: 0.1,
  wheelMultiplier: 0.95,
  anchorDurationSec: 0.85,
  headerExtraOffsetPx: 14,
} as const;

export function getStickyNavbarOffset(
  measuredHeaderHeight?: number,
  extraOffsetPx: number = SMOOTH_SCROLL_CONFIG.headerExtraOffsetPx,
): number {
  let height = measuredHeaderHeight;
  if (height === undefined && typeof document !== 'undefined') {
    const headerEl = document.querySelector('header');
    height = headerEl ? headerEl.getBoundingClientRect().height : 0;
  }
  const safeHeight = typeof height === 'number' && Number.isFinite(height) ? Math.max(0, height) : 0;
  const clampedHeight = Math.min(180, safeHeight);
  return Math.round(clampedHeight + Math.max(0, extraOffsetPx));
}

export function resolveAnchorScrollY(
  targetTopViewport: number,
  currentScrollY: number,
  headerOffsetPx: number,
): number {
  if (!Number.isFinite(targetTopViewport) || !Number.isFinite(currentScrollY)) {
    return 0;
  }
  return Math.max(0, Math.round(currentScrollY + targetTopViewport - Math.max(0, headerOffsetPx)));
}
