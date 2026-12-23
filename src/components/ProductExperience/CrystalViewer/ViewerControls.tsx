import { Pause, Play, RotateCcw, RotateCw, Sun, ZoomIn, ZoomOut } from 'lucide-react';
import { STUDIO_LIGHTING_PRESETS, type StudioLightingPreset } from './viewerConfig';

interface ViewerControlsProps {
  autoRotate: boolean;
  lightingPreset: StudioLightingPreset;
  disabled?: boolean;
  onRotateNudge: () => void;
  onToggleAutoRotate: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onToggleLighting: () => void;
}

export function ViewerControls({
  autoRotate,
  lightingPreset,
  disabled = false,
  onRotateNudge,
  onToggleAutoRotate,
  onZoomIn,
  onZoomOut,
  onResetView,
  onToggleLighting,
}: ViewerControlsProps) {
  const lightLabel = STUDIO_LIGHTING_PRESETS[lightingPreset].label;

  return (
    <div
      role="toolbar"
      aria-label="360-degree crystal viewer controls"
      className="flex flex-wrap lg:flex-nowrap items-center justify-center gap-1.5 sm:gap-2 bg-[#FBF8F4] px-3 py-2.5"
    >
      <button
        type="button"
        disabled={disabled}
        onClick={onRotateNudge}
        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#292019] hover:bg-[#F5EEE6] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
      >
        <RotateCw size={14} strokeWidth={1.6} aria-hidden="true" />
        <span>Rotate Product</span>
      </button>

      <button
        type="button"
        disabled={disabled}
        aria-pressed={autoRotate}
        onClick={onToggleAutoRotate}
        className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
          autoRotate
            ? 'bg-[#292019] text-[#FBF8F4]'
            : 'text-[#292019] hover:bg-[#F5EEE6]'
        }`}
      >
        {autoRotate ? (
          <Pause size={14} strokeWidth={1.6} aria-hidden="true" />
        ) : (
          <Play size={14} strokeWidth={1.6} aria-hidden="true" />
        )}
        <span>{autoRotate ? 'Pause Auto Rotate' : 'Auto Rotate'}</span>
      </button>

      <div className="h-5 w-px bg-[#E6DCD1] hidden sm:block" aria-hidden="true" />

      <button
        type="button"
        disabled={disabled}
        onClick={onZoomIn}
        aria-label="Zoom In"
        className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-[#292019] hover:bg-[#F5EEE6] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
      >
        <ZoomIn size={14} strokeWidth={1.6} aria-hidden="true" />
        <span className="hidden md:inline">Zoom In</span>
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={onZoomOut}
        aria-label="Zoom Out"
        className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-[#292019] hover:bg-[#F5EEE6] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
      >
        <ZoomOut size={14} strokeWidth={1.6} aria-hidden="true" />
        <span className="hidden md:inline">Zoom Out</span>
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={onResetView}
        className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-[#292019] hover:bg-[#F5EEE6] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
      >
        <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />
        <span>Reset View</span>
      </button>

      <div className="h-5 w-px bg-[#E6DCD1] hidden sm:block" aria-hidden="true" />

      <button
        type="button"
        disabled={disabled}
        onClick={onToggleLighting}
        title="Switch subtle studio lighting angle"
        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#292019] hover:bg-[#F5EEE6] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
      >
        <Sun size={14} strokeWidth={1.6} aria-hidden="true" />
        <span>{lightLabel}</span>
      </button>
    </div>
  );
}
