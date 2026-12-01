import React, { useEffect, useState } from 'react';
import {
  Check,
  Minus,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  CHARACTER_FILTER_LABELS,
  FIGURE_TYPE_LABELS,
  formatPrice,
  STATUS_LABELS,
  UI_COPY,
} from '../i18n/translations';
import {
  FigureProduct,
  FigureTypeKey,
  Language,
  PhotoSlotValue,
  StockStatusKey,
  VocaloidCharacterKey,
} from '../types/figure';
import { ImageUploadSlot } from './ImageUploadSlot';

interface FigureDetailModalProps {
  product: FigureProduct | null;
  lang: Language;
  canDelete: boolean;
  onClose: () => void;
  onAddToCart: (productId: string, quantity: number) => void;
  onBuyNow: (productId: string, quantity: number) => void;
  onUpdateProduct: (updated: FigureProduct) => void;
  onDeleteProduct: (id: string) => void;
  onUploadMain: (id: string, file: File) => void;
  onRemoveMain: (id: string) => void;
  onToggleMainFit: (id: string) => void;
  onUploadDetail: (
    id: string,
    key: 'headSculpt' | 'equipment' | 'basePaint',
    file: File
  ) => void;
  onRemoveDetail: (
    id: string,
    key: 'headSculpt' | 'equipment' | 'basePaint'
  ) => void;
  onUploadBox: (id: string, file: File) => void;
  onRemoveBox: (id: string) => void;
  onExpandPhoto: (photo: PhotoSlotValue, slotLabel: string) => void;
}

const CHARACTER_KEYS: Array<Exclude<VocaloidCharacterKey, 'all'>> = [
  'miku',
  'rin-len',
  'luka',
  'kaito-meiko',
];

const FIGURE_TYPES: Array<Exclude<FigureTypeKey, 'all'>> = [
  'scale',
  'nendoroid',
  'figma',
  'prize',
];

const STATUS_KEYS: StockStatusKey[] = ['preorder', 'instock', 'soldout'];

