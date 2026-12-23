import { ArrowLeft, ChevronRight } from 'lucide-react';
import type {
  BreadcrumbNavTarget,
  InnerPageNavigationInfo,
} from '../utils/navigationHistory';

interface InnerPageNavBarProps {
  navigation: InnerPageNavigationInfo | null;
  onBack: () => void;
  onNavigateTarget: (target: BreadcrumbNavTarget) => void;
}

export function InnerPageNavBar({
  navigation,
  onBack,
  onNavigateTarget,
}: InnerPageNavBarProps) {
  if (!navigation) return null;

  return (
    <div className="w-full bg-[#FBF8F4] border-b border-[#E6DCD1]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
        <button
          type="button"
          onClick={onBack}
          aria-label={navigation.backAriaLabel}
          data-testid="contextual-back-button"
          className="group inline-flex items-center gap-2 min-h-[40px] -ml-1.5 px-1.5 font-[family-name:var(--font-nav)] text-[13px] sm:text-sm font-semibold tracking-[0.02em] text-[#292019] opacity-90 hover:opacity-100 hover:text-[#A96C20] focus-visible:opacity-100 focus-visible:text-[#A96C20] transition-[color,opacity] duration-250 ease-out cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
        >
          <ArrowLeft
            size={15}
            strokeWidth={1.65}
            aria-hidden="true"
            className="transition-transform duration-250 ease-out group-hover:-translate-x-0.5"
          />
          <span>Back</span>
        </button>

        <nav aria-label="Breadcrumb" className="min-w-0 max-w-full">
          <ol className="flex items-center gap-1.5 text-xs text-[#78695D] min-w-0">
            {navigation.breadcrumbs.map((crumb, index) => {
              const isLast = index === navigation.breadcrumbs.length - 1;
              return (
                <li key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5 min-w-0">
                  {index > 0 && (
                    <ChevronRight
                      size={12}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className="text-[#78695D]/70 shrink-0"
                    />
                  )}
                  {crumb.current || isLast || !crumb.target ? (
                    <span
                      aria-current={crumb.current ? 'page' : undefined}
                      className="font-semibold text-[#292019] truncate max-w-[170px] sm:max-w-[260px] md:max-w-none"
                    >
                      {crumb.label}
                    </span>
                  ) : (
                    <a
                      href={crumb.href ?? '/'}
                      onClick={(event) => {
                        if (
                          event.metaKey ||
                          event.ctrlKey ||
                          event.shiftKey ||
                          event.altKey
                        ) {
                          return;
                        }
                        event.preventDefault();
                        if (crumb.target) {
                          onNavigateTarget(crumb.target);
                        }
                      }}
                      className="py-1 text-[#78695D] hover:text-[#402309] focus-visible:text-[#402309] transition-colors duration-250 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                    >
                      {crumb.label}
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </div>
  );
}
