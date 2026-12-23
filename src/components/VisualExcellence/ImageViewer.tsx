import { useState } from 'react';
import type { VisualViewId, VisualViewMode } from './visualData';

interface ImageViewerProps {
  views: readonly VisualViewMode[];
  activeView: VisualViewMode;
  onSelectView: (viewId: VisualViewId) => void;
}

export function ImageViewer({
  views,
  activeView,
  onSelectView,
}: ImageViewerProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="space-y-4">
      {/* Main 4:3 Editorial Image Stage */}
      <div
        id={`visual-panel-${activeView.id}`}
        role="tabpanel"
        aria-labelledby={`visual-tab-${activeView.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F5EEE6] border border-[#E6DCD1]"
      >
        {views.map((view) => {
          const isActive = view.id === activeView.id;
          const isFailed = Boolean(failedImages[view.id]);

          return (
            <div
              key={view.id}
              aria-hidden={!isActive}
              className={[
                'absolute inset-0 transition-opacity duration-300 ease-out',
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none',
              ].join(' ')}
            >
              {isFailed ? (
                <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center bg-[#F5EEE6]">
                  <span className="font-serif text-lg text-[#292019]">{view.title}</span>
                  <span className="mt-2 text-xs text-[#78695D]">{view.caption}</span>
                </div>
              ) : (
                <img
                  src={view.image}
                  alt={view.imageAlt}
                  width={1200}
                  height={900}
                  loading={view.id === 'macro' ? 'eager' : 'lazy'}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => markFailed(view.id)}
                  className="h-full w-full object-cover object-center"
                />
              )}
            </div>
          );
        })}

        {/* Subtle Active Mode Label Plate */}
        <div className="pointer-events-none absolute bottom-3.5 left-3.5 sm:bottom-4 sm:left-4 z-20 bg-[#FBF8F4]/92 backdrop-blur-[2px] border border-[#E6DCD1]/90 px-3 py-1.5 rounded-[3px]">
          <span
            data-testid="active-view-label"
            className="text-[11px] font-medium tracking-[0.18em] text-[#292019]"
          >
            {activeView.modeLabel}
          </span>
        </div>
      </div>

      {/* Caption & Selectable Preview Thumbnails */}
      <div className="flex flex-col gap-3">
        <p className="text-xs text-[#78695D]">{activeView.caption}</p>

        <div
          aria-label="Perspective preview thumbnails"
          className="hidden sm:grid grid-cols-3 gap-3"
        >
          {views.map((view) => {
            const isActive = view.id === activeView.id;
            const isFailed = Boolean(failedImages[view.id]);

            return (
              <button
                key={view.id}
                type="button"
                onClick={() => onSelectView(view.id)}
                aria-label={`Select ${view.buttonLabel} preview`}
                aria-pressed={isActive}
                className={[
                  'group relative overflow-hidden rounded-md border text-left transition-colors duration-200 cursor-pointer',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]',
                  isActive
                    ? 'border-[#C49A55] ring-1 ring-[#C49A55]/40'
                    : 'border-[#E6DCD1] hover:border-[#C49A55]/60',
                ].join(' ')}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5EEE6]">
                  {isFailed ? (
                    <div className="h-full w-full flex items-center justify-center p-2 text-center text-[11px] text-[#78695D]">
                      {view.buttonLabel}
                    </div>
                  ) : (
                    <img
                      src={view.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={[
                        'h-full w-full object-cover object-center transition-opacity duration-200',
                        isActive ? 'opacity-100' : 'opacity-75 group-hover:opacity-100',
                      ].join(' ')}
                    />
                  )}
                </div>
                <div className="bg-[#FBF8F4] px-2.5 py-2 border-t border-[#E6DCD1]/80 flex items-center justify-between gap-2">
                  <span
                    className={[
                      'text-[11px] font-medium tracking-[0.06em] truncate',
                      isActive ? 'text-[#292019]' : 'text-[#78695D] group-hover:text-[#292019]',
                    ].join(' ')}
                  >
                    {view.buttonLabel}
                  </span>
                  <span
                    aria-hidden="true"
                    className={[
                      'h-px w-4 transition-colors',
                      isActive ? 'bg-[#C49A55]' : 'bg-transparent',
                    ].join(' ')}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
