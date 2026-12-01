import React, { useEffect, useRef } from 'react';
import { RefreshCw, Trash2, X } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import { Language, LightboxTarget } from '../types/figure';
import { formatFileSize, isValidImageFile } from '../utils/imageHelpers';

interface LightboxModalProps {
  lang: Language;
  target: LightboxTarget | null;
  onClose: () => void;
}

export function LightboxModal({ lang, target, onClose }: LightboxModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const t = UI_COPY[lang];

  useEffect(() => {
    if (!target) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [target, onClose]);

  if (!target) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && isValidImageFile(file)) {
      target.onReplace(file);
    }
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0B0B0D]/92 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={target.title}
      onClick={onClose}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        onChange={handleFileChange}
        className="sr-only"
      />

      <div
        className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-xs text-white/65">
            {target.slotLabel} · {target.subtitle}
          </p>
          <h2 className="truncate font-display text-lg font-semibold">
            {target.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t.uploadReplace}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              target.onRemove();
              onClose();
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-[#D9381E] hover:border-[#D9381E] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.uploadRemove}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.doneBtn}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#141416] transition-colors hover:bg-white/90 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        className="flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8"
        onClick={onClose}
      >
        <img
          src={target.photo.url}
          alt={target.title}
          referrerPolicy="no-referrer"
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
        />
      </div>

      <div
        className="flex items-center justify-between border-t border-white/10 px-6 py-3 text-xs text-white/70"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="truncate font-mono">{target.photo.fileName}</span>
        <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
          {formatFileSize(target.photo.fileSize)} · {t.lightboxCloseHint}
        </span>
      </div>
    </div>
  );
}
