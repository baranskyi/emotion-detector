import type { DetectionResult } from '../types/emotions';
import { emotionMeta } from '../utils/emotion-colors';

interface Props {
  history: DetectionResult[];
}

/**
 * EmotionHistory -- timeline of recent detections rendered as color bars.
 *
 * Design decisions:
 * - Hidden when empty (no data = no noise)
 * - Each bar's opacity scales with confidence score for richer visual encoding
 * - aria-label on the container and title attribute on each bar for accessibility
 * - Section uses a consistent card style matching the rest of the dashboard
 * - Uses CSS flex gap so bars breathe; height matches a comfortable touch target
 * - Animate-in so it doesn't pop in abruptly when first detections arrive
 */
export function EmotionHistory({ history }: Props) {
  if (history.length === 0) return null;

  return (
    <section
      className="animate-fade-in-up rounded-2xl border border-gray-800/50 bg-gray-900/70 p-5"
      aria-label={`Emotion timeline showing last ${history.length} detections`}
    >
      <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
        Recent Detections
      </h3>

      <div className="flex gap-[3px] overflow-hidden" role="img" aria-label="Color timeline of detected emotions">
        {history.map((item, i) => {
          const meta = emotionMeta[item.dominant];
          /* Opacity ranges from 0.45 to 1.0 based on confidence */
          const opacity = 0.45 + item.dominantScore * 0.55;
          return (
            <div
              key={i}
              className="h-8 min-w-[6px] flex-1 rounded-sm transition-all duration-200"
              style={{
                backgroundColor: meta.color,
                opacity,
              }}
              title={`${meta.emoji} ${item.dominant} ${Math.round(item.dominantScore * 100)}%`}
              aria-hidden="true"
            />
          );
        })}
      </div>

      {/* Legend hint */}
      <p className="mt-2.5 text-[11px] text-gray-600" aria-hidden="true">
        Brighter bars indicate higher confidence
      </p>
    </section>
  );
}
