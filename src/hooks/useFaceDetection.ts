import { useState, useRef, useCallback, useEffect } from 'react';
import { faceapi } from '../utils/faceapi-loader';
import type { DetectionResult, EmotionLabel, EmotionScores } from '../types/emotions';

const MAX_HISTORY = 30;

export function useFaceDetection(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  isReady: boolean,
) {
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [fps, setFps] = useState(0);
  const [frameTime, setFrameTime] = useState(0);
  const [history, setHistory] = useState<DetectionResult[]>([]);
  const runningRef = useRef(false);
  const rafRef = useRef(0);
  const frameCountRef = useRef(0);
  const frameTimeSumRef = useRef(0);
  const lastFpsTimeRef = useRef(performance.now());

  const detect = useCallback(async () => {
    if (!runningRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(detect);
      return;
    }

    const t0 = performance.now();
    const detection = await faceapi
      .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
      .withFaceLandmarks()
      .withFaceExpressions();
    frameTimeSumRef.current += performance.now() - t0;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      requestAnimationFrame(detect);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (detection) {
      const { box } = detection.detection;
      const expressions = detection.expressions as unknown as EmotionScores;

      // Draw bounding box
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.strokeRect(box.x, box.y, box.width, box.height);

      // Find dominant emotion
      let dominant: EmotionLabel = 'neutral';
      let maxScore = 0;
      for (const [label, score] of Object.entries(expressions)) {
        if (score > maxScore) {
          maxScore = score;
          dominant = label as EmotionLabel;
        }
      }

      // Draw label (pre-flipped so CSS scaleX(-1) renders it correctly)
      const labelText = `${dominant.toUpperCase()} ${Math.round(maxScore * 100)}%`;
      ctx.font = 'bold 16px sans-serif';
      const textWidth = ctx.measureText(labelText).width;
      const labelX = box.x;
      const labelY = box.y - 24;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(labelX, labelY, textWidth + 12, 24);
      ctx.save();
      ctx.scale(-1, 1);
      ctx.fillStyle = '#22d3ee';
      ctx.fillText(labelText, -(labelX + 6 + textWidth), box.y - 6);
      ctx.restore();

      const newResult: DetectionResult = {
        scores: expressions,
        dominant,
        dominantScore: maxScore,
        timestamp: Date.now(),
      };
      setResult(newResult);
      setHistory((prev) => [...prev.slice(-(MAX_HISTORY - 1)), newResult]);
    }

    // FPS + avg frame time counter
    frameCountRef.current++;
    const now = performance.now();
    if (now - lastFpsTimeRef.current >= 1000) {
      const count = frameCountRef.current;
      setFps(count);
      setFrameTime(count > 0 ? frameTimeSumRef.current / count : 0);
      frameCountRef.current = 0;
      frameTimeSumRef.current = 0;
      lastFpsTimeRef.current = now;
    }

    rafRef.current = requestAnimationFrame(detect);
  }, [videoRef, canvasRef]);

  useEffect(() => {
    if (isReady) {
      runningRef.current = true;
      rafRef.current = requestAnimationFrame(detect);
    } else {
      runningRef.current = false;
    }
    return () => {
      runningRef.current = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [isReady, detect]);

  return { result, fps, frameTime, history };
}
