import React, { useEffect, useState } from 'react';
import { ImagePlus, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatPrice, UI_COPY } from '../i18n/translations';
import {
  CartItem,
  CompletedOrder,
  FigureProduct,
  Language,
} from '../types/figure';

interface CartDrawerProps {
  isOpen: boolean;
  lang: Language;
  cartItems: CartItem[];
  products: FigureProduct[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, nextQty: number) => void;
  onRemoveItem: (productId: string) => void;
  onCompleteOrder: (order: CompletedOrder) => void;
}

const FREE_SHIPPING_KRW = 150000;
const FREE_SHIPPING_USD = 120;
const SHIPPING_FEE_KRW = 3500;
const SHIPPING_FEE_USD = 15;

export function CartDrawer({
  isOpen,
  lang,
  cartItems,
  products,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCompleteOrder,
}: CartDrawerProps) {
  const t = UI_COPY[lang];
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentIdx, setPaymentIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resolvedItems = cartItems
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { product, quantity: item.quantity } : null;
    })
    .filter((entry): entry is { product: FigureProduct; quantity: number } =>
      Boolean(entry)
    );

  const subtotalKrw = resolvedItems.reduce(
    (sum, item) => sum + item.product.priceKrw * item.quantity,
    0
  );
  const subtotalUsd = resolvedItems.reduce(
    (sum, item) => sum + item.product.priceUsd * item.quantity,
    0
  );

  const isFreeShipping =
    resolvedItems.length === 0 ||
    (lang === 'ko'
      ? subtotalKrw >= FREE_SHIPPING_KRW
      : subtotalUsd >= FREE_SHIPPING_USD);

  const shippingKrw =
    resolvedItems.length === 0 || subtotalKrw >= FREE_SHIPPING_KRW
      ? 0
      : SHIPPING_FEE_KRW;
  const shippingUsd =
    resolvedItems.length === 0 || subtotalUsd >= FREE_SHIPPING_USD
      ? 0
      : SHIPPING_FEE_USD;

  const totalKrw = subtotalKrw + shippingKrw;
  const totalUsd = subtotalUsd + shippingUsd;

  const remainingKrw = Math.max(0, FREE_SHIPPING_KRW - subtotalKrw);
  const remainingUsd = Math.max(0, FREE_SHIPPING_USD - subtotalUsd);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedItems.length === 0) return;

    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg(t.orderValidationError);
      return;
    }

    setErrorMsg(null);
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const order: CompletedOrder = {
      orderNumber: `FA-2026-${randomCode}`,
      createdAt: now.toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod: t.paymentMethods[paymentIdx] ?? t.paymentMethods[0],
      items: resolvedItems,
      subtotalKrw,
      subtotalUsd,
      shippingKrw,
      shippingUsd,
      totalKrw,
      totalUsd,
    };

    onCompleteOrder(order);
    setCustomerName('');
    setPhone('');
    setAddress('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.cartTitle}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#F6F5F1] shadow-2xl dark:bg-[#0B0C0E]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E0D8] bg-white px-5 py-4 dark:border-[#272A30] dark:bg-[#14161A]">
          <div className="flex items-center gap-2">
            <ShoppingBag
              style={{ color: 'var(--accent-text)' }}
              className="h-4 w-4"
            />
            <h2 className="font-display text-lg font-semibold text-[#141416] dark:text-[#F4F4F5]">
              {t.cartTitle}
            </h2>
            <span className="font-mono text-xs text-[#65645E] tabular-nums dark:text-[#A1A1AA]">
              ({resolvedItems.reduce((acc, i) => acc + i.quantity, 0)})
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.doneBtn}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E0D8] bg-white text-[#141416] hover:bg-[#F6F5F1] dark:border-[#272A30] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:hover:bg-[#272A30] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        {resolvedItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E2E0D8] bg-white text-[#65645E] dark:border-[#272A30] dark:bg-[#14161A] dark:text-[#A1A1AA]">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <p className="mt-4 font-display text-base font-semibold text-[#141416] dark:text-[#F4F4F5]">
              {t.cartEmptyTitle}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#65645E] dark:text-[#A1A1AA]">
              {t.cartEmptyDesc}
            </p>
            <button
              type="button"
              onClick={onClose}
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
              className="mt-5 h-10 rounded-lg px-5 text-xs font-medium transition-opacity hover:opacity-90 cursor-pointer"
            >
              {t.continueShopping}
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleCheckout}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {/* Item List */}
              <div className="space-y-3">
                {resolvedItems.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex gap-3.5 rounded-xl border border-[#E2E0D8] bg-white p-3 dark:border-[#272A30] dark:bg-[#14161A]"
                  >
                    <div className="aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-lg border border-[#E2E0D8] bg-[#EFEFEA] dark:border-[#272A30] dark:bg-[#1C1F24]">
                      {product.mainPhoto ? (
                        <img
                          src={product.mainPhoto.url}
                          alt={product.name[lang]}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center text-[#8A8982] dark:text-[#A1A1AA]">
                          <ImagePlus className="h-4 w-4" />
                          <span className="mt-1 font-mono text-[9px]">3:4</span>
                        </div>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="truncate text-sm font-semibold text-[#141416] dark:text-[#F4F4F5]">
                            {product.name[lang]}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`${t.removeItem} ${product.name[lang]}`}
                            className="text-[#787770] transition-colors hover:text-[#D9381E] dark:text-[#A1A1AA] cursor-pointer shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="truncate text-xs text-[#65645E] dark:text-[#A1A1AA]">
                          {product.scaleLabel[lang]} ·{' '}
                          {product.manufacturer[lang]}
                        </p>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-md border border-[#D4D2CA] bg-[#F6F5F1] dark:border-[#3F444E] dark:bg-[#1C1F24]">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(product.id, quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center text-[#141416] hover:bg-white dark:text-[#F4F4F5] dark:hover:bg-[#272A30] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-medium text-[#141416] tabular-nums dark:text-[#F4F4F5]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(product.id, quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center text-[#141416] hover:bg-white dark:text-[#F4F4F5] dark:hover:bg-[#272A30] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-semibold text-[#141416] tabular-nums dark:text-[#F4F4F5]">
                          {formatPrice(
                            product.priceKrw * quantity,
                            product.priceUsd * quantity,
                            lang
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Shipping & Payment Info */}
              <div className="rounded-xl border border-[#E2E0D8] bg-white p-4 dark:border-[#272A30] dark:bg-[#14161A]">
                <h3 className="font-display text-sm font-semibold text-[#141416] dark:text-[#F4F4F5]">
                  {t.checkoutSectionTitle}
                </h3>

                <div className="mt-3 space-y-3">
                  <label className="block">
                    <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                      {t.buyerName}
                    </span>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder={t.buyerNamePlaceholder}
                      className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                      {t.buyerPhone}
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder={t.buyerPhonePlaceholder}
                      className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 font-mono text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                      {t.buyerAddress}
                    </span>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder={t.buyerAddressPlaceholder}
                      className="mt-1 h-9 w-full rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs text-[#141416] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                    />
                  </label>

                  <div>
                    <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                      {t.paymentMethodLabel}
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {t.paymentMethods.map((method, idx) => {
                        const active = paymentIdx === idx;
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPaymentIdx(idx)}
                            style={
                              active
                                ? {
                                    borderColor: 'var(--accent)',
                                    backgroundColor: 'var(--accent)',
                                    color: 'var(--accent-fg)',
                                  }
                                : undefined
                            }
                            className={`h-9 rounded-lg border px-2 text-[11px] font-medium transition-colors truncate cursor-pointer ${
                              active
                                ? ''
                                : 'border-[#D4D2CA] bg-white text-[#52525B] hover:text-[#141416] dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#A1A1AA] dark:hover:text-white'
                            }`}
                          >
                            {method}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="mt-3 rounded-lg bg-[#D9381E]/10 px-3 py-2 text-xs font-medium text-[#B42812] dark:text-[#FCA5A5]"
                  >
                    {errorMsg}
                  </p>
                )}
              </div>
            </div>

            {/* Footer Totals & Submit */}
            <div className="border-t border-[#E2E0D8] bg-white p-5 dark:border-[#272A30] dark:bg-[#14161A]">
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-[#52525B] dark:text-[#A1A1AA]">
                  <span>{t.cartSubtotal}</span>
                  <span className="font-mono font-medium text-[#141416] tabular-nums dark:text-[#F4F4F5]">
                    {formatPrice(subtotalKrw, subtotalUsd, lang)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#52525B] dark:text-[#A1A1AA]">
                  <span>{t.cartShipping}</span>
                  <span className="font-mono font-medium text-[#141416] tabular-nums dark:text-[#F4F4F5]">
                    {isFreeShipping
                      ? t.cartFreeShipping
                      : formatPrice(shippingKrw, shippingUsd, lang)}
                  </span>
                </div>
                {!isFreeShipping && (
                  <p
                    style={{ color: 'var(--accent-text)' }}
                    className="text-[11px]"
                  >
                    {t.cartFreeHint(
                      formatPrice(remainingKrw, remainingUsd, lang)
                    )}
                  </p>
                )}
                <div className="flex items-center justify-between border-t border-[#EFEFE9] pt-2.5 text-sm font-semibold text-[#141416] dark:border-[#272A30] dark:text-[#F4F4F5]">
                  <span>{t.cartTotal}</span>
                  <span
                    style={{ color: 'var(--accent-text)' }}
                    className="font-mono text-lg tabular-nums"
                  >
                    {formatPrice(totalKrw, totalUsd, lang)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
                className="mt-4 h-12 w-full rounded-xl text-sm font-medium transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
              >
                {t.placeOrderBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