export function FigureDetailModal({
  product,
  lang,
  canDelete,
  onClose,
  onAddToCart,
  onBuyNow,
  onUpdateProduct,
  onDeleteProduct,
  onUploadMain,
  onRemoveMain,
  onToggleMainFit,
  onUploadDetail,
  onRemoveDetail,
  onUploadBox,
  onRemoveBox,
  onExpandPhoto,
}: FigureDetailModalProps) {
  const t = UI_COPY[lang];
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
    setShowEditor(false);
    setConfirmDelete(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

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

  const handleAddClick = () => {
    if (isSoldOut) return;
    onAddToCart(product.id, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const handleBuyNowClick = () => {
    if (isSoldOut) return;
    onBuyNow(product.id, quantity);
    onClose();
  };

  const updateLocalized = (
    field:
      | 'name'
      | 'characterName'
      | 'series'
      | 'manufacturer'
      | 'illustrator'
      | 'sculptor'
      | 'dimensions'
      | 'material'
      | 'releaseDate'
      | 'description',
    val: string
  ) => {
    onUpdateProduct({
      ...product,
      [field]: {
        ...product[field],
        [lang]: val,
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#E2E0D8] bg-[#F6F5F1] shadow-2xl dark:border-[#272A30] dark:bg-[#0B0C0E]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E2E0D8] bg-white px-6 py-4 dark:border-[#272A30] dark:bg-[#14161A]">
          <div className="min-w-0">
            <p className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
              {product.characterName[lang]} ·{' '}
              {FIGURE_TYPE_LABELS[product.figureType][lang]} · {product.sku}
            </p>
            <h2
              id="pdp-modal-title"
              className="truncate font-display text-xl font-semibold text-[#141416] dark:text-[#F4F4F5]"
            >
              {product.name[lang]}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.doneBtn}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E0D8] bg-white text-[#141416] transition-colors hover:bg-[#F6F5F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] shrink-0 cursor-pointer dark:border-[#272A30] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:hover:bg-[#272A30]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Upload Gallery */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-xl border border-[#E2E0D8] bg-white p-4 dark:border-[#272A30] dark:bg-[#14161A]">
                <div className="mb-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#141416] dark:text-[#F4F4F5]">
                    {t.mainPhotoSlotLabel}
                  </span>
                  <span className="font-mono text-[#65645E] dark:text-[#A1A1AA]">
                    3:4
                  </span>
                </div>
                <ImageUploadSlot
                  value={product.mainPhoto}
                  aspectRatio="3/4"
                  ratioLabel={
                    lang === 'ko'
                      ? '3:4 세로 · 전신 컷'
                      : '3:4 Portrait · Full Body'
                  }
                  lang={lang}
                  slotTitle={product.name[lang]}
                  onUpload={(file) => onUploadMain(product.id, file)}
                  onRemove={() => onRemoveMain(product.id)}
                  onToggleFit={() => onToggleMainFit(product.id)}
                  onExpand={
                    product.mainPhoto
                      ? () =>
                          onExpandPhoto(product.mainPhoto!, t.mainPhotoSlotLabel)
                      : undefined
                  }
                />
              </div>

              <div className="rounded-xl border border-[#E2E0D8] bg-white p-4 dark:border-[#272A30] dark:bg-[#14161A]">
                <div className="mb-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#141416] dark:text-[#F4F4F5]">
                    {t.multiAngleLabel}
                  </span>
                  <span className="font-mono text-[#65645E] dark:text-[#A1A1AA]">
                    1:1
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      { key: 'headSculpt', label: t.headSculpt },
                      { key: 'equipment', label: t.equipment },
                      { key: 'basePaint', label: t.basePaint },
                    ] as const
                  ).map(({ key, label }) => {
                    const photo = product.detailPhotos[key];
                    return (
                      <div key={key} className="flex flex-col gap-1.5">
                        <ImageUploadSlot
                          value={photo}
                          aspectRatio="1/1"
                          ratioLabel="1:1"
                          lang={lang}
                          slotTitle={`${product.name[lang]} — ${label}`}
                          emptyLabel={t.uploadAddShort}
                          compact
                          onUpload={(file) =>
                            onUploadDetail(product.id, key, file)
                          }
                          onRemove={() => onRemoveDetail(product.id, key)}
                          onExpand={
                            photo
                              ? () => onExpandPhoto(photo, label)
                              : undefined
                          }
                        />
                        <span className="truncate text-[11px] font-medium text-[#3F3F46] dark:text-[#D4D4D8]">
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E0D8] bg-white p-4 dark:border-[#272A30] dark:bg-[#14161A]">
                <div className="mb-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#141416] dark:text-[#F4F4F5]">
                    {t.boxArt}
                  </span>
                  <span className="font-mono text-[#65645E] dark:text-[#A1A1AA]">
                    4:3
                  </span>
                </div>
                <ImageUploadSlot
                  value={product.boxPhoto}
                  aspectRatio="4/3"
                  ratioLabel={
                    lang === 'ko'
                      ? '4:3 가로 · 패키지 컷'
                      : '4:3 Landscape · Box Art'
                  }
                  lang={lang}
                  slotTitle={`${product.name[lang]} — ${t.boxArt}`}
                  onUpload={(file) => onUploadBox(product.id, file)}
                  onRemove={() => onRemoveBox(product.id)}
                  onExpand={
                    product.boxPhoto
                      ? () => onExpandPhoto(product.boxPhoto!, t.boxArt)
                      : undefined
                  }
                />
              </div>
            </div>

            {/* Right Specs & Purchase Module */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-xl border border-[#E2E0D8] bg-white p-5 sm:p-6 dark:border-[#272A30] dark:bg-[#14161A]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    style={statusBadgeStyle}
                    className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${statusTone}`}
                  >
                    {STATUS_LABELS[product.status][lang]}
                  </span>
                  <span className="font-mono text-xs text-[#65645E] dark:text-[#A1A1AA]">
                    {t.specSku}: {product.sku}
                  </span>
                </div>

                <p
                  style={{ color: 'var(--accent-text)' }}
                  className="mt-3 text-sm font-medium"
                >
                  {product.characterName[lang]} · {product.series[lang]}
                </p>

                <h3 className="mt-1 font-display text-2xl font-semibold text-[#141416] sm:text-3xl dark:text-[#F4F4F5]">
                  {product.name[lang]}
                </h3>

                <div className="mt-4 flex items-baseline gap-3 border-b border-[#EFEFE9] pb-4 dark:border-[#272A30]">
                  <span
                    style={{ color: 'var(--accent-text)' }}
                    className="font-mono text-2xl font-semibold tabular-nums"
                  >
                    {formatPrice(product.priceKrw, product.priceUsd, lang)}
                  </span>
                  <span className="font-mono text-xs text-[#787770] tabular-nums dark:text-[#A1A1AA]">
                    (
                    {lang === 'ko'
                      ? `$${product.priceUsd.toLocaleString('en-US')}`
                      : `₩${product.priceKrw.toLocaleString('ko-KR')}`}
                    )
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#4B4A45] dark:text-[#D4D4D8]">
                  {product.description[lang]}
                </p>

                {/* VOCALOID Product Specifications */}
                <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 border-y border-[#EFEFE9] py-4 text-sm sm:grid-cols-2 dark:border-[#272A30]">
                  <div>
                    <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                      {t.specCharacter}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                      {product.characterName[lang]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                      {t.specFigureType}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                      {FIGURE_TYPE_LABELS[product.figureType][lang]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                      {t.specIllustrator}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                      {product.illustrator[lang]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                      {t.specSculptor}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                      {product.sculptor[lang]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                      {t.specScale}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                      {product.scaleLabel[lang]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                      {t.specManufacturer}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                      {product.manufacturer[lang]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                      {t.specDimensions}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                      {product.dimensions[lang]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                      {t.specReleaseDate}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                      {product.releaseDate[lang]}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                      {t.specMaterial}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                      {product.material[lang]}
                    </dd>
                  </div>
                </dl>

                {/* Quantity & Purchase Actions */}
                <div className="mt-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        {t.quantityLabel}
                      </span>
                      <div className="inline-flex items-center rounded-lg border border-[#D4D2CA] bg-[#F6F5F1] dark:border-[#3F444E] dark:bg-[#1C1F24]">
                        <button
                          type="button"
                          disabled={isSoldOut || quantity <= 1}
                          onClick={() =>
                            setQuantity((q) => Math.max(1, q - 1))
                          }
                          aria-label="Decrease quantity"
                          className="flex h-9 w-9 items-center justify-center text-[#141416] transition-colors hover:bg-white disabled:opacity-40 dark:text-[#F4F4F5] dark:hover:bg-[#272A30] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-10 text-center font-mono text-sm font-medium text-[#141416] tabular-nums dark:text-[#F4F4F5]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isSoldOut || quantity >= 10}
                          onClick={() =>
                            setQuantity((q) => Math.min(10, q + 1))
                          }
                          aria-label="Increase quantity"
                          className="flex h-9 w-9 items-center justify-center text-[#141416] transition-colors hover:bg-white disabled:opacity-40 dark:text-[#F4F4F5] dark:hover:bg-[#272A30] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                        {t.cartSubtotal}:{' '}
                      </span>
                      <span className="font-mono text-base font-semibold text-[#141416] tabular-nums dark:text-[#F4F4F5]">
                        {formatPrice(
                          product.priceKrw * quantity,
                          product.priceUsd * quantity,
                          lang
                        )}
                      </span>
                    </div>
                  </div>

                  {isSoldOut ? (
                    <div className="rounded-xl border border-[#D4D2CA] bg-[#EFEFEA] px-4 py-3 text-center text-sm font-medium text-[#52525B] dark:border-[#272A30] dark:bg-[#1C1F24] dark:text-[#A1A1AA]">
                      {t.soldOutNotice}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={handleAddClick}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#141416] bg-white px-5 text-sm font-medium text-[#141416] transition-colors hover:bg-[#F6F5F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:hover:bg-[#272A30]"
                      >
                        {addedFeedback ? (
                          <>
                            <Check
                              style={{ color: 'var(--accent-text)' }}
                              className="h-4 w-4"
                            />
                            <span>{t.cardAdded}</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="h-4 w-4" />
                            <span>{t.addToCart}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleBuyNowClick}
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: 'var(--accent-fg)',
                        }}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
                      >
                        <Zap className="h-4 w-4" />
                        <span>{t.buyNow}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Listing Editor Toggle */}
              <div className="rounded-xl border border-[#E2E0D8] bg-white p-4 sm:p-5 dark:border-[#272A30] dark:bg-[#14161A]">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowEditor((v) => !v)}
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#52525B] transition-colors hover:text-[#141416] dark:text-[#A1A1AA] dark:hover:text-white cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>
                      {showEditor ? t.hideEditToggle : t.editListingToggle}
                    </span>
                  </button>

                  {canDelete &&
                    (confirmDelete ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-[#B42812] dark:text-[#FCA5A5]">
                          {t.confirmDeleteProduct}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(product.id)}
                          className="h-8 rounded-md bg-[#D9381E] px-2.5 text-xs font-medium text-white hover:bg-[#B82D16] cursor-pointer"
                        >
                          {t.confirmDeleteBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="h-8 rounded-md border border-[#D4D2CA] px-2.5 text-xs font-medium text-[#141416] dark:border-[#3F444E] dark:text-[#F4F4F5] cursor-pointer"
                        >
                          {t.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#71717A] transition-colors hover:text-[#D9381E] dark:text-[#A1A1AA] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.deleteProduct}</span>
                      </button>
                    ))}
                </div>

                {showEditor && (
                  <div className="mt-4 grid grid-cols-1 gap-3.5 border-t border-[#EFEFE9] pt-4 sm:grid-cols-2 dark:border-[#272A30]">
                    <label className="block">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        {t.fieldName}
                      </span>
                      <input
                        type="text"
                        value={product.name[lang]}
                        onChange={(e) =>
                          updateLocalized('name', e.target.value)
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5]"
                      />
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        {t.fieldCharacterGroup}
                      </span>
                      <select
                        value={product.characterKey}
                        onChange={(e) =>
                          onUpdateProduct({
                            ...product,
                            characterKey: e.target.value as Exclude<
                              VocaloidCharacterKey,
                              'all'
                            >,
                          })
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5]"
                      >
                        {CHARACTER_KEYS.map((ck) => (
                          <option key={ck} value={ck}>
                            {CHARACTER_FILTER_LABELS[ck][lang]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        {t.fieldFigureType}
                      </span>
                      <select
                        value={product.figureType}
                        onChange={(e) =>
                          onUpdateProduct({
                            ...product,
                            figureType: e.target.value as Exclude<
                              FigureTypeKey,
                              'all'
                            >,
                          })
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5]"
                      >
                        {FIGURE_TYPES.map((ft) => (
                          <option key={ft} value={ft}>
                            {FIGURE_TYPE_LABELS[ft][lang]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        {t.fieldPriceKrw}
                      </span>
                      <input
                        type="number"
                        min={1000}
                        step={1000}
                        value={product.priceKrw}
                        onChange={(e) => {
                          const krw = Math.max(0, Number(e.target.value) || 0);
                          onUpdateProduct({
                            ...product,
                            priceKrw: krw,
                            priceUsd: Math.max(1, Math.round(krw / 1360)),
                          });
                        }}
                        className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 font-mono text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5]"
                      />
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        {t.fieldStatus}
                      </span>
                      <select
                        value={product.status}
                        onChange={(e) =>
                          onUpdateProduct({
                            ...product,
                            status: e.target.value as StockStatusKey,
                          })
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5]"
                      >
                        {STATUS_KEYS.map((st) => (
                          <option key={st} value={st}>
                            {STATUS_LABELS[st][lang]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        {t.fieldReleaseDate}
                      </span>
                      <input
                        type="text"
                        value={product.releaseDate[lang]}
                        onChange={(e) =>
                          updateLocalized('releaseDate', e.target.value)
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5]"
                      />
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        {t.fieldIllustrator}
                      </span>
                      <input
                        type="text"
                        value={product.illustrator[lang]}
                        onChange={(e) =>
                          updateLocalized('illustrator', e.target.value)
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5]"
                      />
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        {t.fieldSculptor}
                      </span>
                      <input
                        type="text"
                        value={product.sculptor[lang]}
                        onChange={(e) =>
                          updateLocalized('sculptor', e.target.value)
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5]"
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
