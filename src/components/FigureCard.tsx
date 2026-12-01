import React, { useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import {
  FIGURE_TYPE_LABELS,
  formatPrice,
  STATUS_LABELS,
  UI_COPY,
} from '../i18n/translations';
import { FigureProduct, Language, PhotoSlotValue } from '../types/figure';
import { ImageUploadSlot } from './ImageUploadSlot';

interface FigureCardProps {
  product: FigureProduct;
  lang: Language;
  onUploadMain: (file: File) => void;
  onRemoveMain: () => void;
  onToggleMainFit: () => void;
  onExpandPhoto: (photo: PhotoSlotValue, slotLabel: string) => void;
  onOpenDetail: () => void;
  onQuickAdd: () => void;
}

export function FigureCard({
  product,
  lang,
  onUploadMain,
  onRemoveMain,
  onToggleMainFit,
  onExpandPhoto,
  onOpenDetail,
  onQuickAdd,
}: FigureCardProps) {
  const t = UI_COPY[lang];
  const [justAdded, setJustAdded] = useState(false);

  const isSoldOut = product.status === 'soldout';

  const statusBadgeStyle: React.CSSProperties | undefined =
    product.status === 'preorder'
      ? {
          backgroundColor: 'var(--accent-soft)',
          color: 'var(--accent-text)',
          borderColor: 'var(--accent-border)',
        }
      : undefined;

  const statusTone =
    product.status === 'preorder'
      ? ''
      : product.status === 'instock'
      ? 'bg-[#141416] text-white border-[#141416] dark:bg-[#F4F4F5] dark:text-[#141416] dark:border-[#F4F4F5]'
      : 'bg-[#E4E3DC] text-[#52525B] border-[#D4D2CA] dark:bg-[#1C1F24] dark:text-[#A1A1AA] dark:border-[#272A30]';

  const extraPhotosCount =
    (product.detailPhotos.headSculpt ? 1 : 0) +
    (product.detailPhotos.equipment ? 1 : 0) +
    (product.detailPhotos.basePaint ? 1 : 0) +
    (product.boxPhoto ? 1 : 0);

  const handleQuickAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSoldOut) return;
    onQuickAdd();
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="flex flex-col rounded-2xl border border-[#E2E0D8] bg-white p-4 transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#272A30] dark:bg-[#14161A]">
      <ImageUploadSlot
        value={product.mainPhoto}
        aspectRatio="3/4"
        ratioLabel={
          lang === 'ko' ? '3:4 세로 · 전신 컷' : '3:4 Portrait · Full Body'
        }
        lang={lang}
        slotTitle={product.name[lang]}
        emptyLabel={t.uploadAddPhoto}
        onUpload={onUploadMain}
        onRemove={onRemoveMain}
        onToggleFit={onToggleMainFit}
        onExpand={
          product.mainPhoto
            ? () => onExpandPhoto(product.mainPhoto!, t.mainPhotoSlotLabel)
            : undefined
        }
      />

      <div className="mt-4 flex flex-1 flex-col justify-between gap-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              style={statusBadgeStyle}
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 ${statusTone}`}
            >
              {STATUS_LABELS[product.status][lang]}
            </span>

            <span className="truncate font-mono text-[11px] text-[#65645E] tabular-nums dark:text-[#A1A1AA]">
              {t.detailSlotsProgress(extraPhotosCount)}
            </span>
          </div>

          <p
            style={{ color: 'var(--accent-text)' }}
            className="mt-2.5 truncate text-xs font-medium"
          >
            {product.characterName[lang]} ·{' '}
            {FIGURE_TYPE_LABELS[product.figureType][lang]}
          </p>

          <button
            type="button"
            onClick={onOpenDetail}
            className="mt-1 block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-sm cursor-pointer"
          >
            <h3 className="truncate font-display text-lg font-semibold text-[#141416] transition-colors hover:text-[var(--accent-text)] dark:text-[#F4F4F5]">
              {product.name[lang]}
            </h3>
          </button>

          <p className="mt-0.5 truncate text-xs text-[#52525B] dark:text-[#A1A1AA]">
            {product.scaleLabel[lang]} · {product.manufacturer[lang]}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#EFEFE9] pt-3 dark:border-[#272A30]">
          <span
            style={{ color: 'var(--accent-text)' }}
            className="font-mono text-base font-semibold tabular-nums whitespace-nowrap"
          >
            {formatPrice(product.priceKrw, product.priceUsd, lang)}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenDetail}
              className="h-9 rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs font-medium text-[#141416] transition-colors hover:border-[#141416] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] whitespace-nowrap shrink-0 cursor-pointer dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:hover:border-white/50"
            >
              {t.cardViewDetail}
            </button>

            <button
              type="button"
              disabled={isSoldOut}
              onClick={handleQuickAddClick}
              style={
                !isSoldOut && !justAdded
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }
                  : undefined
              }
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] whitespace-nowrap shrink-0 ${
                isSoldOut
                  ? 'cursor-not-allowed bg-[#E4E3DC] text-[#787770] dark:bg-[#1C1F24] dark:text-[#71717A]'
                  : justAdded
                  ? 'bg-[#141416] text-white cursor-pointer dark:bg-[#F4F4F5] dark:text-[#141416]'
                  : 'hover:opacity-90 cursor-pointer'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>{t.cardAdded}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>{isSoldOut ? t.cardSoldOut : t.cardQuickAdd}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
