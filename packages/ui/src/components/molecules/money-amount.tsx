import { cx } from '@schoolar/ui/lib/utils'

interface MoneyAmountProps {
  amount: number | string
  currency: 'USD' | 'CDF'
  className?: string
  showCode?: boolean
}

export function MoneyAmount({ amount, currency, className, showCode = false }: MoneyAmountProps) {
  const numericAmount = typeof amount === 'string' ? Number(amount) : amount
  const formatted = new Intl.NumberFormat('fr-CD', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(numericAmount)
  const suffix = showCode ? currency : currency === 'USD' ? '$' : 'FC'

  return (
    <span className={cx('whitespace-nowrap tabular-nums', className)}>
      {formatted} <span className="text-[0.8em] font-medium text-fg-muted">{suffix}</span>
    </span>
  )
}
