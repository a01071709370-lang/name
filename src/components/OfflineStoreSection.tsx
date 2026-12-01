import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import { Language, OfflineStoreInfo, PhotoSlotValue } from '../types/figure';
import { ImageUploadSlot } from './ImageUploadSlot';

interface OfflineStoreSectionProps {
  lang: Language;
  storeInfo: OfflineStoreInfo;
  storePhoto: PhotoSlotValue | null;
  onSaveStoreInfo: (updated: OfflineStoreInfo) => void;
  onResetStoreInfo: () => void;
  onUploadStorePhoto: (file: File) => void;
  onRemoveStorePhoto: () => void;
  onToggleStorePhotoFit: () => void;
  onExpandStorePhoto: (photo: PhotoSlotValue) => void;
}

export function OfflineStoreSection({
  lang,
  storeInfo,
  storePhoto,
  onSaveStoreInfo,
  onResetStoreInfo,
  onUploadStorePhoto,
  onRemoveStorePhoto,
  onToggleStorePhotoFit,
  onExpandStorePhoto,
}: OfflineStoreSectionProps) {
  const t = UI_COPY[lang];
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<OfflineStoreInfo>(storeInfo);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraft(storeInfo);
    }
  }, [storeInfo, isEditing]);

  const activeAddress = storeInfo.roadAddress[lang] || storeInfo.roadAddress.ko;
  const naverSearchQuery = storeInfo.roadAddress.ko || activeAddress;

  const naverMapUrl = `https://map.naver.com/p/search/${encodeURIComponent(
    naverSearchQuery
  )}`;
  const googleMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    activeAddress
  )}`;

  const handleCopyAddress = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(activeAddress);
      } else {
        const ta = document.createElement('textarea');
        ta.value = activeAddress;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard permission denial silently
    }
  };

  const handleStartEdit = () => {
    setDraft(storeInfo);
    setErrorMsg(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraft(storeInfo);
    setErrorMsg(null);
    setIsEditing(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.storeName.ko.trim() || !draft.roadAddress.ko.trim()) {
      setErrorMsg(t.storeValidationError);
      return;
    }

    const normalized: OfflineStoreInfo = {
      storeName: {
        ko: draft.storeName.ko.trim(),
        en: draft.storeName.en.trim() || draft.storeName.ko.trim(),
      },
      roadAddress: {
        ko: draft.roadAddress.ko.trim(),
        en: draft.roadAddress.en.trim() || draft.roadAddress.ko.trim(),
      },
      detailLocation: {
        ko: draft.detailLocation.ko.trim(),
        en: draft.detailLocation.en.trim() || draft.detailLocation.ko.trim(),
      },
      businessHours: {
        ko: draft.businessHours.ko.trim(),
        en: draft.businessHours.en.trim() || draft.businessHours.ko.trim(),
      },
      closedDays: {
        ko: draft.closedDays.ko.trim(),
        en: draft.closedDays.en.trim() || draft.closedDays.ko.trim(),
      },
      phone: draft.phone.trim(),
      storeNotice: {
        ko: draft.storeNotice.ko.trim(),
        en: draft.storeNotice.en.trim() || draft.storeNotice.ko.trim(),
      },
    };

    onSaveStoreInfo(normalized);
    setErrorMsg(null);
    setIsEditing(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleReset = () => {
    onResetStoreInfo();
    setErrorMsg(null);
    setIsEditing(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const updateLocalizedDraft = (
    field:
      | 'storeName'
      | 'roadAddress'
      | 'detailLocation'
      | 'businessHours'
      | 'closedDays'
      | 'storeNotice',
    locale: 'ko' | 'en',
    value: string
  ) => {
    if (errorMsg) setErrorMsg(null);
    setDraft((prev) => ({
      ...prev,
      [field]: {
        ...prev[field],
        [locale]: value,
      },
    }));
  };

  return (
    <section
      id="offline-store"
      className="border-t border-[#E2E0D8] bg-[#F6F5F1] py-14 sm:py-16 dark:border-[#272A30] dark:bg-[#0B0C0E]"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              style={{ color: 'var(--accent-text)' }}
              className="text-xs font-medium"
            >
              {t.storeEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#141416] sm:text-3xl dark:text-[#F4F4F5]">
              {t.storeTitle}
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#52525B] dark:text-[#A1A1AA]">
            {t.storeSubtitle}
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-8 dark:border-[#272A30] dark:bg-[#14161A]">
          {/* Card Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEFE9] pb-5 dark:border-[#272A30]">
            <div className="flex items-center gap-2.5">
              <div
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-text)',
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg"
              >
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#141416] dark:text-[#F4F4F5]">
                  {storeInfo.storeName[lang]}
                </h3>
                {savedNotice && (
                  <p
                    style={{ color: 'var(--accent-text)' }}
                    className="text-xs font-medium"
                  >
                    {t.storeSavedHint}
                  </p>
                )}
              </div>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D2CA] bg-white px-3.5 text-xs font-medium text-[#141416] transition-colors hover:border-[#141416] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] whitespace-nowrap shrink-0 cursor-pointer dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:hover:border-white/50"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>{t.storeEditBtn}</span>
              </button>
            )}
          </div>

          {/* Card Content Grid */}
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Info Display or Inline Editor */}
            <div className="lg:col-span-7">
              {isEditing ? (
                <form onSubmit={handleSave} className="space-y-5">
                  {/* Korean Fields */}
                  <div className="rounded-xl border border-[#E2E0D8] bg-[#F6F5F1]/60 p-4 dark:border-[#272A30] dark:bg-[#1C1F24]/70">
                    <p className="text-xs font-semibold text-[#141416] dark:text-[#F4F4F5]">
                      {t.storeEditKoHeader}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditNameKo}
                        </span>
                        <input
                          type="text"
                          value={draft.storeName.ko}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'storeName',
                              'ko',
                              e.target.value
                            )
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditAddrKo}
                        </span>
                        <input
                          type="text"
                          value={draft.roadAddress.ko}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'roadAddress',
                              'ko',
                              e.target.value
                            )
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditDetailKo}
                        </span>
                        <input
                          type="text"
                          value={draft.detailLocation.ko}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'detailLocation',
                              'ko',
                              e.target.value
                            )
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditHoursKo}
                        </span>
                        <input
                          type="text"
                          value={draft.businessHours.ko}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'businessHours',
                              'ko',
                              e.target.value
                            )
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditClosedKo}
                        </span>
                        <input
                          type="text"
                          value={draft.closedDays.ko}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'closedDays',
                              'ko',
                              e.target.value
                            )
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditNoticeKo}
                        </span>
                        <textarea
                          rows={2}
                          value={draft.storeNotice.ko}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'storeNotice',
                              'ko',
                              e.target.value
                            )
                          }
                          className="mt-1 w-full rounded-lg border border-[#D4D2CA] bg-white p-2.5 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>
                    </div>
                  </div>

                  {/* English Fields */}
                  <div className="rounded-xl border border-[#E2E0D8] bg-[#F6F5F1]/60 p-4 dark:border-[#272A30] dark:bg-[#1C1F24]/70">
                    <p className="text-xs font-semibold text-[#141416] dark:text-[#F4F4F5]">
                      {t.storeEditEnHeader}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditNameEn}
                        </span>
                        <input
                          type="text"
                          value={draft.storeName.en}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'storeName',
                              'en',
                              e.target.value
                            )
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditAddrEn}
                        </span>
                        <input
                          type="text"
                          value={draft.roadAddress.en}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'roadAddress',
                              'en',
                              e.target.value
                            )
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditDetailEn}
                        </span>
                        <input
                          type="text"
                          value={draft.detailLocation.en}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'detailLocation',
                              'en',
                              e.target.value
                            )
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditHoursEn}
                        </span>
                        <input
                          type="text"
                          value={draft.businessHours.en}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'businessHours',
                              'en',
                              e.target.value
                            )
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditClosedEn}
                        </span>
                        <input
                          type="text"
                          value={draft.closedDays.en}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'closedDays',
                              'en',
                              e.target.value
                            )
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                          {t.storeEditNoticeEn}
                        </span>
                        <textarea
                          rows={2}
                          value={draft.storeNotice.en}
                          onChange={(e) =>
                            updateLocalizedDraft(
                              'storeNotice',
                              'en',
                              e.target.value
                            )
                          }
                          className="mt-1 w-full rounded-lg border border-[#D4D2CA] bg-white p-2.5 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Shared Contact Phone */}
                  <label className="block">
                    <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                      {t.storeLabelPhone}
                    </span>
                    <input
                      type="tel"
                      value={draft.phone}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 font-mono text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none sm:max-w-xs dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                    />
                  </label>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="rounded-lg bg-[#D9381E]/10 px-3 py-2 text-xs font-medium text-[#B42812] dark:text-[#FCA5A5]"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs font-medium text-[#52525B] transition-colors hover:border-[#141416] hover:text-[#141416] cursor-pointer dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#A1A1AA] dark:hover:border-white/50 dark:hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.storeResetBtn}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="h-9 rounded-lg border border-[#D4D2CA] bg-white px-4 text-xs font-medium text-[#141416] transition-colors hover:bg-[#F6F5F1] cursor-pointer dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:hover:bg-[#272A30]"
                      >
                        {t.cancel}
                      </button>
                      <button
                        type="submit"
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: 'var(--accent-fg)',
                        }}
                        className="h-9 rounded-lg px-5 text-xs font-medium transition-opacity hover:opacity-90 cursor-pointer"
                      >
                        {t.storeSaveBtn}
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  {/* Address + Copy & Map Links */}
                  <div>
                    <p className="text-xs font-medium text-[#65645E] dark:text-[#A1A1AA]">
                      {t.storeLabelAddress}
                    </p>
                    <p className="mt-1 text-base font-semibold text-[#141416] dark:text-[#F4F4F5]">
                      {activeAddress}
                    </p>
                    <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                      {storeInfo.detailLocation[lang]}
                    </p>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyAddress}
                        style={
                          copied
                            ? {
                                borderColor: 'var(--accent)',
                                backgroundColor: 'var(--accent)',
                                color: 'var(--accent-fg)',
                              }
                            : undefined
                        }
                        className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          copied
                            ? ''
                            : 'border-[#D4D2CA] bg-[#F6F5F1] text-[#141416] hover:border-[#141416] dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:hover:border-white/50'
                        }`}
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>{t.storeCopied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>{t.storeCopyAddress}</span>
                          </>
                        )}
                      </button>

                      <a
                        href={naverMapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs font-medium text-[#141416] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)] whitespace-nowrap shrink-0 dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5]"
                      >
                        <span>{t.storeNaverMap}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>

                      <a
                        href={googleMapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs font-medium text-[#141416] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)] whitespace-nowrap shrink-0 dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5]"
                      >
                        <span>{t.storeGoogleMap}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  {/* Hours, Closed Days, Phone Grid */}
                  <dl className="grid grid-cols-1 gap-x-6 gap-y-4 border-y border-[#EFEFE9] py-5 text-sm sm:grid-cols-2 dark:border-[#272A30]">
                    <div>
                      <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                        {t.storeLabelHours}
                      </dt>
                      <dd className="mt-1 font-medium text-[#141416] tabular-nums dark:text-[#F4F4F5]">
                        {storeInfo.businessHours[lang]}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                        {t.storeLabelClosed}
                      </dt>
                      <dd className="mt-1 font-medium text-[#141416] dark:text-[#F4F4F5]">
                        {storeInfo.closedDays[lang]}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                        {t.storeLabelPhone}
                      </dt>
                      <dd className="mt-1 font-mono font-medium text-[#141416] tabular-nums dark:text-[#F4F4F5]">
                        {storeInfo.phone}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                        {t.storeLabelDetail}
                      </dt>
                      <dd className="mt-1 font-medium text-[#141416] dark:text-[#F4F4F5]">
                        {storeInfo.detailLocation[lang]}
                      </dd>
                    </div>
                  </dl>

                  {/* Store Notice */}
                  <div>
                    <p className="text-xs font-medium text-[#65645E] dark:text-[#A1A1AA]">
                      {t.storeLabelNotice}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4B4A45] dark:text-[#D4D4D8]">
                      {storeInfo.storeNotice[lang]}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right 4:3 Storefront Photo Upload Slot */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-[#E2E0D8] bg-[#F6F5F1]/60 p-4 dark:border-[#272A30] dark:bg-[#1C1F24]/70">
                <div className="mb-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#141416] dark:text-[#F4F4F5]">
                    {t.storePhotoTitle}
                  </span>
                  <span className="font-mono text-[#65645E] dark:text-[#A1A1AA]">
                    4:3
                  </span>
                </div>

                <ImageUploadSlot
                  value={storePhoto}
                  aspectRatio="4/3"
                  ratioLabel={t.storePhotoRatio}
                  lang={lang}
                  slotTitle={storeInfo.storeName[lang]}
                  emptyLabel={t.uploadAddPhoto}
                  onUpload={onUploadStorePhoto}
                  onRemove={onRemoveStorePhoto}
                  onToggleFit={onToggleStorePhotoFit}
                  onExpand={
                    storePhoto
                      ? () => onExpandStorePhoto(storePhoto)
                      : undefined
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
