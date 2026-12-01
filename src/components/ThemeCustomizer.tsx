import React, { useEffect } from 'react';
import { Check, Moon, Palette, RotateCcw, Sun, X } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import { Language, ThemeMode, ThemeSettings } from '../types/figure';
import {
  DEFAULT_THEME_SETTINGS,
  VOCALOID_THEME_PRESETS,
} from '../utils/themeUtils';

interface ThemeCustomizerProps {
  isOpen: boolean;
  lang: Language;
  theme: ThemeSettings;
  onClose: () => void;
  onChangeMode: (mode: ThemeMode) => void;
  onSelectPreset: (presetId: string, hex: string) => void;
  onSelectCustomColor: (hex: string) => void;
  onResetTheme: () => void;
}

export function ThemeCustomizer({
  isOpen,
  lang,
  theme,
  onClose,
  onChangeMode,
  onSelectPreset,
  onSelectCustomColor,
  onResetTheme,
}: ThemeCustomizerProps) {
  const t = UI_COPY[lang];

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end bg-black/35 p-4 pt-16 backdrop-blur-[1px] sm:p-6 sm:pt-18"
      role="dialog"
      aria-modal="true"
      aria-label={t.themePanelTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-[#E2E0D8] bg-white text-[#141416] shadow-2xl dark:border-[#272A30] dark:bg-[#14161A] dark:text-[#F4F4F5]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EFEFE9] px-5 py-4 dark:border-[#272A30]">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              <Palette className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-sm font-semibold">
                {t.themePanelTitle}
              </h2>
              <p className="text-[11px] text-[#65645E] dark:text-[#A1A1AA]">
                {t.themePanelSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.doneBtn}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E0D8] text-[#141416] transition-colors hover:bg-[#F6F5F1] dark:border-[#272A30] dark:text-[#F4F4F5] dark:hover:bg-[#1C1F24] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Light / Dark Mode Switch */}
          <div>
            <p className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              {t.themeModeLabel}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl bg-[#EFEFEA] p-1 dark:bg-[#1C1F24]">
              <button
                type="button"
                onClick={() => onChangeMode('light')}
                aria-pressed={theme.mode === 'light'}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  theme.mode === 'light'
                    ? 'bg-white text-[#141416] shadow-xs'
                    : 'text-[#52525B] hover:text-[#141416] dark:text-[#A1A1AA] dark:hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>{t.themeLightLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeMode('dark')}
                aria-pressed={theme.mode === 'dark'}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  theme.mode === 'dark'
                    ? 'bg-[#272A30] text-white shadow-xs'
                    : 'text-[#52525B] hover:text-[#141416] dark:text-[#A1A1AA] dark:hover:text-white'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>{t.themeDarkLabel}</span>
              </button>
            </div>
          </div>

          {/* VOCALOID Character Presets */}
          <div>
            <p className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              {t.themePresetsLabel}
            </p>
            <div className="mt-2.5 space-y-2">
              {VOCALOID_THEME_PRESETS.map((preset) => {
                const isSelected =
                  theme.accentColor.toUpperCase() === preset.hex.toUpperCase();
                const isAltSelected =
                  preset.secondaryHex &&
                  theme.accentColor.toUpperCase() ===
                    preset.secondaryHex.toUpperCase();

                return (
                  <div
                    key={preset.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-2 transition-colors ${
                      isSelected || isAltSelected
                        ? 'border-[#141416] bg-[#F6F5F1] dark:border-white/40 dark:bg-[#1C1F24]'
                        : 'border-[#E2E0D8] bg-white hover:border-[#C9C7BF] dark:border-[#272A30] dark:bg-[#14161A] dark:hover:border-[#3F444E]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPreset(preset.id, preset.hex)}
                      className="flex flex-1 items-center gap-2.5 text-left cursor-pointer"
                    >
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-black/10 shrink-0"
                        style={{ backgroundColor: preset.hex }}
                      >
                        {isSelected && (
                          <Check
                            className="h-3.5 w-3.5"
                            style={{ color: 'var(--accent-fg)' }}
                          />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">
                          {preset.label[lang]}
                        </p>
                        <p className="font-mono text-[10px] text-[#65645E] dark:text-[#A1A1AA]">
                          {preset.hex}
                        </p>
                      </div>
                    </button>

                    {preset.secondaryHex && (
                      <button
                        type="button"
                        onClick={() =>
                          onSelectPreset(preset.id, preset.secondaryHex!)
                        }
                        title={t.themeRinAltLabel}
                        className={`flex h-7 items-center gap-1 rounded-md border px-2 font-mono text-[10px] font-medium transition-colors cursor-pointer shrink-0 ${
                          isAltSelected
                            ? 'border-[#141416] bg-white text-[#141416] dark:border-white dark:bg-[#272A30] dark:text-white'
                            : 'border-[#E2E0D8] text-[#52525B] hover:border-[#141416] dark:border-[#272A30] dark:text-[#A1A1AA]'
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-sm border border-black/15"
                          style={{ backgroundColor: preset.secondaryHex }}
                        />
                        <span>{preset.secondaryHex}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom Color Picker */}
          <div className="border-t border-[#EFEFE9] pt-4 dark:border-[#272A30]">
            <label className="flex items-center justify-between gap-3">
              <div>
                <span className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  {t.themeCustomLabel}
                </span>
                <span className="mt-0.5 block font-mono text-xs font-semibold">
                  {theme.accentColor.toUpperCase()}
                </span>
              </div>

              <div className="relative flex items-center gap-2">
                <input
                  type="color"
                  value={theme.accentColor}
                  onChange={(e) => onSelectCustomColor(e.target.value)}
                  aria-label={t.themeCustomLabel}
                  className="h-9 w-14 cursor-pointer rounded-lg border border-[#D4D2CA] bg-transparent p-0.5 dark:border-[#3F444E]"
                />
              </div>
            </label>
          </div>

          {/* Reset */}
          <button
            type="button"
            onClick={onResetTheme}
            disabled={
              theme.mode === DEFAULT_THEME_SETTINGS.mode &&
              theme.accentColor.toUpperCase() ===
                DEFAULT_THEME_SETTINGS.accentColor.toUpperCase()
            }
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#D4D2CA] bg-[#F6F5F1] text-xs font-medium text-[#52525B] transition-colors hover:border-[#141416] hover:text-[#141416] disabled:opacity-45 dark:border-[#272A30] dark:bg-[#1C1F24] dark:text-[#A1A1AA] dark:hover:border-white/40 dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.themeResetBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
