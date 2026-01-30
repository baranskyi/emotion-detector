export type EmotionLabel =
  | 'happy'
  | 'sad'
  | 'angry'
  | 'surprised'
  | 'disgusted'
  | 'fearful'
  | 'neutral';

export interface EmotionScores {
  happy: number;
  sad: number;
  angry: number;
  surprised: number;
  disgusted: number;
  fearful: number;
  neutral: number;
}

export interface DetectionResult {
  scores: EmotionScores;
  dominant: EmotionLabel;
  dominantScore: number;
  timestamp: number;
}
