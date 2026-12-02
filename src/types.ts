export type ProofType = 'text' | 'photo' | 'video';

export interface SquareEntry {
  personName: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  completedAt: number;
  isDemo?: boolean;
  /** Note shown when a large video could not be persisted in localStorage across reload */
  mediaExpiredAfterReload?: boolean;
}

export interface BingoSquareData {
  id: string;
  index: number;
  prompt: string;
  proofType: ProofType;
  isFreeSpace?: boolean;
  entry?: SquareEntry;
}

export interface PromptDefinition {
  id: string;
  prompt: string;
  proofType: ProofType;
}

export interface BingoResult {
  winningLines: number[][];
  winningIndices: Set<number>;
  hasBingo: boolean;
  isBlackout: boolean;
  completedCount: number;
}
