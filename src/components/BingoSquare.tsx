import React from 'react';
import { Camera, Check, Sparkles, Type, Video } from 'lucide-react';
import { BingoSquareData, ProofType } from '../types';

interface BingoSquareProps {
  square: BingoSquareData;
  isWinning: boolean;
  onClick: (square: BingoSquareData) => void;
}

const ProofIcon: React.FC<{ type: ProofType }> = ({ type }) => {
  switch (type) {
    case 'photo':
      return <Camera className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.2} />;
    case 'video':
      return <Video className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.2} />;
    case 'text':
    default:
      return <Type className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.2} />;
  }
};

const proofLabelMap: Record<ProofType, string> = {
  text: 'Name',
  photo: 'Selfie',
  video: 'Video',
};

export const BingoSquare: React.FC<BingoSquareProps> = ({
  square,
  isWinning,
  onClick,
}) => {
  if (square.isFreeSpace) {
    return (
      <div
        className={`bingo-cell relative flex aspect-square flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFFDF7] via-[#FFF6DC] to-[#FDEEC4] p-1 text-center select-none ${
          isWinning ? 'ring-2 ring-inset ring-[#D4AF37] winning-square-glow' : ''
        }`}
        aria-label="Free Space — automatically completed"
      >
        <Sparkles className="mb-0.5 h-3.5 w-3.5 text-[#C59B27] sm:h-4 sm:w-4" />
        <span className="bingo-free-title font-extrabold tracking-wide text-slate-800 uppercase">
          FREE
          <br />
          SPACE
        </span>
        <span className="mt-0.5 rounded-full bg-[#4C7C2A]/15 px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-[#385E1E] uppercase sm:text-[9px]">
          CYG ★
        </span>
      </div>
    );
  }

  const entry = square.entry;
  const isCompleted = Boolean(entry);

  return (
    <button
      type="button"
      onClick={() => onClick(square)}
      aria-label={`${square.prompt}. ${
        isCompleted
          ? `Completed with ${entry?.personName}. Tap to view or edit.`
          : `Requires ${proofLabelMap[square.proofType]} proof. Tap to complete.`
      }`}
      className={`bingo-cell group relative flex aspect-square w-full cursor-pointer flex-col items-center justify-center overflow-hidden p-1.5 text-center transition-transform duration-150 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-[#C81D25] active:scale-[0.97] sm:p-2 ${
        isCompleted
          ? 'bg-slate-900 text-white'
          : 'bg-white text-slate-800 hover:bg-[#F5F9F0]'
      } ${isWinning ? 'ring-3 ring-inset ring-[#FBBF24] winning-square-glow' : ''}`}
    >
      {/* Completed Media Thumbnail Background */}
      {isCompleted && entry?.mediaUrl && entry.mediaType === 'image' && (
        <img
          src={entry.mediaUrl}
          alt={`${entry.personName} — ${square.prompt}`}
          className="bingo-media absolute inset-0"
        />
      )}

      {isCompleted && entry?.mediaUrl && entry.mediaType === 'video' && (
        <video
          src={entry.mediaUrl}
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="bingo-media absolute inset-0"
        />
      )}

      {/* Text-only completed festive background (or fallback when media expired) */}
      {isCompleted && !entry?.mediaUrl && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#3C6A22] via-[#2B5118] to-[#1B370E]"
        />
      )}

      {/* Dark gradient overlay on completed squares so name & prompt stay readable */}
      {isCompleted && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/30"
        />
      )}

      {/* Top corner badges */}
      {isCompleted ? (
        <span
          aria-hidden="true"
          className="absolute top-1 right-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm ring-1 ring-white/70 sm:top-1.5 sm:right-1.5 sm:h-5 sm:w-5"
        >
          <Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" strokeWidth={3} />
        </span>
      ) : (
        <span
          title={`Requires ${proofLabelMap[square.proofType]} proof`}
          className={`absolute right-1 bottom-1 z-10 inline-flex items-center gap-0.5 rounded-full px-1 py-0.5 text-[9px] font-semibold sm:right-1.5 sm:bottom-1.5 sm:px-1.5 ${
            square.proofType === 'photo'
              ? 'bg-red-50 text-[#B91C1C]'
              : square.proofType === 'video'
              ? 'bg-amber-50 text-amber-800'
              : 'bg-emerald-50 text-[#385E1E]'
          }`}
        >
          <ProofIcon type={square.proofType} />
          <span className="hidden sm:inline">{proofLabelMap[square.proofType]}</span>
        </span>
      )}

      {/* Video indicator pill on top-left when completed with video */}
      {isCompleted && entry?.mediaType === 'video' && (
        <span
          aria-hidden="true"
          className="absolute top-1 left-1 z-10 inline-flex items-center gap-0.5 rounded bg-black/55 px-1 py-0.5 text-[8px] font-bold tracking-wide text-amber-300 uppercase backdrop-blur-xs sm:top-1.5 sm:left-1.5 sm:text-[9px]"
        >
          <Video className="h-2.5 w-2.5" />
          <span className="hidden sm:inline">VID</span>
        </span>
      )}

      {/* Cell Text Content */}
      {isCompleted ? (
        <div className="relative z-10 mt-auto flex w-full flex-col items-center gap-0.5 pt-3">
          <span className="bingo-person-name line-clamp-1 w-full rounded bg-black/35 px-1 py-0.5 font-extrabold text-amber-200 backdrop-blur-[1px]">
            {entry?.personName}
          </span>
          <span className="bingo-prompt line-clamp-2 w-full font-medium text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
            {square.prompt}
          </span>
        </div>
      ) : (
        <span className="bingo-prompt relative z-10 mb-3 line-clamp-4 font-medium text-slate-800">
          {square.prompt}
        </span>
      )}
    </button>
  );
};
