import React, { useEffect, useId, useRef, useState } from 'react';
import { Camera, CheckCircle2, Type, Upload, Video, X } from 'lucide-react';
import { BingoSquareData, SquareEntry } from '../types';
import { fileToDataUrl, imageFileToDataUrl } from '../utils/bingo';
import { NativeDialog } from './NativeDialog';

interface ProofModalProps {
  square: BingoSquareData | null;
  onClose: () => void;
  onSave: (squareIndex: number, entry: SquareEntry, persistUrl?: string) => void;
}

export const ProofModal: React.FC<ProofModalProps> = ({ square, onClose, onSave }) => {
  const titleId = useId();
  const nameInputId = useId();
  const fileInputId = useId();
  const errorId = useId();

  const [personName, setPersonName] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const [mediaType, setMediaType] = useState<'image' | 'video' | undefined>(undefined);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const objectUrlRef = useRef<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const revokeTempObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  useEffect(() => {
    if (square) {
      setPersonName(square.entry?.personName ?? '');
      setPreviewUrl(square.entry?.mediaUrl);
      setMediaType(
        square.entry?.mediaType ??
          (square.proofType === 'photo'
            ? 'image'
            : square.proofType === 'video'
            ? 'video'
            : undefined)
      );
      setSelectedFile(null);
      setError('');
      setIsSaving(false);
    } else {
      revokeTempObjectUrl();
    }
    return () => {
      revokeTempObjectUrl();
    };
  }, [square]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !square) return;

    revokeTempObjectUrl();
    // Use URL.createObjectURL() immediately for instant live preview
    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;

    setSelectedFile(file);
    setPreviewUrl(objectUrl);
    setMediaType(square.proofType === 'video' ? 'video' : 'image');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!square || isSaving) return;

    const trimmedName = personName.trim();
    if (!trimmedName) {
      setError("Please enter the person's name to mark this square.");
      nameInputRef.current?.focus();
      return;
    }

    if (square.proofType !== 'text' && !previewUrl) {
      setError(
        square.proofType === 'photo'
          ? 'Please take or upload a selfie/photo to complete this square.'
          : 'Please record or upload a short video to complete this square.'
      );
      return;
    }

    setIsSaving(true);

    // Keep the immediate object URL for instant rendering in the grid,
    // and prepare a durable data URL in parallel for localStorage persistence.
    let persistUrl = previewUrl;
    if (selectedFile) {
      try {
        if (square.proofType === 'photo') {
          persistUrl = await imageFileToDataUrl(selectedFile, 720);
        } else if (square.proofType === 'video' && selectedFile.size <= 3_500_000) {
          persistUrl = await fileToDataUrl(selectedFile);
        } else {
          // Very large video: keep session objectUrl, mark persistUrl undefined if oversized
          persistUrl = undefined;
        }
      } catch {
        persistUrl = undefined;
      }
    }

    // Transfer ownership of the blob URL if needed, or let the grid display the durable data URL
    // We pass previewUrl (created via URL.createObjectURL for new uploads) as immediate mediaUrl,
    // and clear our local cleanup ref so the grid thumbnail can continue rendering it immediately.
    const immediateUrl = previewUrl;
    objectUrlRef.current = null;

    onSave(
      square.index,
      {
        personName: trimmedName,
        mediaUrl: immediateUrl,
        mediaType: square.proofType === 'text' ? undefined : mediaType,
        completedAt: Date.now(),
        isDemo: false,
      },
      persistUrl
    );
    setIsSaving(false);
  };

  const proofMeta = square
    ? {
        text: {
          label: 'Name Only',
          icon: <Type className="h-4 w-4" />,
          badgeClass: 'bg-emerald-100 text-[#2E5218]',
        },
        photo: {
          label: 'Selfie / Photo Proof',
          icon: <Camera className="h-4 w-4" />,
          badgeClass: 'bg-red-100 text-[#9E141B]',
        },
        video: {
          label: 'Short Video Proof',
          icon: <Video className="h-4 w-4" />,
          badgeClass: 'bg-amber-100 text-amber-900',
        },
      }[square.proofType]
    : null;

  return (
    <NativeDialog open={Boolean(square)} onClose={onClose} labelledBy={titleId}>
      {square && proofMeta && (
        <div className="overflow-hidden rounded-2xl border border-[#4C7C2A]/30 bg-white shadow-2xl">
          {/* Top festive bar */}
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-[#FFF8F6] via-white to-[#F4F9F0] px-5 py-4">
            <div className="min-w-0">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${proofMeta.badgeClass}`}
              >
                {proofMeta.icon}
                {proofMeta.label}
              </span>
              <h1
                id={titleId}
                className="mt-2 text-lg leading-snug font-bold text-slate-900"
              >
                {square.prompt}
              </h1>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-[#C81D25]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5">
            {/* Required Name Field */}
            <div className="space-y-1.5">
              <label
                htmlFor={nameInputId}
                className="block text-sm font-semibold text-slate-800"
              >
                Who matched this square? <span className="text-[#C81D25]" aria-hidden="true">*</span>
              </label>
              <input
                ref={nameInputRef}
                id={nameInputId}
                name="personName"
                type="text"
                autoFocus
                required
                value={personName}
                onChange={(e) => {
                  setPersonName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter their name (e.g., Ate Grace)"
                aria-invalid={Boolean(error && !personName.trim())}
                aria-describedby={error ? errorId : undefined}
                enterKeyHint={square.proofType === 'text' ? 'done' : 'next'}
                className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#4C7C2A] focus:ring-2 focus:ring-[#4C7C2A]/20 focus:outline-none"
              />
            </div>

            {/* Type B (Selfie / Photo) or Type C (Video) Proof Upload */}
            {square.proofType !== 'text' && (
              <div className="space-y-2">
                <label
                  htmlFor={fileInputId}
                  className="block text-sm font-semibold text-slate-800"
                >
                  {square.proofType === 'photo'
                    ? 'Take a selfie or upload a photo'
                    : 'Record or upload a short video'}{' '}
                  <span className="text-[#C81D25]" aria-hidden="true">*</span>
                </label>

                <input
                  id={fileInputId}
                  name="proofMedia"
                  type="file"
                  accept={square.proofType === 'photo' ? 'image/*' : 'video/*'}
                  capture={square.proofType === 'photo' ? 'user' : 'environment'}
                  onChange={handleFileChange}
                  className="sr-only"
                />

                {previewUrl ? (
                  <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
                    {mediaType === 'video' ? (
                      <video
                        src={previewUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        controls
                        className="aspect-video w-full object-cover"
                      />
                    ) : (
                      <img
                        src={previewUrl}
                        alt="Uploaded proof preview"
                        className="aspect-video w-full object-cover"
                      />
                    )}
                    <label
                      htmlFor={fileInputId}
                      className="absolute right-2.5 bottom-2.5 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-black/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Replace {square.proofType === 'photo' ? 'Photo' : 'Video'}
                    </label>
                  </div>
                ) : (
                  <label
                    htmlFor={fileInputId}
                    className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/80 px-4 py-5 text-center transition hover:border-[#4C7C2A] hover:bg-[#F4F9F0]"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#C81D25] shadow-sm ring-1 ring-slate-200">
                      {square.proofType === 'photo' ? (
                        <Camera className="h-5 w-5" />
                      ) : (
                        <Video className="h-5 w-5" />
                      )}
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {square.proofType === 'photo'
                        ? 'Tap to open camera or choose photo'
                        : 'Tap to record video or choose clip'}
                    </span>
                    <span className="text-xs text-slate-500">
                      {square.proofType === 'photo'
                        ? 'Uses front camera on mobile (capture="user")'
                        : 'Uses rear camera on mobile (capture="environment")'}
                    </span>
                  </label>
                )}
              </div>
            )}

            {/* Validation feedback */}
            {error && (
              <p
                id={errorId}
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-[#B91C1C]"
              >
                {error}
              </p>
            )}

            {/* Footer actions */}
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#4C7C2A] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3B6220] disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                {square.entry ? 'Save Changes' : 'Complete Square'}
              </button>
            </div>
          </form>
        </div>
      )}
    </NativeDialog>
  );
};
