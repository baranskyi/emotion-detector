import { useEffect, useState, useCallback } from 'react';
import { loadModels } from './utils/faceapi-loader';
import { WebcamView } from './components/WebcamView';
import { EmotionDashboard } from './components/EmotionDashboard';
import { EmotionHistory } from './components/EmotionHistory';
import { ModelLog } from './components/ModelLog';
import { StatusIndicator } from './components/StatusIndicator';
import type { DetectionResult } from './types/emotions';

/**
 * App -- root layout for the Emotion Detector.
 *
 * Layout strategy:
 * - Mobile (<1024px): single column, video stacks above dashboard
 * - Desktop (>=1024px): two-column grid -- video on left, dashboard on right
 * - History timeline spans full width beneath both columns
 * - max-w-7xl keeps content comfortable on ultra-wide screens
 * - Header uses a subtle bottom border + backdrop blur for depth
 */
export default function App() {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [fps, setFps] = useState(0);
  const [frameTime, setFrameTime] = useState(0);
  const [history, setHistory] = useState<DetectionResult[]>([]);
  const [cameraActive, setCameraActive] = useState(false);

  useEffect(() => {
    loadModels()
      .then(() => setModelsLoaded(true))
      .catch((err) => setModelsError(err instanceof Error ? err.message : 'Failed to load models'));
  }, []);

  const handleDetection = useCallback(
    (r: DetectionResult | null, f: number, ft: number, h: DetectionResult[]) => {
      setResult(r);
      setFps(f);
      setFrameTime(ft);
      setHistory(h);
      if (!cameraActive && h.length > 0) setCameraActive(true);
    },
    [cameraActive],
  );

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 antialiased">
      {/* ---- Header ---- */}
      <header className="sticky top-0 z-10 border-b border-gray-800/60 bg-gray-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
          <h1 className="flex items-center gap-2.5 text-lg font-bold tracking-tight sm:text-xl">
            {/* App icon */}
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-600/20 text-cyan-400" aria-hidden="true">
              <svg className="h-4.5 w-4.5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 12.5a.75.75 0 01-.75-.75v-1.5a.75.75 0 011.5 0v1.5a.75.75 0 01-.75.75zM15.68 14.74a.75.75 0 01-1.06-.02l-1.13-1.13a.75.75 0 011.06-1.06l1.13 1.13a.75.75 0 01-.02 1.06l.02.02zM4.32 14.74a.75.75 0 010-1.06l1.13-1.13a.75.75 0 011.06 1.06l-1.13 1.13a.75.75 0 01-1.06 0zM10 3.5a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 3.5zM10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 110-12 6 6 0 010 12z" />
              </svg>
            </span>
            Emotion Detector
          </h1>
          <StatusIndicator
            modelsLoaded={modelsLoaded}
            modelsError={modelsError}
            fps={fps}
            cameraActive={cameraActive}
          />
        </div>
      </header>

      {/* ---- Main content ---- */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Two-column layout: video | dashboard */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left column: webcam */}
          <div className="w-full lg:w-[55%] lg:max-w-[640px]">
            <WebcamView modelsLoaded={modelsLoaded} onDetection={handleDetection} />
          </div>

          {/* Right column: emotion dashboard */}
          <div className="flex w-full flex-1 flex-col gap-4 lg:min-w-0">
            <EmotionDashboard result={result} />
          </div>
        </div>

        {/* Full-width history timeline below both columns */}
        <div className="mt-6 flex flex-col gap-6">
          <EmotionHistory history={history} />
          <ModelLog
            history={history}
            modelsLoaded={modelsLoaded}
            modelsError={modelsError}
            fps={fps}
            frameTime={frameTime}
          />
        </div>
      </main>
    </div>
  );
}
