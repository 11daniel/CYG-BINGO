import { BingoResult, BingoSquareData } from '../types';

export const BINGO_LINES: number[][] = [
  // Rows
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  // Columns
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  // Diagonals
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

export function isSquareCompleted(square: BingoSquareData): boolean {
  return Boolean(square.isFreeSpace || square.entry);
}

export function evaluateBingo(squares: BingoSquareData[]): BingoResult {
  const winningLines: number[][] = [];
  const winningIndices = new Set<number>();

  for (const line of BINGO_LINES) {
    if (line.every((idx) => squares[idx] && isSquareCompleted(squares[idx]))) {
      winningLines.push(line);
      line.forEach((idx) => winningIndices.add(idx));
    }
  }

  const completedCount = squares.filter(isSquareCompleted).length;
  const isBlackout = completedCount === 25;

  return {
    winningLines,
    winningIndices,
    hasBingo: winningLines.length > 0,
    isBlackout,
    completedCount,
  };
}

/**
 * Compresses an uploaded image file to a lightweight JPEG data URL for durable
 * localStorage persistence across reloads, while the UI immediately uses
 * URL.createObjectURL(file) for instant preview.
 */
export function imageFileToDataUrl(file: File, maxDim = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image'));
    };
    img.src = objectUrl;
  });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
    reader.readAsDataURL(file);
  });
}
