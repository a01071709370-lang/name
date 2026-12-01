import React, { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { formatPrice, UI_COPY } from '../i18n/translations';
import { CompletedOrder, Language } from '../types/figure';

interface OrderConfirmationModalProps {
  order: CompletedOrder | null;
  lang: Language;
  onClose: () => void;
}

export function OrderConfirmationModal({
  order,
  lang,
  onClose,
}: OrderConfirmationModalProps) {
  const t = UI_COPY[lang];

  useEffect(() => {
    if (!order) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [order, onClose]);

  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-confirm-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E2E0D8] bg-white shadow-2xl dark:border-[#272A30] dark:bg-[#14161A]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#EFEFE9] px-6 py-5 dark:border-[#272A30]">
          <div className="flex items-center gap-3">
            <div
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full shrink-0"
            >
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p
                style={{ color: 'var(--accent-text)' }}
                className="text-xs font-medium"
              >
                {t.orderCompleteEyebrow}
              </p>
              <h2
                id="order-confirm-title"
                className="font-display text-lg font-semibold text-[#141416] dark:text-[#F4F4F5]"
              >
                {t.orderCompleteTitle}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.doneBtn}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E0D8] text-[#141416] hover:bg-[#F6F5F1] dark:border-[#272A30] dark:text-[#F4F4F5] dark:hover:bg-[#1C1F24] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <dl className="grid grid-cols-2 gap-3 rounded-xl bg-[#F6F5F1] p-4 text-xs dark:bg-[#1C1F24]">
            <div>
              <dt className="text-[#65645E] dark:text-[#A1A1AA]">
                {t.orderNumberLabel}
              </dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#141416] tabular-nums dark:text-[#F4F4F5]">
                {order.orderNumber}
              </dd>
            </div>
            <div>
              <dt className="text-[#65645E] dark:text-[#A1A1AA]">
                {t.orderDateLabel}
              </dt>
              <dd className="mt-0.5 font-mono text-[#141416] tabular-nums dark:text-[#F4F4F5]">
                {order.createdAt}
              </dd>
            </div>
            <div>
              <dt className="text-[#65645E] dark:text-[#A1A1AA]">
                {t.orderRecipientLabel}
              </dt>
              <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                {order.customerName} ({order.phone})
              </dd>
            </div>
            <div>
              <dt className="text-[#65645E] dark:text-[#A1A1AA]">
                {t.orderPaymentLabel}
              </dt>
              <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                {order.paymentMethod}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[#65645E] dark:text-[#A1A1AA]">
                {t.orderAddressLabel}
              </dt>
              <dd className="mt-0.5 font-medium text-[#141416] dark:text-[#F4F4F5]">
                {order.address}
              </dd>
            </div>
          </dl>

          <div>
            <p className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              {t.orderSummaryLabel}
            </p>
            <ul className="mt-2 divide-y divide-[#EFEFE9] border-y border-[#EFEFE9] dark:divide-[#272A30] dark:border-[#272A30]">
              {order.items.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#141416] dark:text-[#F4F4F5]">
                      {product.name[lang]}
                    </p>
                    <p className="text-[#65645E] dark:text-[#A1A1AA]">
                      {product.scaleLabel[lang]} × {quantity}
                    </p>
                  </div>
                  <span className="font-mono font-medium text-[#141416] tabular-nums whitespace-nowrap dark:text-[#F4F4F5]">
                    {formatPrice(
                      product.priceKrw * quantity,
                      product.priceUsd * quantity,
                      lang
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-[#52525B] dark:text-[#A1A1AA]">
              <span>{t.cartShipping}</span>
              <span className="font-mono tabular-nums">
                {order.shippingKrw === 0
                  ? t.cartFreeShipping
                  : formatPrice(order.shippingKrw, order.shippingUsd, lang)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-[#141416] dark:text-[#F4F4F5]">
              <span>{t.cartTotal}</span>
              <span
                style={{ color: 'var(--accent-text)' }}
                className="font-mono text-base tabular-nums"
              >
                {formatPrice(order.totalKrw, order.totalUsd, lang)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
            className="h-11 w-full rounded-xl text-xs font-medium transition-opacity hover:opacity-90 cursor-pointer"
          >
            {t.continueShopping}
          </button>
        </div>
      </div>
    </div>
  );
}
