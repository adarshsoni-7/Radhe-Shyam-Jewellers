import { Suspense, lazy, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Product } from '../../../data/products';
import { useCrystalViewer } from '../../../hooks/useCrystalViewer';
import { useScrollAnimations } from '../../../hooks/useScrollAnimations';
import { ImageSequenceViewer } from './ImageSequenceViewer';
import type { ThreeSceneHandle } from './ThreeScene';
import { ViewerControls } from './ViewerControls';
import { ViewerFallback } from './ViewerFallback';
import { CRYSTAL_VIEWER_COPY, STUDIO_LIGHTING_PRESETS } from './viewerConfig';

const ThreeScene = lazy(() =>
  import('./ThreeScene').then((m) => ({ default: m.ThreeScene })),
);

interface CrystalViewerProps {
  /** Primary product to display (defaults to flagship Noir Faceted Crystal Pendant) */
  product: Product;
  /** Optional catalog switcher for homepage showcase mode */
  selectableProducts?: readonly Product[];
  /** Compact variant when embedded inside a Product Detail Page */
  variant?: 'section' | 'embedded';
  onViewProduct?: (product: Product) => void;
}

export function CrystalViewer({
  product,
  selectableProducts,
  variant = 'section',
  onViewProduct,
}: CrystalViewerProps) {
  const [activeProductId, setActiveProductId] = useState(product.id);

  // Sync active piece whenever navigating between different Product Detail Pages
  useEffect(() => {
    setActiveProductId(product.id);
  }, [product.id]);

  const currentProduct =
    selectableProducts?.find((item) => item.id === activeProductId) ?? product;

  const headingRevealRef = useRef<HTMLDivElement | null>(null);
  useScrollAnimations(headingRevealRef, { itemSelector: '[data-animate-item]' });

  const sceneRef = useRef<ThreeSceneHandle | null>(null);
  const {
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
  } = useCrystalViewer(currentProduct);

  const canRenderThree =
    webgl.supported &&
    !loadError &&
    (assetConfig.mode === 'glb' || assetConfig.mode === 'procedural-3d');

  const hasSequenceFallback =
    Boolean(assetConfig.sequenceFrames && assetConfig.sequenceFrames.length >= 12);

  const isSection = variant === 'section';

  const handleSelectPiece = (nextId: string) => {
    activateViewer();
    setActiveProductId(nextId);
  };

  const handleStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!canRenderThree || !isReady) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      sceneRef.current?.nudgeRotate(-Math.PI * 0.25);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      sceneRef.current?.nudgeRotate(Math.PI * 0.25);
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      sceneRef.current?.zoomBy(-0.5);
    } else if (event.key === '-') {
      event.preventDefault();
      sceneRef.current?.zoomBy(0.5);
    } else if (event.key.toLowerCase() === 'r') {
      event.preventDefault();
      sceneRef.current?.resetView();
    }
  };

  return (
    <section
      id={isSection ? 'crystal-360-experience' : undefined}
      aria-labelledby={`crystal-viewer-heading-${variant}`}
      data-testid="crystal-360-section"
      className={
        isSection
          ? 'scroll-mt-20 w-full bg-[#FBF8F4] border-t border-[#E6DCD1] py-16 sm:py-20 lg:py-24'
          : 'w-full border-t border-[#E6DCD1] pt-14 sm:pt-16 mt-14 sm:mt-16'
      }
    >
      <div className={isSection ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-10' : ''}>
        {/* Editorial Heading */}
        <div
          ref={headingRevealRef}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div data-animate-item className="max-w-xl space-y-2.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C49A55]">
              {CRYSTAL_VIEWER_COPY.eyebrow}
            </p>
            <h2
              id={`crystal-viewer-heading-${variant}`}
              className="font-serif text-[length:var(--type-section-size)] font-semibold leading-[1.15] tracking-[-0.01em] text-[#292019]"
            >
              {CRYSTAL_VIEWER_COPY.heading}
            </h2>
            <p className="text-[length:var(--type-body-size)] font-normal leading-relaxed text-[#78695D]">
              {CRYSTAL_VIEWER_COPY.description}
            </p>
          </div>

          {/* Optional Black Crystal Collection Switcher on Homepage */}
          {selectableProducts && selectableProducts.length > 1 && (
            <div
              role="tablist"
              aria-label="Select Black Crystal piece to inspect in 360 degrees"
              className="flex flex-wrap lg:flex-nowrap lg:justify-end gap-2 shrink-0"
            >
              {selectableProducts.map((item) => {
                const selected = item.id === currentProduct.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleSelectPiece(item.id)}
                    className={`min-h-[40px] px-3.5 py-1.5 text-xs font-medium tracking-[0.04em] border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
                      selected
                        ? 'bg-[#292019] text-[#FBF8F4] border-[#292019]'
                        : 'bg-[#FBF8F4] text-[#292019] border-[#E6DCD1] hover:border-[#C49A55]'
                    }`}
                  >
                    {item.name.replace(' Crystal', '').replace(' Necklace', '')}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Dedicated 3D Showroom Stage */}
        <div
          ref={containerRef}
          className="mt-8 sm:mt-10 relative border border-[#E6DCD1] bg-[#F6F2EA] overflow-hidden"
        >
          {/* Minimal Top-Left Piece Identification */}
          <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none max-w-[78%]">
            <div className="bg-[#FBF8F4]/95 border border-[#E6DCD1] px-3 py-1.5">
              <p className="font-serif text-sm text-[#292019] truncate">{currentProduct.name}</p>
              <p className="text-[11px] text-[#78695D] truncate">
                {currentProduct.crystalType} · Drag or use arrow keys to rotate · Scroll to zoom
              </p>
            </div>
          </div>

          {/* Canvas / Sequence / Fallback Stage */}
          <div
            tabIndex={canRenderThree ? 0 : -1}
            onKeyDown={handleStageKeyDown}
            aria-label={`360-degree crystal stage for ${currentProduct.name}. Drag or press Left and Right arrow keys to rotate, plus or minus to zoom, R to reset.`}
            className="relative w-full h-[380px] sm:h-[470px] lg:h-[540px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C49A55]"
          >
            {!hasEnteredViewport ? (
              <ViewerFallback
                posterImage={assetConfig.posterImage}
                posterAlt={assetConfig.posterAlt}
                productName={currentProduct.name}
                reason="Tap below to open the interactive 360° crystal presentation."
                canRetry
                onActivate={retryLoad}
              />
            ) : canRenderThree ? (
              <>
                <Suspense
                  fallback={
                    <div
                      role="status"
                      aria-live="polite"
                      className="absolute inset-0 flex flex-col items-center justify-center bg-[#F6F2EA] px-6 text-center"
                    >
                      <p className="font-serif text-lg text-[#292019]">
                        Initializing 360° Studio Engine
                      </p>
                      <div className="mt-3 w-36 h-px bg-[#C49A55]" />
                    </div>
                  }
                >
                  <ThreeScene
                    ref={sceneRef}
                    assetConfig={assetConfig}
                    lightingPreset={lightingPreset}
                    autoRotate={autoRotate}
                    isVisible={isVisible}
                    isSoftwareGl={webgl.isSoftwareGl}
                    reducedMotion={reducedMotion}
                    onProgress={setLoadingProgress}
                    onReady={markReady}
                    onError={(msg) => setLoadError(msg)}
                  />
                </Suspense>

                {/* Restrained Loading Progress Overlay (only while active piece is genuinely loading) */}
                {!isReady && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#F6F2EA]/92 px-6 text-center"
                  >
                    <p className="font-serif text-lg text-[#292019]">
                      Preparing 360° Crystal Presentation
                    </p>
                    <div className="mt-3 w-48 h-[2px] bg-[#E6DCD1] overflow-hidden">
                      <div
                        className="h-full bg-[#C49A55] transition-all duration-200"
                        style={{ width: `${Math.max(12, loadingProgress)}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[11px] tabular-nums tracking-[0.12em] uppercase text-[#78695D]">
                      {Math.max(12, loadingProgress)}%
                    </p>
                  </div>
                )}
              </>
            ) : hasSequenceFallback && assetConfig.sequenceFrames ? (
              <ImageSequenceViewer
                frames={assetConfig.sequenceFrames}
                productName={currentProduct.name}
                autoRotate={autoRotate}
                reducedMotion={reducedMotion}
              />
            ) : (
              <ViewerFallback
                posterImage={assetConfig.posterImage}
                posterAlt={assetConfig.posterAlt}
                productName={currentProduct.name}
                reason={
                  loadError ??
                  'Interactive 3D rendering is unavailable on this device. Displaying studio photography.'
                }
                canRetry={Boolean(loadError && webgl.supported)}
                onActivate={retryLoad}
              />
            )}
          </div>

          {/* Integrated Bottom Studio Control Bar (never overlaps 3D jewelry) */}
          {canRenderThree && (
            <div className="border-t border-[#E6DCD1] bg-[#FBF8F4]">
              <ViewerControls
                autoRotate={autoRotate}
                lightingPreset={lightingPreset}
                disabled={!isReady}
                onRotateNudge={() => sceneRef.current?.nudgeRotate()}
                onToggleAutoRotate={toggleAutoRotate}
                onZoomIn={() => sceneRef.current?.zoomBy(-0.55)}
                onZoomOut={() => sceneRef.current?.zoomBy(0.55)}
                onResetView={() => sceneRef.current?.resetView()}
                onToggleLighting={toggleLightingPreset}
              />
            </div>
          )}
        </div>

        {/* Material Transparency & Direct Product Link Footer */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#78695D]">
          <p className="leading-relaxed">
            <span className="font-medium text-[#292019]">Material &amp; Lighting Note:</span>{' '}
            {assetConfig.materialNote} {STUDIO_LIGHTING_PRESETS[lightingPreset].note}
          </p>
          {isSection && onViewProduct && (
            <button
              type="button"
              onClick={() => onViewProduct(currentProduct)}
              className="self-start sm:self-auto text-xs font-medium tracking-[0.08em] uppercase text-[#292019] hover:text-[#C49A55] underline underline-offset-4 decoration-[#C49A55] cursor-pointer whitespace-nowrap shrink-0"
            >
              Inspect {currentProduct.name}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
