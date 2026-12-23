import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Product } from '../data/products';
import {
  detectWebGLCapability,
  resolveViewerAssetConfig,
} from '../services/viewerAssetService';
import type { StudioLightingPreset } from '../components/ProductExperience/CrystalViewer/viewerConfig';

export function useCrystalViewer(product: Product) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadedProductId, setLoadedProductId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lightingPreset, setLightingPreset] = useState<StudioLightingPreset>('gallery-daylight');
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const webgl = useMemo(() => detectWebGLCapability(), []);
  const [autoRotate, setAutoRotate] = useState(() => !reducedMotion && !webgl.isSoftwareGl);

  const assetConfig = useMemo(() => resolveViewerAssetConfig(product), [product]);
  const isReady = loadedProductId === product.id && !loadError;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      if (event.matches) setAutoRotate(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Load 3D bundle lazily when viewer approaches viewport and pause rendering when scrolled away
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEnteredViewport(true);
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const intersecting = Boolean(entry?.isIntersecting);
        setIsVisible(intersecting);
        if (intersecting) {
          setHasEnteredViewport(true);
        }
      },
      { rootMargin: '320px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Safety recovery: if a restricted mobile/in-app browser silently stalls WebGL init,
  // automatically reveal high-resolution studio photography instead of an infinite loader.
  useEffect(() => {
    if (!hasEnteredViewport || !webgl.supported || isReady || loadError) {
      return;
    }
    const timer = window.setTimeout(() => {
      setLoadError(
        '3D graphics took too long to respond on this device. Displaying studio photography instead.',
      );
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [hasEnteredViewport, webgl.supported, isReady, loadError, product.id]);

  const markReady = useCallback((readyProductId: string) => {
    setLoadError(null);
    setLoadingProgress(100);
    setLoadedProductId(readyProductId);
  }, []);

  const activateViewer = useCallback(() => {
    setLoadError(null);
    setHasEnteredViewport(true);
    setIsVisible(true);
  }, []);

  const toggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => !prev);
  }, []);

  const toggleLightingPreset = useCallback(() => {
    setLightingPreset((prev) =>
      prev === 'gallery-daylight' ? 'atelier-warm' : 'gallery-daylight',
    );
  }, []);

  const retryLoad = useCallback(() => {
    setLoadError(null);
    setLoadedProductId(null);
    setLoadingProgress(0);
    setHasEnteredViewport(true);
    setIsVisible(true);
  }, []);

  return {
    containerRef,
    assetConfig,
    webgl,
    hasEnteredViewport,
    isVisible,
    loadingProgress,
    setLoadingProgress,
    isReady,
    markReady,
    activateViewer,
    loadError,
    setLoadError,
    autoRotate,
    toggleAutoRotate,
    lightingPreset,
    toggleLightingPreset,
    reducedMotion,
    retryLoad,
  };
}
