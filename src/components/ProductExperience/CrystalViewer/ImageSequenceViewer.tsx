import { useEffect, useRef, useState } from 'react';
import { computeNearbyFrameIndices } from '../../../services/viewerAssetService';

interface ImageSequenceViewerProps {
  frames: readonly string[];
  productName: string;
  autoRotate: boolean;
  reducedMotion: boolean;
}

export function ImageSequenceViewer({
  frames,
  productName,
  autoRotate,
  reducedMotion,
}: ImageSequenceViewerProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartXRef = useRef(0);
  const startFrameRef = useRef(0);
  const preloadedRef = useRef<Set<string>>(new Set());

  const total = frames.length;

  // Preload nearby frames around active angle instead of forcing all images upfront
  useEffect(() => {
    if (total === 0) return;
    const nearby = computeNearbyFrameIndices(frameIndex, total, 4);
    for (const idx of nearby) {
      const src = frames[idx];
      if (src && !preloadedRef.current.has(src)) {
        const img = new Image();
        img.src = src;
        preloadedRef.current.add(src);
      }
    }
  }, [frameIndex, frames, total]);

  useEffect(() => {
    if (!autoRotate || reducedMotion || dragging || total <= 1) return;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % total);
    }, 110);
    return () => window.clearInterval(timer);
  }, [autoRotate, reducedMotion, dragging, total]);

  if (total === 0) return null;

  const activeSrc = frames[frameIndex] ?? frames[0];
  const angleDegrees = Math.round((frameIndex / total) * 360);

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={`360-degree photographic rotation for ${productName}`}
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={angleDegrees}
      aria-valuetext={`${angleDegrees} degrees`}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setFrameIndex((prev) => (prev + 1) % total);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setFrameIndex((prev) => (prev - 1 + total) % total);
        }
      }}
      onPointerDown={(e) => {
        setDragging(true);
        dragStartXRef.current = e.clientX;
        startFrameRef.current = frameIndex;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!dragging) return;
        const deltaX = e.clientX - dragStartXRef.current;
        const stepDelta = Math.round(deltaX / 10);
        const next = (((startFrameRef.current + stepDelta) % total) + total) % total;
        setFrameIndex(next);
      }}
      onPointerUp={(e) => {
        setDragging(false);
        e.currentTarget.releasePointerCapture(e.pointerId);
      }}
      onPointerCancel={() => setDragging(false)}
      className="relative w-full h-full flex items-center justify-center bg-[#F6F2EA] cursor-grab active:cursor-grabbing select-none touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
    >
      <img
        src={activeSrc}
        alt={`${productName} — ${angleDegrees}° studio view`}
        draggable={false}
        referrerPolicy="no-referrer"
        className="max-h-full max-w-full object-contain transition-opacity duration-150"
      />
      <div className="absolute top-3 left-3 text-[11px] uppercase tracking-[0.14em] text-[#78695D] bg-[#FBF8F4]/90 border border-[#E6DCD1] px-2.5 py-1">
        360° Photo Sequence · {angleDegrees}°
      </div>
    </div>
  );
}
