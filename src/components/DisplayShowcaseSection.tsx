import React from 'react';
import { UI_COPY } from '../i18n/translations';
import { DisplayShowcaseSlot, Language, PhotoSlotValue } from '../types/figure';
import { ImageUploadSlot } from './ImageUploadSlot';

interface DisplayShowcaseSectionProps {
  lang: Language;
  slots: DisplayShowcaseSlot[];
  onUploadSlot: (slotId: string, file: File) => void;
  onRemoveSlot: (slotId: string) => void;
  onToggleFitSlot: (slotId: string) => void;
  onExpandPhoto: (
    photo: PhotoSlotValue,
    title: string,
    subtitle: string
  ) => void;
}

export function DisplayShowcaseSection({
  lang,
  slots,
  onUploadSlot,
  onRemoveSlot,
  onToggleFitSlot,
  onExpandPhoto,
}: DisplayShowcaseSectionProps) {
  const t = UI_COPY[lang];
  const panoramaSlot = slots[0];
  const detailSlots = slots.slice(1);

  return (
    <section
      id="display-setup"
      className="border-t border-[#E2E0D8] bg-[#EFEFEA]/55 py-14 sm:py-16 dark:border-[#272A30] dark:bg-[#0F1114]"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              style={{ color: 'var(--accent-text)' }}
              className="text-xs font-medium"
            >
              {t.showcaseEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#141416] sm:text-3xl dark:text-[#F4F4F5]">
              {t.showcaseTitle}
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#52525B] dark:text-[#A1A1AA]">
            {t.showcaseDesc}
          </p>
        </div>

        {panoramaSlot && (
          <div className="mt-8 rounded-2xl border border-[#E2E0D8] bg-white p-4 sm:p-6 dark:border-[#272A30] dark:bg-[#14161A]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-[#141416] dark:text-[#F4F4F5]">
                  {panoramaSlot.title[lang]}
                </h3>
                <p className="text-xs text-[#65645E] dark:text-[#A1A1AA]">
                  {panoramaSlot.subtitle[lang]}
                </p>
              </div>
              <span className="font-mono text-xs text-[#65645E] dark:text-[#A1A1AA]">
                {panoramaSlot.ratioHint[lang]}
              </span>
            </div>

            <ImageUploadSlot
              value={panoramaSlot.photo}
              aspectRatio="16/9"
              ratioLabel={panoramaSlot.ratioHint[lang]}
              lang={lang}
              slotTitle={panoramaSlot.title[lang]}
              emptyLabel={t.uploadAddPanorama}
              onUpload={(file) => onUploadSlot(panoramaSlot.id, file)}
              onRemove={() => onRemoveSlot(panoramaSlot.id)}
              onToggleFit={() => onToggleFitSlot(panoramaSlot.id)}
              onExpand={
                panoramaSlot.photo
                  ? () =>
                      onExpandPhoto(
                        panoramaSlot.photo!,
                        panoramaSlot.title[lang],
                        panoramaSlot.subtitle[lang]
                      )
                  : undefined
              }
            />
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {detailSlots.map((slot) => (
            <div
              key={slot.id}
              className="flex flex-col rounded-2xl border border-[#E2E0D8] bg-white p-4 dark:border-[#272A30] dark:bg-[#14161A]"
            >
              <ImageUploadSlot
                value={slot.photo}
                aspectRatio={slot.aspectRatio}
                ratioLabel={slot.ratioHint[lang]}
                lang={lang}
                slotTitle={slot.title[lang]}
                emptyLabel={t.uploadAddPhoto}
                onUpload={(file) => onUploadSlot(slot.id, file)}
                onRemove={() => onRemoveSlot(slot.id)}
                onToggleFit={() => onToggleFitSlot(slot.id)}
                onExpand={
                  slot.photo
                    ? () =>
                        onExpandPhoto(
                          slot.photo!,
                          slot.title[lang],
                          slot.subtitle[lang]
                        )
                    : undefined
                }
              />

              <div className="mt-3.5">
                <h3 className="font-display text-base font-semibold text-[#141416] dark:text-[#F4F4F5]">
                  {slot.title[lang]}
                </h3>
                <p className="mt-0.5 text-xs text-[#65645E] dark:text-[#A1A1AA]">
                  {slot.subtitle[lang]}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
