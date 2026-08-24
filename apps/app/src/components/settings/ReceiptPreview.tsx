import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import type {
  ReceiptSettings,
  SchoolBrandingSettings,
  SchoolIdentitySettings,
} from '~/entities/school-settings/types'
import { useI18n } from '~/i18n'

export function ReceiptPreview({
  receipt,
  branding,
  identity,
}: {
  receipt: ReceiptSettings
  branding: SchoolBrandingSettings
  identity: SchoolIdentitySettings
}) {
  const { t } = useI18n()
  const receiptNumber = `${receipt.prefix}-2026-${identity.code || identity.slug}-${String(receipt.nextNumber).padStart(6, '0')}`

  return (
    <div className="sticky top-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-fg-title">
            {t('school.settings.receipts.preview.title')}
          </h2>
          <p className="text-xs text-fg-muted">{t('school.settings.receipts.preview.updated')}</p>
        </div>
        <StatusBadge tone="info">
          {receipt.paperWidth === '80mm'
            ? t('school.settings.receipts.paperThermal')
            : receipt.paperWidth.toUpperCase()}
        </StatusBadge>
      </div>

      <div className="rounded-2xl border border-border bg-muted p-4 shadow-inner">
        <article
          className={`mx-auto bg-white text-gray-900 shadow-lg ${receipt.paperWidth === '80mm' ? 'max-w-[330px]' : receipt.paperWidth === 'a5' ? 'max-w-[430px]' : 'max-w-[520px]'} ${receipt.style === 'classic' ? 'font-serif' : ''}`}
        >
          <div className="h-1.5" style={{ backgroundColor: branding.primaryColor }} />
          <div className="p-5">
            <header className="text-center">
              {receipt.showLogo ? (
                <div
                  className="mx-auto flex size-12 items-center justify-center rounded-xl text-sm font-bold text-white"
                  style={{ backgroundColor: branding.primaryColor }}
                >
                  CS
                </div>
              ) : null}
              <h3 className="mt-2 text-sm font-bold">{identity.name}</h3>
              <p className="mt-0.5 text-[9px] text-gray-500">
                {[identity.address, identity.city].filter(Boolean).join(' · ')}
              </p>
              <p className="text-[9px] text-gray-500">
                {[identity.phone, identity.email].filter(Boolean).join(' · ')}
              </p>
            </header>

            <div className="my-4 border-y border-dashed border-gray-300 py-3 text-center">
              <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-gray-500">
                {t('school.settings.receipts.preview.paymentReceipt')}
              </p>
              <p className="mt-1 font-mono text-xs font-bold">{receiptNumber}</p>
            </div>

            <div className="space-y-1.5 text-[10px]">
              <ReceiptRow
                label={t('school.settings.receipts.preview.date')}
                value={t('school.settings.receipts.preview.dateValue')}
              />
              <ReceiptRow
                label={t('school.settings.receipts.preview.student')}
                value="Grâce Kabongo"
                strong
              />
              <ReceiptRow label={t('school.settings.receipts.preview.studentId')} value="EL-0001" />
              <ReceiptRow
                label={t('school.settings.receipts.preview.class')}
                value="1re Primaire A"
              />
              {receipt.showCashier ? (
                <ReceiptRow
                  label={t('school.settings.receipts.preview.cashier')}
                  value="Clarisse Banza"
                />
              ) : null}
            </div>

            <div className="my-4 border-y border-gray-200 py-3">
              <div className="flex items-center justify-between text-[10px]">
                <span>{t('school.settings.receipts.preview.feeLine')}</span>
                <strong>120,00 $</strong>
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-gray-500">
                <span>{t('school.settings.receipts.preview.paidCash')}</span>
                <span>120,00 $</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs font-bold">
                <span>{t('school.settings.receipts.preview.totalPaid')}</span>
                <span style={{ color: branding.primaryColor }}>120,00 $</span>
              </div>
              {receipt.showBalance ? (
                <div className="mt-1 flex items-center justify-between text-[10px] text-gray-500">
                  <span>{t('school.settings.receipts.preview.remainingBalance')}</span>
                  <span>75,00 $</span>
                </div>
              ) : null}
            </div>

            <div
              className={`gap-3 ${receipt.showQr ? (receipt.qrPosition === 'right' ? 'flex items-center' : 'flex flex-col items-center text-center') : ''}`}
            >
              <div className="flex-1">
                <p className="text-[9px] font-medium">{receipt.header}</p>
                <p className="mt-1 text-[8px] leading-4 text-gray-500">{receipt.footer}</p>
              </div>
              {receipt.showQr ? (
                <div className="grid size-14 shrink-0 grid-cols-5 gap-0.5 border border-gray-300 bg-white p-1">
                  {Array.from({ length: 25 }, (_, index) => (
                    <span
                      key={index}
                      className={
                        [0, 1, 2, 4, 5, 7, 8, 10, 12, 14, 16, 17, 19, 20, 22, 23, 24].includes(
                          index,
                        )
                          ? 'bg-gray-900'
                          : 'bg-white'
                      }
                    />
                  ))}
                </div>
              ) : null}
            </div>

            <p className="mt-4 text-center font-mono text-[7px] text-gray-400">
              {t('school.settings.receipts.preview.verification')}{' '}
              {receipt.duplicateCopies > 1 ? '1/2' : t('school.settings.receipts.preview.original')}
            </p>
          </div>
        </article>
      </div>
    </div>
  )
}

function ReceiptRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-gray-500">{label}</span>
      <span className={strong ? 'font-semibold' : ''}>{value}</span>
    </div>
  )
}
