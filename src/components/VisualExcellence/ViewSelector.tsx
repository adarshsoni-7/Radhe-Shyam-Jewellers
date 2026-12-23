import { useRef, type KeyboardEvent } from 'react';
import { getAdjacentViewId, type VisualViewId, type VisualViewMode } from './visualData';

interface ViewSelectorProps {
  views: readonly VisualViewMode[];
  activeViewId: VisualViewId;
  onSelectView: (viewId: VisualViewId) => void;
}

export function ViewSelector({
  views,
  activeViewId,
  onSelectView,
}: ViewSelectorProps) {
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentId: VisualViewId) => {
    let targetId: VisualViewId | null = null;

    if (event.key === 'ArrowRight') {
      targetId = getAdjacentViewId(views, currentId, 'next');
    } else if (event.key === 'ArrowLeft') {
      targetId = getAdjacentViewId(views, currentId, 'prev');
    } else if (event.key === 'Home') {
      targetId = views[0].id;
    } else if (event.key === 'End') {
      targetId = views[views.length - 1].id;
    }

    if (targetId) {
      event.preventDefault();
      onSelectView(targetId);
      buttonRefs.current[targetId]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Jewelry perspective views"
      className="grid grid-cols-3 sm:inline-flex items-center gap-1.5 sm:gap-2 p-1 bg-[#F5EEE6] border border-[#E6DCD1] rounded-md w-full sm:w-auto"
    >
      {views.map((view) => {
        const isActive = view.id === activeViewId;

        return (
          <button
            key={view.id}
            ref={(el) => {
              buttonRefs.current[view.id] = el;
            }}
            id={`visual-tab-${view.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`visual-panel-${view.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onSelectView(view.id)}
            onKeyDown={(event) => handleKeyDown(event, view.id)}
            className={[
              'min-h-[42px] px-1.5 sm:px-5 py-2 rounded-[4px] text-[11px] sm:text-sm font-medium',
              'transition-colors duration-200 ease-out whitespace-nowrap shrink-0 cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-1 focus-visible:ring-offset-[#F5EEE6]',
              isActive
                ? 'bg-[#292019] text-[#FBF8F4]'
                : 'bg-transparent text-[#292019]/80 hover:text-[#292019] hover:bg-[#FBF8F4]/70',
            ].join(' ')}
          >
            {view.buttonLabel}
          </button>
        );
      })}
    </div>
  );
}
