import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Link2,
  Share2,
  Upload,
  X,
} from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import { Language, SiteSnapshot } from '../types/figure';
import {
  downloadSiteDataJson,
  encodeSnapshotToShareUrl,
  parseSiteSnapshotJson,
} from '../utils/siteSnapshot';

interface ShareDeployModalProps {
  isOpen: boolean;
  lang: Language;
  filledPhotosCount: number;
  onClose: () => void;
  onPrepareSnapshot: () => Promise<SiteSnapshot>;
  onImportSnapshot: (snapshot: SiteSnapshot) => void;
}

export function ShareDeployModal({
  isOpen,
  lang,
  filledPhotosCount,
  onClose,
  onPrepareSnapshot,
  onImportSnapshot,
}: ShareDeployModalProps) {
  const t = UI_COPY[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [urlChars, setUrlChars] = useState<number | null>(null);
  const [withinSafeLimit, setWithinSafeLimit] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setCopiedUrl(false);
      setUrlChars(null);
      setWithinSafeLimit(true);
      setStatusMessage(null);
      setErrorMessage(null);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copyText = async (text: string) => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  };

  const handleCopyShareLink = async () => {
    setIsGenerating(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const snapshot = await onPrepareSnapshot();
      const { url, length, withinSafeLimit: ok } =
        await encodeSnapshotToShareUrl(snapshot);
      setUrlChars(length);
      setWithinSafeLimit(ok);
      await copyText(url);
      // Also update browser address bar hash cleanly without reload
      window.history.replaceState(null, '', url);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2400);
    } catch {
      setErrorMessage(t.shareInvalidJsonError);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadJson = async () => {
    setIsGenerating(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const snapshot = await onPrepareSnapshot();
      downloadSiteDataJson(snapshot);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const text = await file.text();
      const parsed = parseSiteSnapshotJson(text);
      if (!parsed) {
        setErrorMessage(t.shareInvalidJsonError);
        return;
      }
      onImportSnapshot(parsed);
      setStatusMessage(t.shareImportedNotice);
    } catch {
      setErrorMessage(t.shareInvalidJsonError);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-deploy-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E2E0D8] bg-white text-[#141416] shadow-2xl dark:border-[#272A30] dark:bg-[#14161A] dark:text-[#F4F4F5]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EFEFE9] px-6 py-4 dark:border-[#272A30]">
          <div className="flex items-center gap-3">
            <div
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
              className="flex h-9 w-9 items-center justify-center rounded-lg shrink-0"
            >
              <Share2 className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="share-deploy-title"
                className="font-display text-base font-semibold"
              >
                {t.shareModalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#65645E] dark:text-[#A1A1AA]">
                {t.shareModalSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.doneBtn}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E0D8] text-[#141416] transition-colors hover:bg-[#F6F5F1] dark:border-[#272A30] dark:text-[#F4F4F5] dark:hover:bg-[#1C1F24] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Status Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E0D8] bg-[#F6F5F1] px-4 py-3 text-xs dark:border-[#272A30] dark:bg-[#1C1F24]">
            <span className="font-mono font-medium tabular-nums">
              {t.sharePhotoCountLabel(filledPhotosCount)}
            </span>
            <span
              style={{ color: 'var(--accent-text)' }}
              className="font-medium"
            >
              {t.shareAutoSavedBadge}
            </span>
          </div>

          {/* 1. URL Share Section */}
          <div className="rounded-xl border border-[#E2E0D8] p-4 dark:border-[#272A30]">
            <div className="flex items-center gap-2">
              <Link2
                style={{ color: 'var(--accent-text)' }}
                className="h-4 w-4 shrink-0"
              />
              <h3 className="font-display text-sm font-semibold">
                {t.shareLinkSectionTitle}
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              {t.shareLinkSectionDesc}
            </p>

            <button
              type="button"
              disabled={isGenerating}
              onClick={handleCopyShareLink}
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
              className="mt-3.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg px-4 text-xs font-medium transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{t.shareCopiedBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>
                    {isGenerating ? t.shareGeneratingBtn : t.shareCopyLinkBtn}
                  </span>
                </>
              )}
            </button>

            {urlChars !== null && (
              <p className="mt-2 font-mono text-[11px] text-[#65645E] dark:text-[#A1A1AA]">
                {t.shareUrlSizeInfo(urlChars)}
              </p>
            )}

            {!withinSafeLimit && (
              <p className="mt-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                {t.shareUrlTooLongWarn}
              </p>
            )}
          </div>

          {/* 2. GitHub Pages Permanent Bundle */}
          <div className="rounded-xl border border-[#E2E0D8] p-4 dark:border-[#272A30]">
            <h3 className="font-display text-sm font-semibold">
              {t.shareDeploySectionTitle}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              {t.shareDeploySectionDesc}
            </p>

            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleDownloadJson}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#141416] bg-[#141416] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] disabled:opacity-60 cursor-pointer dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:text-[#141416] dark:hover:bg-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.shareDownloadJsonBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#D4D2CA] bg-white px-4 text-xs font-medium text-[#141416] transition-colors hover:border-[#141416] cursor-pointer dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:hover:border-white/50"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{t.shareImportJsonBtn}</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileImport}
                className="sr-only"
              />
            </div>

            {statusMessage && (
              <p
                style={{ color: 'var(--accent-text)' }}
                className="mt-2.5 text-xs font-medium"
              >
                {statusMessage}
              </p>
            )}

            {errorMessage && (
              <p
                role="alert"
                className="mt-2.5 rounded-lg bg-[#D9381E]/10 px-3 py-2 text-xs font-medium text-[#B42812] dark:text-[#FCA5A5]"
              >
                {errorMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
