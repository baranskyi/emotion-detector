import type { EmotionLabel } from '../types/emotions';
import { emotionMeta } from '../utils/emotion-colors';

interface Props {
  emotion: EmotionLabel;
  score: number;
  /** 1-based index for stagger animation */
  index?: number;
}

/**
 * EmotionBar -- single emotion score as a labeled progress bar.
 *
 * Design decisions:
 * - Uses role="progressbar" with aria-valuenow for screen readers
 * - Transition on width uses 300ms ease-out for smooth value changes
 * - High-scoring bars (>50%) get a subtle inner glow to draw attention
 * - Emoji + label on the left, percentage on the right for scanability
 * - Bar background uses gray-800/60 so the colored fill has strong contrast
 * - Monospace percentage text prevents layout shift when numbers change
 */
export function EmotionBar({ emotion, score, index = 1 }: Props) {
  const meta = emotionMeta[emotion];
  const pct = Math.round(score * 100);
  const isHighScore = pct > 50;

  return (
    <div
      className={`animate-fade-in-up stagger-${index} flex items-center gap-3`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${emotion}: ${pct} percent`}
    >
      {/* Emotion label */}
      <span className="flex w-28 shrink-0 items-center gap-2 text-sm">
        <span aria-hidden="true" className="text-base leading-none">{meta.emoji}</span>
        <span className="capitalize text-gray-300">{emotion}</span>
      </span>

      {/* Bar track */}
      <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-gray-800/60">
        <div
          className="h-full rounded-full transition-all duration-300 ease-out"
          style={{
            width: `${Math.max(pct, 1)}%`,
            backgroundColor: meta.color,
            boxShadow: isHighScore ? `0 0 12px ${meta.color}40` : 'none',
          }}
        />
      </div>

      {/* Percentage value */}
      <span className="w-10 text-right font-mono text-sm tabular-nums text-gray-400">
        {pct}%
      </span>
    </div>
  );
}
