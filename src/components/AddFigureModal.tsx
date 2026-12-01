import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CHARACTER_FILTER_LABELS,
  FIGURE_TYPE_LABELS,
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
import {
  createPhotoSlotFromFile,
  fileToPersistentDataUrl,
  revokePhotoSlotUrl,
} from '../utils/imageHelpers';
import { ImageUploadSlot } from './ImageUploadSlot';

interface AddFigureModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
  onCreateProduct: (product: FigureProduct) => void;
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

const STATUSES: StockStatusKey[] = ['preorder', 'instock', 'soldout'];

export function AddFigureModal({
  isOpen,
  lang,
  onClose,
  onCreateProduct,
}: AddFigureModalProps) {
  const t = UI_COPY[lang];

  const [name, setName] = useState('');
  const [characterKey, setCharacterKey] =
    useState<Exclude<VocaloidCharacterKey, 'all'>>('miku');
  const [characterName, setCharacterName] = useState('');
  const [figureType, setFigureType] =
    useState<Exclude<FigureTypeKey, 'all'>>('scale');
  const [manufacturer, setManufacturer] = useState('');
  const [scaleText, setScaleText] = useState('1/7 스케일');
  const [illustrator, setIllustrator] = useState('');
  const [sculptor, setSculptor] = useState('');
  const [priceKrw, setPriceKrw] = useState('268000');
  const [status, setStatus] = useState<StockStatusKey>('preorder');
  const [dimensions, setDimensions] = useState('');
  const [releaseDate, setReleaseDate] = useState('');
  const [description, setDescription] = useState('');
  const [draftPhoto, setDraftPhoto] = useState<PhotoSlotValue | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setCharacterKey('miku');
    setCharacterName('');
    setFigureType('scale');
    setManufacturer('');
    setScaleText(lang === 'ko' ? '1/7 스케일' : '1/7 Scale');
    setIllustrator('');
    setSculptor('');
    setPriceKrw('268000');
    setStatus('preorder');
    setDimensions('');
    setReleaseDate('');
    setDescription('');
    setDraftPhoto(null);
    setError(null);
  };

  const handleCancel = () => {
    revokePhotoSlotUrl(draftPhoto);
    resetForm();
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        revokePhotoSlotUrl(draftPhoto);
        resetForm();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, draftPhoto, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t.errorNameRequired);
      return;
    }

    const numericKrw = Math.max(1000, Number(priceKrw) || 250000);
    const numericUsd = Math.max(10, Math.round(numericKrw / 1360));
    const trimmedName = name.trim();
    const resolvedCharKo =
      characterName.trim() || CHARACTER_FILTER_LABELS[characterKey].ko;
    const resolvedCharEn =
      characterName.trim() || CHARACTER_FILTER_LABELS[characterKey].en;
    const trimmedMaker =
      manufacturer.trim() ||
      (lang === 'ko' ? '굿스마일 컴퍼니' : 'Good Smile Company');
    const trimmedScale = scaleText.trim() || '1/7';
    const trimmedIllust = illustrator.trim() || 'KEI';
    const trimmedSculptor =
      sculptor.trim() || (lang === 'ko' ? '전속 원형팀' : 'Sculpt Team');
    const trimmedDimensions =
      dimensions.trim() ||
      (lang === 'ko' ? '약 250mm (전용 베이스 포함)' : 'Approx. 250mm');
    const trimmedRelease =
      releaseDate.trim() ||
      (lang === 'ko' ? '2027년 7월 발매 예정' : 'July 2027');
    const trimmedDesc =
      description.trim() ||
      (lang === 'ko'
        ? '정교한 조형과 섬세한 도색 마감이 적용된 보컬로이드 공식 피규어입니다.'
        : 'Official VOCALOID figure featuring crisp sculpting and layered paintwork.');

    const newProduct: FigureProduct = {
      id: `voc-${Date.now()}`,
      sku: `VOC-${String(Date.now()).slice(-4)}`,
      name: { ko: trimmedName, en: trimmedName },
      characterKey,
      characterName: { ko: resolvedCharKo, en: resolvedCharEn },
      series: { ko: 'VOCALOID 컬렉션', en: 'VOCALOID Collection' },
      manufacturer: { ko: trimmedMaker, en: trimmedMaker },
      scaleLabel: { ko: trimmedScale, en: trimmedScale },
      figureType,
      priceKrw: numericKrw,
      priceUsd: numericUsd,
      status,
      dimensions: { ko: trimmedDimensions, en: trimmedDimensions },
      material: { ko: 'PVC & ABS', en: 'PVC & ABS' },
      illustrator: { ko: trimmedIllust, en: trimmedIllust },
      sculptor: { ko: trimmedSculptor, en: trimmedSculptor },
      releaseDate: { ko: trimmedRelease, en: trimmedRelease },
      createdAtOrder: Date.now(),
      description: { ko: trimmedDesc, en: trimmedDesc },
      mainPhoto: draftPhoto,
      detailPhotos: {
        headSculpt: null,
        equipment: null,
        basePaint: null,
      },
      boxPhoto: null,
    };

    onCreateProduct(newProduct);
    resetForm();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-figure-title"
      onClick={handleCancel}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E2E0D8] bg-[#F6F5F1] shadow-2xl dark:border-[#272A30] dark:bg-[#0B0C0E]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E2E0D8] bg-white px-6 py-4 dark:border-[#272A30] dark:bg-[#14161A]">
          <div>
            <p
              style={{ color: 'var(--accent-text)' }}
              className="text-xs font-medium"
            >
              {t.addModalEyebrow}
            </p>
            <h2
              id="add-figure-title"
              className="font-display text-xl font-semibold text-[#141416] dark:text-[#F4F4F5]"
            >
              {t.addModalTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCancel}
            aria-label={t.cancel}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E0D8] bg-white text-[#141416] transition-colors hover:bg-[#F6F5F1] dark:border-[#272A30] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:hover:bg-[#272A30] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="rounded-xl border border-[#E2E0D8] bg-white p-3.5 dark:border-[#272A30] dark:bg-[#14161A]">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#141416] dark:text-[#F4F4F5]">
                    {t.fieldOptionalPhoto}
                  </span>
                  <span className="font-mono text-[#65645E] dark:text-[#A1A1AA]">
                    3:4
                  </span>
                </div>
                <ImageUploadSlot
                  value={draftPhoto}
                  aspectRatio="3/4"
                  ratioLabel={
                    lang === 'ko'
                      ? '3:4 세로 · 전신 컷'
                      : '3:4 Portrait · Full Body'
                  }
                  lang={lang}
                  slotTitle={t.fieldOptionalPhoto}
                  onUpload={(file) => {
                    let createdUrl = '';
                    setDraftPhoto((prev) => {
                      const created = createPhotoSlotFromFile(
                        file,
                        prev?.url,
                        prev?.fitMode ?? 'cover'
                      );
                      createdUrl = created.url;
                      return created;
                    });
                    void fileToPersistentDataUrl(file).then((dataUrl) => {
                      if (!createdUrl) return;
                      setDraftPhoto((prev) => {
                        if (!prev || prev.url !== createdUrl) return prev;
                        if (createdUrl.startsWith('blob:')) {
                          URL.revokeObjectURL(createdUrl);
                        }
                        return { ...prev, url: dataUrl };
                      });
                    });
                  }}
                  onRemove={() => {
                    revokePhotoSlotUrl(draftPhoto);
                    setDraftPhoto(null);
                  }}
                  onToggleFit={() =>
                    setDraftPhoto((prev) =>
                      prev
                        ? {
                            ...prev,
                            fitMode:
                              prev.fitMode === 'cover' ? 'contain' : 'cover',
                          }
                        : null
                    )
                  }
                />
              </div>
            </div>

            <div className="space-y-3.5 md:col-span-7">
              <label className="block">
                <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  {t.fieldName}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={t.fieldNamePlaceholder}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                />
              </label>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                    {t.fieldCharacterGroup}
                  </span>
                  <select
                    value={characterKey}
                    onChange={(e) =>
                      setCharacterKey(
                        e.target.value as Exclude<VocaloidCharacterKey, 'all'>
                      )
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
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
                    {t.fieldCharacterName}
                  </span>
                  <input
                    type="text"
                    value={characterName}
                    onChange={(e) => setCharacterName(e.target.value)}
                    placeholder={t.fieldCharacterNamePlaceholder}
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                    {t.fieldFigureType}
                  </span>
                  <select
                    value={figureType}
                    onChange={(e) =>
                      setFigureType(
                        e.target.value as Exclude<FigureTypeKey, 'all'>
                      )
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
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
                    {t.fieldScale}
                  </span>
                  <input
                    type="text"
                    value={scaleText}
                    onChange={(e) => setScaleText(e.target.value)}
                    placeholder={t.fieldScalePlaceholder}
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                    {t.fieldManufacturer}
                  </span>
                  <input
                    type="text"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    placeholder={t.fieldManufacturerPlaceholder}
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                    {t.fieldPriceKrw}
                  </span>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={priceKrw}
                    onChange={(e) => setPriceKrw(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 font-mono text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                    {t.fieldIllustrator}
                  </span>
                  <input
                    type="text"
                    value={illustrator}
                    onChange={(e) => setIllustrator(e.target.value)}
                    placeholder="Rella / iXima / KEI"
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                    {t.fieldSculptor}
                  </span>
                  <input
                    type="text"
                    value={sculptor}
                    onChange={(e) => setSculptor(e.target.value)}
                    placeholder={lang === 'ko' ? '원형사명' : 'Sculptor'}
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                    {t.fieldStatus}
                  </span>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as StockStatusKey)
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                  >
                    {STATUSES.map((st) => (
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
                    value={releaseDate}
                    onChange={(e) => setReleaseDate(e.target.value)}
                    placeholder={lang === 'ko' ? '2027년 7월' : 'July 2027'}
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  {t.fieldDescription}
                </span>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.fieldDescriptionPlaceholder}
                  className="mt-1 w-full rounded-lg border border-[#D4D2CA] bg-white p-3 text-sm text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                />
              </label>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-[#D9381E]/10 px-3 py-2 text-xs font-medium text-[#B42812] dark:text-[#FCA5A5]"
                >
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="h-10 rounded-lg border border-[#D4D2CA] bg-white px-4 text-xs font-medium text-[#141416] transition-colors hover:bg-[#EFEFEA] dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:hover:bg-[#272A30] cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                  className="h-10 rounded-lg px-5 text-xs font-medium transition-opacity hover:opacity-90 cursor-pointer"
                >
                  {t.createProductSubmit}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
