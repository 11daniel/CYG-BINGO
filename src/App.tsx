import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  RotateCcw,
  Shuffle,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { BingoSquare } from './components/BingoSquare';
import { BingoWinModal } from './components/BingoWinModal';
import {
  ConfettiCanvas,
  CygWatermark,
  GoldSnowflake,
  HollyCornerLeft,
  HollyCornerRight,
} from './components/FestiveDecorations';
import { LightboxModal } from './components/LightboxModal';
import { ProofModal } from './components/ProofModal';
import { buildBoard } from './data/prompts';
import { BingoSquareData, SquareEntry } from './types';
import { evaluateBingo } from './utils/bingo';
import {
  createDemoPhotoDataUrl,
  createDemoVideoDataUrl,
  DemoAvatarConfig,
} from './utils/demoAssets';

const STORAGE_KEY = 'cyg-human-bingo-v1';

interface PersistedState {
  squares: BingoSquareData[];
  celebratedBingo: boolean;
  celebratedBlackout: boolean;
}

const DEMO_AVATARS: DemoAvatarConfig[] = [
  {
    name: 'Ate Bea',
    bgStart: '#991B1B',
    bgEnd: '#DC2626',
    skin: '#F3C6A5',
    hair: '#292524',
    shirt: '#166534',
    accent: '#FDE047',
    badge: '🍽️',
    hat: 'santa',
  },
  {
    name: 'Kuya Marco',
    bgStart: '#14532D',
    bgEnd: '#15803D',
    skin: '#E0AC84',
    hair: '#1E293B',
    shirt: '#B91C1C',
    accent: '#FFFFFF',
    badge: '📖',
    hat: 'none',
  },
  {
    name: 'Chloe T.',
    bgStart: '#B45309',
    bgEnd: '#D97706',
    skin: '#F8D5BC',
    hair: '#451A03',
    shirt: '#15803D',
    accent: '#EF4444',
    badge: '🧶',
    hat: 'reindeer',
  },
];

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') {
    return {
      squares: buildBoard(false),
      celebratedBingo: false,
      celebratedBlackout: false,
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        squares: buildBoard(false),
        celebratedBingo: false,
        celebratedBlackout: false,
      };
    }

    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (Array.isArray(parsed.squares) && parsed.squares.length === 25) {
      const sanitized = parsed.squares.map((sq) => {
        // Blob URLs from previous sessions are invalid across page reloads
        if (sq.entry?.mediaUrl?.startsWith('blob:')) {
          return {
            ...sq,
            entry: {
              ...sq.entry,
              mediaUrl: undefined,
              mediaExpiredAfterReload: true,
            },
          };
        }
        return sq;
      });
      return {
        squares: sanitized,
        celebratedBingo: Boolean(parsed.celebratedBingo),
        celebratedBlackout: Boolean(parsed.celebratedBlackout),
      };
    }
  } catch {
    // Ignore corrupt localStorage and start fresh
  }

  return {
    squares: buildBoard(false),
    celebratedBingo: false,
    celebratedBlackout: false,
  };
}

