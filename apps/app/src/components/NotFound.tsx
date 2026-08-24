import { Link } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Heading } from '@schoolar/ui/jk/heading'
import { Text } from '@schoolar/ui/jk/text'

export function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <Heading level={1}>404</Heading>
      <Text intent="muted">The page you are looking for does not exist.</Text>
      <Link to="/">
        <Button intent="primary">Go home</Button>
      </Link>
    </div>
  )
}