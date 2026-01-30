import { useEffect, useRef, useMemo } from 'react';
import type { DetectionResult } from '../types/emotions';
import { emotionMeta } from '../utils/emotion-colors';

interface Props {
  history: DetectionResult[];
  modelsLoaded: boolean;
  modelsError: string | null;
  fps: number;
  frameTime: number;
}

function ts(date: number) {
  return new Date(date).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function getGpuInfo(): { renderer: string; vendor: string } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { renderer: 'N/A', vendor: 'N/A' };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return { renderer: 'WebGL (no debug info)', vendor: 'Unknown' };
    return {
      renderer: gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || 'Unknown',
      vendor: gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) || 'Unknown',
    };
  } catch {
    return { renderer: 'N/A', vendor: 'N/A' };
  }
}

function LoadBar({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = Math.min(Math.round(value), 100);
  const barColor = pct > 80 ? '#f87171' : pct > 50 ? '#fbbf24' : color;
  return (
    <div className="flex items-center gap-2">
      <span className="w-8 text-[10px] text-gray-500">{label}</span>
      <div className="h-2 w-20 overflow-hidden rounded-full bg-gray-800">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>
      <span className="font-mono text-[10px] tabular-nums text-gray-400">{pct}%</span>
    </div>
  );
}

export function ModelLog({ history, modelsLoaded, modelsError, fps, frameTime }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const gpuInfo = useMemo(() => getGpuInfo(), []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history.length]);

  // CPU estimate: frameTime ms out of available budget (1000/fps ms per frame)
  // If fps=0 no detection is running
  const cpuLoad = fps > 0 ? Math.min((frameTime / (1000 / fps)) * 100, 100) : 0;
  // GPU estimate: TF.js offloads to WebGL, frame time is a proxy for GPU work too
  // Use a similar heuristic — higher frame time = higher GPU utilization
  // At 33ms+ per frame the GPU is heavily loaded for this workload
  const gpuLoad = fps > 0 ? Math.min((frameTime / 40) * 100, 100) : 0;

  return (
    <section className="animate-fade-in-up rounded-2xl border border-gray-800/50 bg-gray-900/70 p-5">
      {/* Header row: title + model badge + hardware stats */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xs font-medium uppercase tracking-wider text-gray-500">
          Inference Log
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          {/* Hardware stats */}
          {fps > 0 && (
            <div className="flex items-center gap-4 rounded-full bg-gray-800/80 px-3 py-1.5">
              <LoadBar label="CPU" value={cpuLoad} color="#22d3ee" />
              <LoadBar label="GPU" value={gpuLoad} color="#a78bfa" />
              <span className="font-mono text-[10px] tabular-nums text-gray-500">
                {frameTime.toFixed(1)}ms/frame
              </span>
            </div>
          )}

          {/* Model badge */}
          <span className="flex items-center gap-2 rounded-full bg-gray-800/80 px-3 py-1.5 text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
            <span className="font-mono text-cyan-300">face-api.js</span>
            <span className="hidden text-gray-500 sm:inline">TinyFaceDetector + Landmark68 + Expression</span>
          </span>
        </div>
      </div>

      {/* Log output */}
      <div className="h-48 overflow-y-auto rounded-lg bg-gray-950/80 p-3 font-mono text-xs leading-relaxed">
        {/* GPU info */}
        <p className="text-gray-600">[gpu] {gpuInfo.renderer}</p>
        <p className="text-gray-600">[gpu] vendor: {gpuInfo.vendor}</p>
        <p className="text-gray-600">[sys] cores: {navigator.hardwareConcurrency ?? 'N/A'} | backend: WebGL</p>

        {/* Model loading events */}
        <p className="text-gray-600">[init] Loading TinyFaceDetector model...</p>
        <p className="text-gray-600">[init] Loading FaceLandmark68 model...</p>
        <p className="text-gray-600">[init] Loading FaceExpression model...</p>
        {modelsLoaded && (
          <p className="text-emerald-400">[init] All 3 models loaded (~850KB) — ready</p>
        )}
        {modelsError && (
          <p className="text-red-400">[error] {modelsError}</p>
        )}

        {/* Detection events */}
        {history.map((item, i) => {
          const meta = emotionMeta[item.dominant];
          const pct = Math.round(item.dominantScore * 100);
          const topTwo = (Object.entries(item.scores) as [string, number][])
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map(([k, v]) => `${k}:${Math.round(v * 100)}%`)
            .join(' ');
          return (
            <p key={i}>
              <span className="text-gray-600">[{ts(item.timestamp)}]</span>{' '}
              <span className="text-gray-500">detect</span>{' '}
              <span style={{ color: meta.color }}>
                {meta.emoji} {item.dominant} {pct}%
              </span>{' '}
              <span className="text-gray-600">({topTwo})</span>
              {i === history.length - 1 && fps > 0 && (
                <span className="text-gray-600"> @ {fps}fps {frameTime.toFixed(1)}ms</span>
              )}
            </p>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </section>
  );
}
