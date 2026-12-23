import { RotateCw } from 'lucide-react';

interface ViewerFallbackProps {
  posterImage: string;
  posterAlt: string;
  productName: string;
  reason?: string;
  canRetry?: boolean;
  onActivate?: () => void;
}

export function ViewerFallback({
  posterImage,
  posterAlt,
  productName,
  reason,
  canRetry = false,
  onActivate,
}: ViewerFallbackProps) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#F6F2EA] p-6">
      <img
        src={posterImage}
        alt={posterAlt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="max-h-[320px] sm:max-h-[380px] w-auto object-contain"
      />
      <div className="mt-4 text-center space-y-2 max-w-md">
        <p className="text-xs text-[#78695D]">
          {reason ?? `Studio photograph preview of ${productName}.`}
        </p>
        {canRetry && onActivate && (
          <button
            type="button"
            onClick={onActivate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium tracking-[0.08em] uppercase bg-[#292019] text-[#FBF8F4] hover:bg-[#3A352F] transition-colors cursor-pointer"
          >
            <RotateCw size={13} strokeWidth={1.6} aria-hidden="true" />
            <span>Load 360° Interactive View</span>
          </button>
        )}
      </div>
    </div>
  );
}
