import React from 'react';
import { ArrowDownRight, FolderPlus, ShoppingBag } from 'lucide-react';
import {
  FIGURE_TYPE_LABELS,
  formatPrice,
  STATUS_LABELS,
  UI_COPY,
} from '../i18n/translations';
import { FigureProduct, Language, PhotoSlotValue } from '../types/figure';
import { ImageUploadSlot } from './ImageUploadSlot';

interface SpotlightHeroProps {
  lang: Language;
  spotlightProduct: FigureProduct;
  totalProducts: number;
  filledSlotsCount: number;
  totalSlotsCount: number;
  onUploadMain: (file: File) => void;
  onRemoveMain: () => void;
  onToggleMainFit: () => void;
  onUploadDetail: (
    key: 'headSculpt' | 'equipment' | 'basePaint',
    file: File
  ) => void;
  onRemoveDetail: (key: 'headSculpt' | 'equipment' | 'basePaint') => void;
  onExpandPhoto: (photo: PhotoSlotValue, slotLabel: string) => void;
  onOpenDetail: () => void;
  onAddProduct: () => void;
}

export function SpotlightHero({
  lang,
  spotlightProduct,
  totalProducts,
  filledSlotsCount,
  totalSlotsCount,
  onUploadMain,
  onRemoveMain,
  onToggleMainFit,
  onUploadDetail,
  onRemoveDetail,
  onExpandPhoto,
  onOpenDetail,
  onAddProduct,
}: SpotlightHeroProps) {
  const t = UI_COPY[lang];

  const detailConfigs: Array<{
    key: 'headSculpt' | 'equipment' | 'basePaint';
    label: string;
  }> = [
    { key: 'headSculpt', label: t.headSculpt },
    { key: 'equipment', label: t.equipment },
    { key: 'basePaint', label: t.basePaint },
  ];

  const isPreorder = spotlightProduct.status === 'preorder';
  const statusTone = isPreorder
    ? ''
    : spotlightProduct.status === 'instock'
    ? 'bg-[#141416] text-white border-[#141416] dark:bg-white dark:text-[#141416] dark:border-white'
    : 'bg-[#E4E3DC] text-[#52525B] border-[#D4D2CA] dark:bg-[#272A30] dark:text-[#A1A1AA] dark:border-[#3F444E]';

  return (
    <section
      id="spotlight"
      className="border-b border-[#E2E0D8] bg-[#F6F5F1] dark:border-[#272A30] dark:bg-[#0B0C0E]"
    >
      <div className="mx-auto max-w-[1280px] px-6 py-10 sm:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p
                className="text-xs font-medium tracking-wide"
                style={{ color: 'var(--accent-text)' }}
              >
                {t.heroEyebrow}
              </p>

              <h1 className="mt-4 max-w-xl text-balance font-display text-3xl font-semibold tracking-tight text-[#141416] sm:text-5xl lg:text-[3.05rem] lg:leading-[1.12] dark:text-[#F4F4F5]">
                {t.heroTitle}
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#4B4A45] dark:text-[#A1A1AA]">
                {t.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#collection"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <span>{t.heroPrimaryCta}</span>
                  <ArrowDownRight className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={onAddProduct}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#D4D2CA] bg-white px-5 text-sm font-medium text-[#141416] transition-colors hover:border-[#141416] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer dark:border-[#272A30] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:hover:border-white/40"
                >
                  <FolderPlus className="h-4 w-4" />
                  <span>{t.heroSecondaryCta}</span>
                </button>
              </div>
            </div>

            <div className="mt-10 border-t border-[#E2E0D8] pt-7 dark:border-[#272A30]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={
                        isPreorder
                          ? {
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent-text)',
                              borderColor: 'var(--accent-border)',
                            }
                          : undefined
                      }
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusTone}`}
                    >
                      {STATUS_LABELS[spotlightProduct.status][lang]}
                    </span>
                    <span className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                      {spotlightProduct.characterName[lang]} ·{' '}
                      {FIGURE_TYPE_LABELS[spotlightProduct.figureType][lang]} ·{' '}
                      {spotlightProduct.releaseDate[lang]}
                    </span>
                  </div>

                  <h2 className="mt-2 truncate font-display text-xl font-semibold text-[#141416] dark:text-[#F4F4F5]">
                    {spotlightProduct.name[lang]}
                  </h2>

                  <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    {spotlightProduct.scaleLabel[lang]} ·{' '}
                    {spotlightProduct.manufacturer[lang]} ·{' '}
                    {t.specIllustrator}: {spotlightProduct.illustrator[lang]}
                  </p>

                  <p
                    className="mt-2 font-mono text-lg font-semibold tabular-nums"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    {formatPrice(
                      spotlightProduct.priceKrw,
                      spotlightProduct.priceUsd,
                      lang
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenDetail}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D4D2CA] bg-white px-3.5 text-xs font-medium text-[#141416] transition-colors hover:border-[#141416] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] whitespace-nowrap shrink-0 cursor-pointer dark:border-[#272A30] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:hover:border-white/40"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>{t.viewDetailsAndBuy}</span>
                </button>
              </div>

              <div className="mt-5">
                <div className="mb-2.5 flex items-center justify-between text-xs text-[#65645E] dark:text-[#A1A1AA]">
                  <span className="font-medium text-[#141416] dark:text-[#F4F4F5]">
                    {t.detailAnglesTitle}
                  </span>
                  <span className="font-mono tabular-nums">
                    {t.detailAnglesRatio}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {detailConfigs.map(({ key, label }) => {
                    const photo = spotlightProduct.detailPhotos[key];
                    return (
                      <div key={key} className="flex flex-col gap-1.5">
                        <ImageUploadSlot
                          value={photo}
                          aspectRatio="1/1"
                          ratioLabel="1:1"
                          lang={lang}
                          slotTitle={`${spotlightProduct.name[lang]} — ${label}`}
                          emptyLabel={t.uploadAddShort}
                          compact
                          onUpload={(file) => onUploadDetail(key, file)}
                          onRemove={() => onRemoveDetail(key)}
                          onExpand={
                            photo ? () => onExpandPhoto(photo, label) : undefined
                          }
                        />
                        <span className="truncate text-xs text-[#52525B] dark:text-[#A1A1AA]">
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="rounded-2xl border border-[#E2E0D8] bg-white p-4 sm:p-5 dark:border-[#272A30] dark:bg-[#14161A]">
              <div className="mb-3 flex items-center justify-between gap-4 text-xs text-[#65645E] dark:text-[#A1A1AA]">
                <span className="font-medium text-[#141416] dark:text-[#F4F4F5]">
                  {t.spotlightFrameTitle}
                </span>
                <span className="font-mono tabular-nums">
                  {t.spotlightFrameRatio}
                </span>
              </div>

              <div className="mx-auto w-full max-w-[460px]">
                <ImageUploadSlot
                  value={spotlightProduct.mainPhoto}
                  aspectRatio="3/4"
                  ratioLabel={
                    lang === 'ko'
                      ? '3:4 세로 · 전신 권장'
                      : '3:4 Portrait · Full Body'
                  }
                  lang={lang}
                  slotTitle={spotlightProduct.name[lang]}
                  emptyLabel={t.uploadAddPhoto}
                  onUpload={onUploadMain}
                  onRemove={onRemoveMain}
                  onToggleFit={onToggleMainFit}
                  onExpand={
                    spotlightProduct.mainPhoto
                      ? () =>
                          onExpandPhoto(
                            spotlightProduct.mainPhoto!,
                            t.spotlightFrameTitle
                          )
                      : undefined
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#E2E0D8] pt-6 sm:grid-cols-4 dark:border-[#272A30]">
          <div>
            <p className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
              {t.statProducts}
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-[#141416] tabular-nums dark:text-[#F4F4F5]">
              {totalProducts}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
              {t.statUploaded}
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-[#141416] tabular-nums dark:text-[#F4F4F5]">
              {filledSlotsCount} / {totalSlotsCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
              {t.statShipping}
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-[#141416] pt-1 dark:text-[#F4F4F5]">
              {t.statShippingValue}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
              {t.statFormats}
            </p>
            <p className="mt-1 font-mono text-sm font-medium text-[#141416] pt-1.5 dark:text-[#F4F4F5]">
              JPG · PNG · WEBP · AVIF
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
