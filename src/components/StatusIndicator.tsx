interface Props {
  modelsLoaded: boolean;
  modelsError: string | null;
  fps: number;
  cameraActive: boolean;
}

/**
 * StatusIndicator -- header status bar showing model/camera/FPS state.
 *
 * Design decisions:
 * - Pill-shaped badges give clear visual grouping of each status
 * - Semantic color coding: green = OK, yellow = loading, red = error, gray = off
 * - ARIA live region so screen readers announce status changes
 * - FPS shown in a monospace font for stable number width (no layout jitter)
 */
export function StatusIndicator({ modelsLoaded, modelsError, fps, cameraActive }: Props) {
  /* Determine model status label + color */
  const modelStatus = modelsError
    ? { label: 'Error', dotClass: 'bg-red-500', textClass: 'text-red-400' }
    : modelsLoaded
      ? { label: 'OK', dotClass: 'bg-emerald-500', textClass: 'text-emerald-400' }
      : { label: 'Loading', dotClass: 'bg-amber-400 animate-status-pulse', textClass: 'text-amber-300' };

  const cameraStatus = cameraActive
    ? { label: 'On', dotClass: 'bg-emerald-500', textClass: 'text-emerald-400' }
    : { label: 'Off', dotClass: 'bg-gray-600', textClass: 'text-gray-500' };

  return (
    <div
      className="flex flex-wrap items-center gap-2 text-xs sm:gap-3 sm:text-sm"
      role="status"
      aria-live="polite"
      aria-label={`Models: ${modelStatus.label}. Camera: ${cameraStatus.label}.${cameraActive ? ` FPS: ${fps}` : ''}`}
    >
      {/* FPS badge -- only when camera is active */}
      {cameraActive && (
        <span className="flex items-center gap-1.5 rounded-full bg-gray-800/80 px-2.5 py-1 font-mono tabular-nums text-gray-300">
          <svg className="h-3.5 w-3.5 text-cyan-400" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 5v3l2 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          {fps} <span className="text-gray-500">fps</span>
        </span>
      )}

      {/* Models badge */}
      <span className="flex items-center gap-1.5 rounded-full bg-gray-800/80 px-2.5 py-1">
        <span className={`inline-block h-2 w-2 rounded-full ${modelStatus.dotClass}`} aria-hidden="true" />
        <span className="text-gray-400">Models:</span>
        <span className={modelStatus.textClass}>{modelStatus.label}</span>
      </span>

      {/* Camera badge */}
      <span className="flex items-center gap-1.5 rounded-full bg-gray-800/80 px-2.5 py-1">
        <span className={`inline-block h-2 w-2 rounded-full ${cameraStatus.dotClass}`} aria-hidden="true" />
        <span className="text-gray-400">Camera:</span>
        <span className={cameraStatus.textClass}>{cameraStatus.label}</span>
      </span>
    </div>
  );
}
