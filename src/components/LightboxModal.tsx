import React, { useId } from 'react';
import { CalendarClock, CheckCircle2, Pencil, Trash2, User, X } from 'lucide-react';
import { BingoSquareData } from '../types';
import { NativeDialog } from './NativeDialog';

interface LightboxModalProps {
  square: BingoSquareData | null;
  onClose: () => void;
  onEdit: (square: BingoSquareData) => void;
  onClear: (squareIndex: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  square,
  onClose,
  onEdit,
  onClear,
}) => {
  const titleId = useId();
  const entry = square?.entry;

  return (
    <NativeDialog open={Boolean(square && entry)} onClose={onClose} labelledBy={titleId}>
      {square && entry && (
        <div className="overflow-hidden rounded-2xl border border-[#4C7C2A]/30 bg-white shadow-2xl">
          {/* Media or Festive Card Showcase */}
          <div className="relative bg-slate-950">
            {entry.mediaUrl && entry.mediaType === 'image' && (
              <img
                src={entry.mediaUrl}
                alt={`${entry.personName} — ${square.prompt}`}
                className="max-h-[55dvh] w-full object-contain bg-slate-950"
              />
            )}

            {entry.mediaUrl && entry.mediaType === 'video' && (
              <video
                src={entry.mediaUrl}
                controls
                autoPlay
                loop
                playsInline
                className="max-h-[55dvh] w-full bg-black object-contain"
              />
            )}

            {!entry.mediaUrl && (
              <div className="flex min-h-[180px] flex-col items-center justify-center bg-gradient-to-br from-[#3C6A22] via-[#2B5118] to-[#1A350E] px-6 py-8 text-center text-white">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/15 ring-2 ring-amber-300/60">
                  <User className="h-7 w-7 text-amber-200" />
                </div>
                <p className="text-xl font-extrabold text-amber-200">{entry.personName}</p>
                {entry.mediaExpiredAfterReload && (
                  <p className="mt-2 max-w-xs text-xs text-white/75">
                    Large video file wasn’t cached in browser storage after refresh — tap Edit to attach a new clip.
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              className="absolute top-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition hover:bg-black/80"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-xs font-bold text-white shadow">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completed
            </span>
          </div>

          {/* Details & Actions */}
          <div className="space-y-4 p-5">
            <div>
              <h1 id={titleId} className="text-base font-bold text-slate-900 sm:text-lg">
                {square.prompt}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#385E1E]">
                  <User className="h-4 w-4" />
                  {entry.personName}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5" />
                  {new Date(entry.completedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onClear(square.index)}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-semibold text-[#B91C1C] transition hover:bg-red-100"
              >
                <Trash2 className="h-4 w-4" />
                Clear Square
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(square)}
                  className="inline-flex min-h-[46px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#4C7C2A] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#3B6220]"
                >
                  <Pencil className="h-4 w-4" />
                  Edit Entry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </NativeDialog>
  );
};
