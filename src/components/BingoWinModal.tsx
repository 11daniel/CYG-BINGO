import React, { useId } from 'react';
import { Award, RotateCcw, Sparkles, X } from 'lucide-react';
import { NativeDialog } from './NativeDialog';

interface BingoWinModalProps {
  open: boolean;
  isBlackout: boolean;
  winningLinesCount: number;
  completedCount: number;
  onKeepPlaying: () => void;
  onResetBoard: () => void;
}

export const BingoWinModal: React.FC<BingoWinModalProps> = ({
  open,
  isBlackout,
  winningLinesCount,
  completedCount,
  onKeepPlaying,
  onResetBoard,
}) => {
  const titleId = useId();

  return (
    <NativeDialog open={open} onClose={onKeepPlaying} labelledBy={titleId}>
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#D4AF37] bg-white p-6 text-center shadow-2xl">
        <button
          type="button"
          onClick={onKeepPlaying}
          aria-label="Close celebration modal"
          className="absolute top-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#C81D25] to-[#991B1B] text-amber-200 shadow-lg ring-4 ring-amber-100">
          {isBlackout ? <Award className="h-8 w-8" /> : <Sparkles className="h-8 w-8" />}
        </div>

        <p className="text-xs font-extrabold tracking-[0.2em] text-[#4C7C2A] uppercase">
          CYG Fellowship Christmas
        </p>

        <h1
          id={titleId}
          className="font-display mt-1 text-4xl text-[#C81D25] drop-shadow-xs sm:text-5xl"
        >
          {isBlackout ? 'BLACKOUT!' : 'BINGO!'}
        </h1>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          {isBlackout
            ? 'Amazing fellowship! You completed all 25 squares on the entire Human Bingo card!'
            : `You connected ${winningLinesCount === 1 ? '5 in a row' : `${winningLinesCount} winning lines`} (${completedCount}/25 squares)! Ready to go for a full-board Blackout?`}
        </p>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onKeepPlaying}
            autoFocus
            className="min-h-[48px] cursor-pointer rounded-xl bg-[#4C7C2A] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3A6020]"
          >
            {isBlackout ? 'Admire Board' : 'Keep Playing for Blackout'}
          </button>
          <button
            type="button"
            onClick={onResetBoard}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Board
          </button>
        </div>
      </div>
    </NativeDialog>
  );
};
