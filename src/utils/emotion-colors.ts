import type { EmotionLabel } from '../types/emotions';

interface EmotionMeta {
  emoji: string;
  color: string;
  bgClass: string;
}

export const emotionMeta: Record<EmotionLabel, EmotionMeta> = {
  happy:     { emoji: '😊', color: '#facc15', bgClass: 'bg-yellow-400' },
  sad:       { emoji: '😢', color: '#60a5fa', bgClass: 'bg-blue-400' },
  angry:     { emoji: '😠', color: '#f87171', bgClass: 'bg-red-400' },
  surprised: { emoji: '😲', color: '#c084fc', bgClass: 'bg-purple-400' },
  disgusted: { emoji: '🤢', color: '#4ade80', bgClass: 'bg-green-400' },
  fearful:   { emoji: '😨', color: '#fb923c', bgClass: 'bg-orange-400' },
  neutral:   { emoji: '😐', color: '#94a3b8', bgClass: 'bg-slate-400' },
};

export const emotionOrder: EmotionLabel[] = [
  'happy', 'neutral', 'surprised', 'sad', 'angry', 'fearful', 'disgusted',
];
