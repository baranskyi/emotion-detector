import type { DetectionResult } from '../types/emotions';
import { emotionMeta, emotionOrder } from '../utils/emotion-colors';
import { EmotionBar } from './EmotionBar';

interface Props {
  result: DetectionResult | null;
}

/**
 * EmotionDashboard -- shows dominant emotion + all 7 emotion bars.
 *
 * Design decisions:
 * - Empty state has a muted illustration + helpful text (not just "No face detected")
 * - Dominant emotion card features a colored left border accent for instant recognition
 * - Dominant percentage is large (text-5xl) to establish clear visual hierarchy
 * - Bars are sorted by score descending so the most relevant info is always at the top
 * - Section headers ("Dominant Emotion", "All Emotions") give structure to the panel
 * - Cards use bg-gray-900/70 with subtle border for layered depth in the dark theme
 */
export function EmotionDashboard({ result }: Props) {
  if (!result) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl border border-gray-800/50 bg-gray-900/40 p-8 text-center">
        {/* Empty state illustration */}
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-800/50" aria-hidden="true">
          <svg className="h-8 w-8 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
          </svg>
        </div>
        <div>
          <p className="text-base font-medium text-gray-400">No face detected</p>
          <p className="mt-1 text-sm text-gray-600">
            Start your camera and look into the lens to begin
          </p>
        </div>
      </div>
    );
  }

  const meta = emotionMeta[result.dominant];
  const dominantPct = Math.round(result.dominantScore * 100);

  /* Sort emotion bars by descending score for quick scanning */
  const sortedEmotions = [...emotionOrder].sort(
    (a, b) => result.scores[b] - result.scores[a],
  );

  return (
    <div className="flex flex-1 flex-col gap-4">
      {/* ---- Dominant emotion card ---- */}
      <section
        className="animate-fade-in-up overflow-hidden rounded-2xl border border-gray-800/50 bg-gray-900/70"
        aria-label="Dominant emotion"
      >
        <div className="flex items-center gap-5 p-5" style={{ borderLeft: `4px solid ${meta.color}` }}>
          {/* Large emoji with colored glow */}
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl"
            style={{ backgroundColor: `${meta.color}15` }}
            aria-hidden="true"
          >
            {meta.emoji}
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Dominant Emotion
            </span>
            <span
              className="text-xl font-bold uppercase tracking-wide"
              style={{ color: meta.color }}
            >
              {result.dominant}
            </span>
          </div>

          {/* Large percentage -- visual anchor */}
          <span
            className="ml-auto font-mono text-4xl font-bold tabular-nums sm:text-5xl"
            style={{ color: meta.color }}
            aria-label={`${dominantPct} percent confidence`}
          >
            {dominantPct}
            <span className="text-2xl text-gray-500">%</span>
          </span>
        </div>
      </section>

      {/* ---- All emotion bars ---- */}
      <section
        className="flex flex-col gap-2.5 rounded-2xl border border-gray-800/50 bg-gray-900/70 p-5"
        aria-label="All emotion scores"
      >
        <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
          All Emotions
        </h3>
        {sortedEmotions.map((emotion, i) => (
          <EmotionBar
            key={emotion}
            emotion={emotion}
            score={result.scores[emotion]}
            index={i + 1}
          />
        ))}
      </section>
    </div>
  );
}