export function App() {
  const initialState = useMemo(() => loadInitialState(), []);
  const [squares, setSquares] = useState<BingoSquareData[]>(initialState.squares);
  const [celebratedBingo, setCelebratedBingo] = useState<boolean>(
    initialState.celebratedBingo
  );
  const [celebratedBlackout, setCelebratedBlackout] = useState<boolean>(
    initialState.celebratedBlackout
  );

  // Persistable media URLs keyed by square index (kept separate from live blob URLs)
  const persistMediaMapRef = useRef<Map<number, string | undefined>>(new Map());
  // Track created blob URLs so we can revoke them on clear/reset
  const activeBlobUrlsRef = useRef<Set<string>>(new Set());

  const [activeProofSquare, setActiveProofSquare] = useState<BingoSquareData | null>(null);
  const [activeLightboxSquare, setActiveLightboxSquare] = useState<BingoSquareData | null>(null);
  const [winModalOpen, setWinModalOpen] = useState<boolean>(false);
  const [confettiActive, setConfettiActive] = useState<boolean>(false);
  const [isDemoLoading, setIsDemoLoading] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string>('');

  const bingoResult = useMemo(() => evaluateBingo(squares), [squares]);

  // Persist board to localStorage whenever state changes
  useEffect(() => {
    const persistableSquares = squares.map((sq) => {
      if (!sq.entry) return sq;
      const overridePersistUrl = persistMediaMapRef.current.has(sq.index)
        ? persistMediaMapRef.current.get(sq.index)
        : sq.entry.mediaUrl;

      if (overridePersistUrl && !overridePersistUrl.startsWith('blob:')) {
        return {
          ...sq,
          entry: {
            ...sq.entry,
            mediaUrl: overridePersistUrl,
          },
        };
      }

      if (sq.entry.mediaUrl?.startsWith('blob:')) {
        return {
          ...sq,
          entry: {
            ...sq.entry,
            mediaUrl: undefined,
            mediaExpiredAfterReload: true,
          },
        };
      }

      return sq;
    });

    const payload: PersistedState = {
      squares: persistableSquares,
      celebratedBingo,
      celebratedBlackout,
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Fallback if localStorage quota is exceeded by a large media file: save without media blobs
      try {
        const lightSquares = persistableSquares.map((sq) =>
          sq.entry
            ? {
                ...sq,
                entry: {
                  ...sq.entry,
                  mediaUrl: undefined,
                  mediaExpiredAfterReload: Boolean(sq.entry.mediaType),
                },
              }
            : sq
        );
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            squares: lightSquares,
            celebratedBingo,
            celebratedBlackout,
          })
        );
      } catch {
        // Ignore storage write failure in private/restricted mode
      }
    }
  }, [squares, celebratedBingo, celebratedBlackout]);

  // Detect Bingo & Blackout transitions
  useEffect(() => {
    if (bingoResult.isBlackout && !celebratedBlackout) {
      setCelebratedBlackout(true);
      setCelebratedBingo(true);
      setWinModalOpen(true);
      setConfettiActive(true);
    } else if (bingoResult.hasBingo && !celebratedBingo) {
      setCelebratedBingo(true);
      setWinModalOpen(true);
      setConfettiActive(true);
    }
  }, [bingoResult.hasBingo, bingoResult.isBlackout, celebratedBingo, celebratedBlackout]);

  useEffect(() => {
    if (!confettiActive) return;
    const timer = window.setTimeout(() => setConfettiActive(false), 4400);
    return () => window.clearTimeout(timer);
  }, [confettiActive]);

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(''), 3200);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  const revokeAllBlobUrls = useCallback(() => {
    activeBlobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    activeBlobUrlsRef.current.clear();
    persistMediaMapRef.current.clear();
  }, []);

  const handleSquareClick = (square: BingoSquareData) => {
    if (square.isFreeSpace) return;
    if (square.entry) {
      setActiveLightboxSquare(square);
    } else {
      setActiveProofSquare(square);
    }
  };

  const handleSaveEntry = (
    squareIndex: number,
    entry: SquareEntry,
    persistUrl?: string
  ) => {
    if (entry.mediaUrl?.startsWith('blob:')) {
      activeBlobUrlsRef.current.add(entry.mediaUrl);
    }
    persistMediaMapRef.current.set(squareIndex, persistUrl);

    setSquares((prev) =>
      prev.map((sq) => (sq.index === squareIndex ? { ...sq, entry } : sq))
    );
    setActiveProofSquare(null);
  };

  const handleClearSquare = (squareIndex: number) => {
    const target = squares[squareIndex];
    if (target?.entry?.mediaUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(target.entry.mediaUrl);
      activeBlobUrlsRef.current.delete(target.entry.mediaUrl);
    }
    persistMediaMapRef.current.delete(squareIndex);

    const updated = squares.map((sq) =>
      sq.index === squareIndex ? { ...sq, entry: undefined } : sq
    );
    const nextEval = evaluateBingo(updated);
    if (!nextEval.hasBingo) {
      setCelebratedBingo(false);
    }
    if (!nextEval.isBlackout) {
      setCelebratedBlackout(false);
    }
    setSquares(updated);
    setActiveLightboxSquare(null);
  };

  const handleResetBoard = useCallback(() => {
    revokeAllBlobUrls();
    setSquares(buildBoard(false));
    setCelebratedBingo(false);
    setCelebratedBlackout(false);
    setWinModalOpen(false);
    setConfettiActive(false);
    setActiveProofSquare(null);
    setActiveLightboxSquare(null);
    setStatusNotice('Board reset!');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [revokeAllBlobUrls]);

  const handleShuffleBoard = () => {
    revokeAllBlobUrls();
    setSquares(buildBoard(true));
    setCelebratedBingo(false);
    setCelebratedBlackout(false);
    setWinModalOpen(false);
    setConfettiActive(false);
    setStatusNotice('Prompts shuffled from all 25 icebreakers!');
  };

  const handleDemoFill = async () => {
    if (isDemoLoading) return;
    setIsDemoLoading(true);

    try {
      const videoDataUrl = await createDemoVideoDataUrl();

      // Convert video data URL to a Blob + URL.createObjectURL so it plays immediately
      let videoMediaUrl: string | undefined;
      if (videoDataUrl) {
        try {
          const res = await fetch(videoDataUrl);
          const blob = await res.blob();
          videoMediaUrl = URL.createObjectURL(blob);
          activeBlobUrlsRef.current.add(videoMediaUrl);
          persistMediaMapRef.current.set(1, videoDataUrl);
        } catch {
          videoMediaUrl = videoDataUrl;
        }
      }

      const photo0 = createDemoPhotoDataUrl(DEMO_AVATARS[0]);
      const photo2 = createDemoPhotoDataUrl(DEMO_AVATARS[2]);
      const fallbackPhoto1 = createDemoPhotoDataUrl(DEMO_AVATARS[1]);

      setSquares((prev) => {
        const next = [...prev];

        const demoNames = ['Ate Bea', 'Kuya Marco', 'Chloe T.', 'Pastor Mark'];

        for (let idx = 0; idx < 4; idx++) {
          const sq = next[idx];
          if (!sq || sq.isFreeSpace) continue;

          if (sq.proofType === 'video') {
            if (videoMediaUrl) {
              next[idx] = {
                ...sq,
                entry: {
                  personName: demoNames[idx],
                  mediaUrl: videoMediaUrl,
                  mediaType: 'video',
                  completedAt: Date.now(),
                  isDemo: true,
                },
              };
            } else {
              // Fallback if headless environment lacks MediaRecorder
              next[idx] = {
                ...sq,
                entry: {
                  personName: demoNames[idx],
                  mediaUrl: fallbackPhoto1,
                  mediaType: 'image',
                  completedAt: Date.now(),
                  isDemo: true,
                },
              };
            }
          } else if (sq.proofType === 'photo') {
            const url = idx === 0 ? photo0 : idx === 2 ? photo2 : fallbackPhoto1;
            persistMediaMapRef.current.set(idx, url);
            next[idx] = {
              ...sq,
              entry: {
                personName: demoNames[idx],
                mediaUrl: url,
                mediaType: 'image',
                completedAt: Date.now(),
                isDemo: true,
              },
            };
          } else {
            persistMediaMapRef.current.delete(idx);
            next[idx] = {
              ...sq,
              entry: {
                personName: demoNames[idx],
                completedAt: Date.now(),
                isDemo: true,
              },
            };
          }
        }

        // Keep square index 4 open so user can tap the 5th square in Row 1 to trigger Bingo!
        if (next[4] && !next[4].isFreeSpace) {
          next[4] = { ...next[4], entry: undefined };
          persistMediaMapRef.current.delete(4);
        }

        return next;
      });

      setStatusNotice('Demo filled 4 in Row 1! Tap the 5th square to trigger BINGO.');
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="min-h-dvh px-2.5 py-3 sm:px-6 sm:py-6">
      <ConfettiCanvas active={confettiActive} />

      {/* Sticky / Compact Prototype Controls Bar */}
      <header className="mx-auto mb-3 max-w-2xl sm:mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#4C7C2A]/20 bg-white/90 px-3 py-2.5 shadow-sm backdrop-blur-md sm:px-4">
          {/* Progress Pill */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4C7C2A]/10 px-2.5 py-1 text-xs font-bold text-[#385E1E]">
              <Sparkles className="h-3.5 w-3.5 text-[#C81D25]" />
              <span>{bingoResult.completedCount} / 25</span>
            </span>

            {bingoResult.hasBingo && (
              <button
                type="button"
                onClick={() => setWinModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-gradient-to-r from-[#C81D25] to-[#B91C1C] px-2.5 py-1 text-xs font-extrabold tracking-wide text-amber-200 shadow-xs transition hover:brightness-110"
              >
                <Award className="h-3.5 w-3.5" />
                {bingoResult.isBlackout ? 'BLACKOUT!' : 'BINGO!'}
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleDemoFill}
              disabled={isDemoLoading}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 ring-1 ring-amber-300/70 transition hover:bg-amber-100 disabled:opacity-60 sm:text-xs"
            >
              <Wand2 className="h-3.5 w-3.5 text-amber-700" />
              {isDemoLoading ? 'Filling...' : 'Demo Fill'}
            </button>

            <button
              type="button"
              onClick={handleShuffleBoard}
              title="Shuffle 25 prompts onto the card"
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#4C7C2A]" />
              <span className="hidden sm:inline">Shuffle</span>
            </button>

            <button
              type="button"
              onClick={handleResetBoard}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3 py-1.5 text-xs font-bold text-[#B91C1C] transition hover:bg-red-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Board
            </button>
          </div>
        </div>

        {/* Live Status / Persistent Bingo Banner */}
        {(statusNotice || bingoResult.hasBingo) && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-2 flex items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold shadow-xs sm:text-sm ${
              bingoResult.isBlackout
                ? 'bg-gradient-to-r from-[#B45309] via-[#C81D25] to-[#385E1E] text-white'
                : bingoResult.hasBingo
                ? 'bg-gradient-to-r from-[#C81D25] to-[#9E141B] text-white'
                : 'border border-amber-200 bg-amber-50 text-amber-950'
            }`}
          >
            <span>
              {statusNotice
                ? statusNotice
                : bingoResult.isBlackout
                ? '🌟 BLACKOUT! Every single square completed — Merry Christmas, CYG!'
                : `🎉 BINGO! ${bingoResult.winningLines.length} line${
                    bingoResult.winningLines.length > 1 ? 's' : ''
                  } completed — keep going for a Blackout!`}
            </span>
            {bingoResult.hasBingo && !statusNotice && (
              <button
                type="button"
                onClick={() => setConfettiActive(true)}
                className="shrink-0 cursor-pointer rounded-lg bg-white/20 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/30"
              >
                Celebrate
              </button>
            )}
          </div>
        )}
      </header>

      {/* Main Christmas Human Bingo Card */}
      <main className="mx-auto max-w-2xl">
        <article className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white px-2.5 pt-5 pb-4 shadow-[0_14px_40px_-14px_rgba(30,41,59,0.2)] sm:rounded-3xl sm:px-7 sm:pt-8 sm:pb-6">
          {/* Top-Left & Top-Right Holly/Pine Botanical Corners */}
          <HollyCornerLeft className="pointer-events-none absolute -top-1 -left-2 z-0 w-24 opacity-95 sm:top-0 sm:left-0 sm:w-36" />
          <HollyCornerRight className="pointer-events-none absolute -top-1 -right-2 z-0 w-24 opacity-95 sm:top-0 sm:right-0 sm:w-36" />

          {/* Card Title Header */}
          <div className="relative z-10 mx-auto mb-4 max-w-md pt-2 text-center sm:mb-6 sm:pt-3">
            <h1 className="font-display -rotate-2 text-[2.1rem] leading-none tracking-tight text-[#C81D25] drop-shadow-[0_1px_0_rgba(255,255,255,0.9)] sm:text-[3.35rem]">
              Human Bingo!
            </h1>
            <p className="mt-1.5 -rotate-1 text-xs font-bold tracking-wide text-[#B91C1C] sm:mt-2 sm:text-base">
              A Blessed Christmas from
              <br className="sm:hidden" /> CYG Fellowship
            </p>
          </div>

          {/* 5x5 Evergreen-Bordered Bingo Grid */}
          <div
            role="grid"
            aria-label="5 by 5 Human Bingo Board"
            className="relative z-10 grid grid-cols-5 gap-[1.5px] border-2 border-[#4C7C2A] bg-[#4C7C2A] shadow-xs sm:gap-[2px] sm:border-[2.5px]"
          >
            {squares.map((square) => (
              <BingoSquare
                key={square.id}
                square={square}
                isWinning={bingoResult.winningIndices.has(square.index)}
                onClick={handleSquareClick}
              />
            ))}
          </div>

          {/* Proof Legend */}
          <div className="relative z-10 mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] font-medium text-slate-500 sm:mt-3 sm:text-xs">
            <span>Tap any square to complete:</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#385E1E]">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              Name
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#B91C1C]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#C81D25]" />
              Selfie
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
              <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
              Video
            </span>
          </div>

          {/* Bottom Gold Snowflakes & Motto */}
          <footer className="relative z-10 mt-3 flex items-center justify-between pt-1 sm:mt-5">
            <GoldSnowflake className="pointer-events-none absolute -bottom-3 -left-2 h-11 w-11 opacity-55 sm:h-14 sm:w-14" />
            <GoldSnowflake className="pointer-events-none absolute bottom-4 left-12 hidden h-7 w-7 opacity-40 sm:block" />
            <GoldSnowflake className="pointer-events-none absolute -right-2 -bottom-2 h-12 w-12 opacity-55 sm:h-16 sm:w-16" />
            <GoldSnowflake className="pointer-events-none absolute right-14 bottom-4 hidden h-8 w-8 opacity-40 sm:block" />

            <CygWatermark className="h-5 w-8 text-stone-300 sm:h-6 sm:w-10" />

            <p className="font-hand mx-auto text-center text-lg font-bold tracking-wide text-[#B79D5B] sm:text-2xl">
              Light of the World, Light to the World!
            </p>

            <span className="w-8 sm:w-10" aria-hidden="true" />
          </footer>
        </article>
      </main>

      {/* Modals */}
      <ProofModal
        square={activeProofSquare}
        onClose={() => setActiveProofSquare(null)}
        onSave={handleSaveEntry}
      />

      <LightboxModal
        square={activeLightboxSquare}
        onClose={() => setActiveLightboxSquare(null)}
        onEdit={(sq) => {
          setActiveLightboxSquare(null);
          setActiveProofSquare(sq);
        }}
        onClear={handleClearSquare}
      />

      <BingoWinModal
        open={winModalOpen}
        isBlackout={bingoResult.isBlackout}
        winningLinesCount={bingoResult.winningLines.length}
        completedCount={bingoResult.completedCount}
        onKeepPlaying={() => setWinModalOpen(false)}
        onResetBoard={handleResetBoard}
      />
    </div>
  );
}

export default App;
