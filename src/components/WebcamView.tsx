import { useRef, useEffect } from 'react';
import { useWebcam } from '../hooks/useWebcam';
import { useFaceDetection } from '../hooks/useFaceDetection';
import type { DetectionResult } from '../types/emotions';

interface Props {
  modelsLoaded: boolean;
  onDetection: (result: DetectionResult | null, fps: number, frameTime: number, history: DetectionResult[]) => void;
}

/**
 * WebcamView -- camera feed with face detection overlay.
 *
 * Design decisions:
 * - Video is fully responsive via `w-full aspect-[4/3]` instead of hardcoded px
 * - Empty state shows a camera placeholder illustration when inactive
 * - Button has distinct hover/focus/active/disabled states with smooth transitions
 * - Stop button uses a softer destructive color (rose) to avoid alarm fatigue
 * - Error messages are announced to screen readers via role="alert"
 * - Touch target is comfortably above the 44px minimum
 */
export function WebcamView({ modelsLoaded, onDetection }: Props) {
  const { videoRef, isReady, error, start, stop } = useWebcam();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { result, fps, frameTime, history } = useFaceDetection(videoRef, canvasRef, isReady && modelsLoaded);

  useEffect(() => {
    onDetection(result, fps, frameTime, history);
  }, [result, fps, frameTime, history, onDetection]);

  useEffect(() => {
    return () => { stop(); };
  }, [stop]);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {/* ---- Control button ---- */}
      <div className="flex items-center gap-3">
        {!isReady ? (
          <button
            onClick={start}
            disabled={!modelsLoaded}
            aria-label={modelsLoaded ? 'Start camera' : 'Models are still loading'}
            className="group relative inline-flex items-center gap-2.5 rounded-xl bg-cyan-600 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-cyan-600/20 transition-all duration-200 hover:bg-cyan-500 hover:shadow-cyan-500/30 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:active:scale-100"
          >
            {/* Camera icon */}
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M3.25 4A2.25 2.25 0 001 6.25v7.5A2.25 2.25 0 003.25 16h7.5A2.25 2.25 0 0013 13.75v-7.5A2.25 2.25 0 0010.75 4h-7.5zM19 4.75a.75.75 0 00-1.14-.64l-3.11 1.87a.75.75 0 00-.35.64v6.76c0 .26.13.5.35.64l3.11 1.87A.75.75 0 0019 14.75v-10z" />
            </svg>
            {modelsLoaded ? 'Start Camera' : 'Loading Models...'}
            {/* Loading spinner overlay when models are loading */}
            {!modelsLoaded && (
              <svg className="h-4 w-4 animate-spin text-white/70" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
          </button>
        ) : (
          <button
            onClick={stop}
            aria-label="Stop camera"
            className="group inline-flex items-center gap-2.5 rounded-xl bg-rose-600/90 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-rose-600/20 transition-all duration-200 hover:bg-rose-500 hover:shadow-rose-500/30 focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 active:scale-[0.97]"
          >
            {/* Stop icon */}
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M2 10a8 8 0 1116 0 8 8 0 01-16 0zm5-2.25A.75.75 0 017.75 7h4.5a.75.75 0 01.75.75v4.5a.75.75 0 01-.75.75h-4.5a.75.75 0 01-.75-.75v-4.5z" clipRule="evenodd" />
            </svg>
            Stop Camera
          </button>
        )}
      </div>

      {/* ---- Error message ---- */}
      {error && (
        <p role="alert" className="flex items-center gap-2 rounded-lg bg-red-950/50 px-4 py-2 text-sm text-red-300">
          <svg className="h-4 w-4 shrink-0 text-red-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}

      {/* ---- Video container ---- */}
      <div className="relative w-full max-w-[640px] overflow-hidden rounded-2xl border border-gray-800 bg-gray-900/50 shadow-xl shadow-black/30">
        {/* Empty state placeholder when camera is off */}
        {!isReady && (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 text-gray-600" aria-hidden="true">
            <svg className="h-16 w-16 text-gray-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
            </svg>
            <span className="text-sm">Camera preview will appear here</span>
          </div>
        )}

        {/* Video element -- always rendered so ref persists */}
        <video
          ref={videoRef}
          className={`w-full aspect-[4/3] rounded-2xl object-cover ${isReady ? 'block' : 'hidden'}`}
          style={{ transform: 'scaleX(-1)' }}
          muted
          playsInline
          aria-label="Webcam video feed"
        />
        {/* Canvas overlay for bounding boxes and labels */}
        <canvas
          ref={canvasRef}
          className={`pointer-events-none absolute inset-0 h-full w-full rounded-2xl ${isReady ? 'block' : 'hidden'}`}
          style={{ transform: 'scaleX(-1)' }}
          aria-hidden="true"
        />

        {/* Subtle inner border glow when active */}
        {isReady && (
          <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/5" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
