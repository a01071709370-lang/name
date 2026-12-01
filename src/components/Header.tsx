import React from 'react';
import { Palette, Share2, ShoppingBag } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import { Language } from '../types/figure';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  cartCount: number;
  onOpenCart: () => void;
  accentColor: string;
  onOpenTheme: () => void;
  onOpenShare: () => void;
}

export function Header({
  lang,
  onChangeLang,
  cartCount,
  onOpenCart,
  accentColor,
  onOpenTheme,
  onOpenShare,
}: HeaderProps) {
  const t = UI_COPY[lang];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E0D8] bg-[#F6F5F1]/92 backdrop-blur-md dark:border-[#272A30] dark:bg-[#0B0C0E]/92">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3.5 sm:gap-6 sm:px-8">
        <a
          href="#spotlight"
          className="font-display text-base font-semibold tracking-tight text-[#141416] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-sm sm:text-lg dark:text-[#F4F4F5]"
        >
          {t.brand}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]"
        >
          <a
            href="#spotlight"
            className="transition-colors hover:text-[#141416] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white"
          >
            {t.navSpotlight}
          </a>
          <a
            href="#collection"
            className="transition-colors hover:text-[#141416] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white"
          >
            {t.navCatalog}
          </a>
          <a
            href="#display-setup"
            className="transition-colors hover:text-[#141416] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white"
          >
            {t.navShowcase}
          </a>
          <a
            href="#offline-store"
            className="transition-colors hover:text-[#141416] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-white"
          >
            {t.navStore}
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {/* KR / EN Language Toggle */}
          <div
            role="group"
            aria-label="Language switch"
            className="flex items-center rounded-lg border border-[#D4D2CA] bg-white p-0.5 dark:border-[#272A30] dark:bg-[#14161A]"
          >
            <button
              type="button"
              onClick={() => onChangeLang('ko')}
              aria-pressed={lang === 'ko'}
              style={
                lang === 'ko'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }
                  : undefined
              }
              className={`h-8 rounded-md px-2.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'ko'
                  ? ''
                  : 'text-[#52525B] hover:text-[#141416] dark:text-[#A1A1AA] dark:hover:text-white'
              }`}
            >
              KR
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              aria-pressed={lang === 'en'}
              style={
                lang === 'en'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }
                  : undefined
              }
              className={`h-8 rounded-md px-2.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? ''
                  : 'text-[#52525B] hover:text-[#141416] dark:text-[#A1A1AA] dark:hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          {/* Share & Deploy with Photos Button */}
          <button
            type="button"
            onClick={onOpenShare}
            aria-label={t.shareBtnLabel}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D4D2CA] bg-white px-2.5 text-xs font-medium text-[#141416] transition-colors hover:border-[#141416] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] whitespace-nowrap shrink-0 cursor-pointer sm:px-3 dark:border-[#272A30] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:hover:border-white/40"
          >
            <Share2 className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} />
            <span className="hidden sm:inline">{t.shareBtnLabel}</span>
          </button>

          {/* Theme Customizer Button */}
          <button
            type="button"
            onClick={onOpenTheme}
            aria-label={t.themePanelTitle}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D4D2CA] bg-white px-2.5 text-xs font-medium text-[#141416] transition-colors hover:border-[#141416] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] whitespace-nowrap shrink-0 cursor-pointer sm:px-3 dark:border-[#272A30] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:hover:border-white/40"
          >
            <Palette className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.themeBtnLabel}</span>
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-full border border-black/15 dark:border-white/25"
              style={{ backgroundColor: accentColor }}
            />
          </button>

          {/* Cart Button with Accent Count */}
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#141416] px-3 text-xs font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] whitespace-nowrap shrink-0 cursor-pointer sm:px-3.5 dark:bg-[#272A30] dark:hover:bg-[#333740]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{t.cartButton}</span>
            <span
              className="inline-flex min-w-[20px] items-center justify-center rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums"
              style={
                cartCount > 0
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }
                  : {
                      backgroundColor: 'rgba(255,255,255,0.14)',
                      color: '#FFFFFF',
                    }
              }
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
