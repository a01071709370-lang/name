import React, { useRef, useState } from 'react';
import {
  Expand,
  Maximize2,
  Minimize2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import { AspectRatioPreset, Language, PhotoSlotValue } from '../types/figure';
import { formatFileSize, isValidImageFile } from '../utils/imageHelpers';

interface ImageUploadSlotProps {
  value: PhotoSlotValue | null;
  aspectRatio: AspectRatioPreset;
  ratioLabel: string;
  lang: Language;
  slotTitle?: string;
  emptyLabel?: string;
  compact?: boolean;
  onUpload: (file: File) => void;
  onRemove: () => void;
  onToggleFit?: () => void;
  onExpand?: () => void;
  className?: string;
}

const ASPECT_CLASS_MAP: Record<AspectRatioPreset, string> = {
  '3/4': 'aspect-[3/4]',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  '16/9': 'aspect-video',
};

export function ImageUploadSlot({
  value,
  aspectRatio,
  ratioLabel,
  lang,
  slotTitle = 'Figure photo',
  emptyLabel,
  compact = false,
  onUpload,
  onRemove,
  onToggleFit,
  onExpand,
  className = '',
}: ImageUploadSlotProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const t = UI_COPY[lang];
  const resolvedEmptyLabel =
    emptyLabel ?? (compact ? t.uploadAddShort : t.uploadAddPhoto);
  const aspectClass = ASPECT_CLASS_MAP[aspectRatio];

  const triggerFilePicker = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    setErrorMsg(null);
    inputRef.current?.click();
  };

  const handleFileSelection = (file: File | undefined) => {
    if (!file) return;
    if (!isValidImageFile(file)) {
      setErrorMsg(t.uploadInvalidFile);
      return;
    }
    setErrorMsg(null);
    onUpload(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleFileSelection(file);
    e.target.value = '';
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current += 1;
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelection(file);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (value && onExpand) {
        onExpand();
      } else {
        triggerFilePicker();
      }
    }
  };

  return (
    <div
      className={`group relative w-full overflow-hidden rounded-xl transition-colors duration-150 ${aspectClass} ${className}`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        onChange={handleInputChange}
        className="sr-only"
        aria-label={`${resolvedEmptyLabel} - ${slotTitle}`}
      />

      {value ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => (onExpand ? onExpand() : triggerFilePicker())}
          onKeyDown={handleKeyDown}
          aria-label={slotTitle}
          className="relative h-full w-full cursor-pointer bg-[#ECEAE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-inset dark:bg-[#1C1F24]"
        >
          <img
            src={value.url}
            alt={slotTitle}
            referrerPolicy="no-referrer"
            className={`h-full w-full transition-transform duration-200 ${
              value.fitMode === 'contain'
                ? 'object-contain p-2'
                : 'object-cover group-hover:scale-[1.015]'
            }`}
          />

          <div
            className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5 rounded-lg bg-[#141416]/85 p-1 text-white backdrop-blur-sm opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {onToggleFit && !compact && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFit();
                }}
                title={value.fitMode === 'cover' ? t.uploadFit : t.uploadFill}
                aria-label={
                  value.fitMode === 'cover' ? t.uploadFit : t.uploadFill
                }
                className="flex h-8 w-8 items-center justify-center rounded-md text-white/90 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
              >
                {value.fitMode === 'cover' ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
            )}

            {onExpand && !compact && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onExpand();
                }}
                title={t.uploadInspect}
                aria-label={t.uploadInspect}
                className="flex h-8 w-8 items-center justify-center rounded-md text-white/90 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
              >
                <Expand className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={triggerFilePicker}
              title={t.uploadReplace}
              aria-label={`${t.uploadReplace} ${slotTitle}`}
              className={`flex items-center gap-1.5 rounded-md font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0 cursor-pointer ${
                compact ? 'h-7 px-2 text-[11px]' : 'h-8 px-2.5 text-xs'
              }`}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {!compact && <span>{t.uploadReplace}</span>}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              title={t.uploadRemove}
              aria-label={`${t.uploadRemove} ${slotTitle}`}
              className={`flex items-center justify-center rounded-md text-white/90 transition-colors hover:bg-[#D9381E] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer ${
                compact ? 'h-7 w-7' : 'h-8 w-8'
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {!compact && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3.5 pb-3 pt-10 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
              <div className="min-w-0 pr-2">
                <p className="truncate text-xs font-medium text-white">
                  {value.fileName}
                </p>
                <p className="font-mono text-[11px] text-white/75 tabular-nums">
                  {formatFileSize(value.fileSize)} ·{' '}
                  {value.fitMode === 'cover' ? t.uploadFill : t.uploadFit}
                </p>
              </div>
              <span className="font-mono text-[11px] text-white/80 whitespace-nowrap shrink-0">
                {aspectRatio.replace('/', ':')}
              </span>
            </div>
          )}

          {isDragging && (
            <div
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 border-2 border-dashed bg-[#141416]/75 text-white backdrop-blur-[2px]"
              style={{ borderColor: 'var(--accent)' }}
            >
              <Upload className="h-6 w-6" style={{ color: 'var(--accent)' }} />
              <span className="text-xs font-medium">{t.uploadDropReplace}</span>
            </div>
          )}
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={triggerFilePicker}
          onKeyDown={handleKeyDown}
          aria-label={`${resolvedEmptyLabel} (${ratioLabel})`}
          style={
            isDragging
              ? {
                  borderColor: 'var(--accent)',
                  backgroundColor: 'var(--accent-soft)',
                }
              : undefined
          }
          className={`gallery-grid-bg flex h-full w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 ${
            isDragging
              ? 'text-[#141416] dark:text-white'
              : 'border-[#C9C7BF] bg-[#EFEFEA]/75 text-[#3F3F46] hover:border-[#141416] hover:bg-[#EAE8E1] dark:border-[#2E323B] dark:bg-[#14161A]/80 dark:text-[#D4D4D8] dark:hover:border-white/50 dark:hover:bg-[#1C1F24]'
          } ${compact ? 'p-2.5' : 'p-5'}`}
        >
          <div
            style={
              isDragging
                ? {
                    borderColor: 'var(--accent)',
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }
                : undefined
            }
            className={`flex items-center justify-center rounded-full border transition-colors duration-150 ${
              isDragging
                ? ''
                : 'border-[#D4D2CA] bg-white text-[#141416] group-hover:border-[#141416] dark:border-[#2E323B] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:group-hover:border-white/60'
            } ${compact ? 'mb-1.5 h-8 w-8' : 'mb-3 h-11 w-11'}`}
          >
            {isDragging ? (
              <Upload className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
            ) : (
              <Plus className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
            )}
          </div>

          <span
            className={`font-medium text-[#141416] dark:text-[#F4F4F5] ${
              compact ? 'text-xs' : 'text-sm'
            }`}
          >
            {isDragging ? t.uploadDropHere : resolvedEmptyLabel}
          </span>

          <span
            className={`font-mono text-[#65645E] tabular-nums dark:text-[#A1A1AA] ${
              compact ? 'mt-0.5 text-[10px]' : 'mt-1.5 text-xs'
            }`}
          >
            {ratioLabel}
          </span>

          {!compact && (
            <span className="mt-2 text-[11px] text-[#787770] dark:text-[#8E8E98]">
              {t.uploadDragHint}
            </span>
          )}

          {errorMsg && (
            <p
              role="alert"
              className="mt-2.5 rounded-md bg-[#D9381E]/10 px-2.5 py-1 text-[11px] font-medium text-[#B42812] dark:bg-[#D9381E]/20 dark:text-[#FCA5A5]"
            >
              {errorMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
