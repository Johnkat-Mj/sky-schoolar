import { Heading } from '@schoolar/ui/jk/heading'
import { Text } from '@schoolar/ui/jk/text'

interface PagePlaceholderProps {
  title: string
  description?: string
  /** Hint to render this placeholder inside a DashPageWrapper shell. */
  dash?: boolean
}

import { DashPageWrapper } from '@schoolar/ui/layouts/dash-page-wrapper'

export function PagePlaceholder({ title, description, dash = false }: PagePlaceholderProps) {
  const inner = (
    <div className="mx-auto max-w-3xl py-16">
      <div className="flex flex-col items-center gap-3 rounded-ui border border-border bg-card p-8 text-center">
        <span aria-hidden className="iconify ph--sparkle size-8 text-primary" />
        <Heading level={1} className="text-2xl font-semibold tracking-tight">
          {title}
        </Heading>
        {description ? (
          <Text elementType="p" intent="muted">
            {description}
          </Text>
        ) : null}
      </div>
    </div>
  )

  if (dash) {
    return <DashPageWrapper>{inner}</DashPageWrapper>
  }
  return inner
}