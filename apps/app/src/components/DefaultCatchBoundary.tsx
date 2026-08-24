import { Link } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Heading } from '@schoolar/ui/jk/heading'
import { Text } from '@schoolar/ui/jk/text'

export function DefaultCatchBoundary({ error, reset }: ErrorComponentProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <Heading level={1} intent="destructive">
        Something went wrong
      </Heading>
      <Text intent="muted" className="max-w-md">
        {error?.message ?? 'An unexpected error occurred.'}
      </Text>
      <div className="flex gap-4">
        <Button variant="outline" intent="gray" onPress={() => reset()}>
          Try again
        </Button>
        <Link to="/">
          <Button intent="primary">Go home</Button>
        </Link>
      </div>
    </div>
  )
}