import { act, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import { I18nProvider } from '~/i18n/provider'

const reactTestEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT: boolean
}
reactTestEnvironment.IS_REACT_ACT_ENVIRONMENT = true

export async function renderWithQuery(element: ReactElement) {
  const container = document.createElement('div')
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  })
  const root = createRoot(container)
  document.body.append(container)

  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <I18nProvider initialLocale="fr">{element}</I18nProvider>
      </QueryClientProvider>,
    )
  })

  return {
    container,
    queryClient,
    unmount: async () => {
      await act(async () => root.unmount())
      queryClient.clear()
      container.remove()
    },
  }
}

export async function waitFor(assertion: () => void, timeout = 2_000) {
  const deadline = Date.now() + timeout
  let lastError: unknown

  while (Date.now() < deadline) {
    try {
      assertion()
      return
    } catch (error) {
      lastError = error
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 10))
      })
    }
  }

  throw lastError
}

export async function changeInput(input: HTMLInputElement, value: string) {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')

  await act(async () => {
    descriptor?.set?.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

export async function press(element: HTMLElement) {
  await act(async () => element.click())
}
