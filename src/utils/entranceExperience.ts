export const ENTRANCE_SESSION_KEY = 'rs_entrance_seen';

export const ENTRANCE_CONFIG = {
  fadeInDurationSec: 0.36,
  lineDurationSec: 0.32,
  holdDelaySec: 0.62,
  fadeOutDurationSec: 0.38,
  heroTriggerDelaySec: 0.54,
  safetyTimeoutMs: 1200,
} as const;

export interface EntranceDecisionInput {
  isHomeRoute: boolean;
  reducedMotion: boolean;
  sessionAlreadyShown: boolean;
  isCrawler?: boolean;
}

/**
 * Pure decision logic determining whether the minimal RS brand entrance should play.
 * Skips immediately for non-home deep links, reduced-motion preferences, crawlers,
 * or subsequent navigations within the same browsing session.
 */
export function shouldRunBrandEntrance(input: EntranceDecisionInput): boolean {
  if (!input.isHomeRoute) return false;
  if (input.reducedMotion) return false;
  if (input.sessionAlreadyShown) return false;
  if (input.isCrawler) return false;
  return true;
}

export function readSessionEntranceShown(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(ENTRANCE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markSessionEntranceShown(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ENTRANCE_SESSION_KEY, '1');
  } catch {
    // Ignore storage failures in restricted browsing contexts
  }
}

export function detectAutomatedCrawler(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|lighthouse/i.test(ua);
}
