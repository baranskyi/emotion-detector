import * as faceapi from '@vladmandic/face-api';

let loaded = false;

export async function loadModels(): Promise<void> {
  if (loaded) return;
  const modelPath = '/models';
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(modelPath),
    faceapi.nets.faceLandmark68Net.loadFromUri(modelPath),
    faceapi.nets.faceExpressionNet.loadFromUri(modelPath),
  ]);
  loaded = true;
}

export { faceapi };
