import { cx } from '@schoolar/ui/lib/utils'

interface StudentIdentityProps {
  name: string
  matricule: string
  className?: string
  size?: 'sm' | 'md'
}

export function StudentIdentity({ name, matricule, className, size = 'sm' }: StudentIdentityProps) {
  const initials = name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        className={cx(
          'flex shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary ring-1 ring-primary/15',
          size === 'md' ? 'size-11 text-sm' : 'size-8 text-xs',
        )}
      >
        {initials}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium text-fg-title">{name}</span>
        <span className="block truncate text-xs text-fg-muted">
          {matricule}
          {className ? ` · ${className}` : ''}
        </span>
      </span>
    </div>
  )
}
