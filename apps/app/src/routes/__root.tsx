import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import type { QueryClient } from '@tanstack/react-query'
import type { CSSProperties, ReactNode } from 'react'

import appCss from '~/styles/app.css?url'
import { DefaultCatchBoundary } from '~/components/DefaultCatchBoundary'
import { NotFound } from '~/components/NotFound'
import { I18nProvider } from '~/i18n'
import { loadInitialI18n } from '~/i18n/server'
import {
  radiusTokens,
  ThemeProvider,
  type ColorMode,
  type PaletteId,
  type RadiusScale,
} from '~/lib/theme-context'

type RadiusStyle = CSSProperties & {
  '--radius': string
  '--ui-radius': string
  '--card-radius': string
  '--checkbox-radius': string
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: () => loadInitialI18n(),
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Sky Schoolar' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  errorComponent: props => (
    <RootDocument>
      <DefaultCatchBoundary {...props} />
    </RootDocument>
  ),
  notFoundComponent: () => <NotFound />,
  component: RootComponent,
})

function RootComponent() {
  const i18n = Route.useLoaderData()

  return (
    <RootDocument
      locale={i18n.locale}
      mode={i18n.theme.mode}
      palette={i18n.theme.palette}
      radius={i18n.theme.radius}
    >
      <ThemeProvider
        initialMode={i18n.theme.mode}
        initialPalette={i18n.theme.palette}
        initialRadius={i18n.theme.radius}
      >
        <I18nProvider initialLocale={i18n.locale} initialMessages={i18n.messages}>
          <Outlet />
        </I18nProvider>
      </ThemeProvider>
    </RootDocument>
  )
}

function RootDocument({
  children,
  locale = 'fr',
  mode = 'light',
  palette = 'default',
  radius = 'soft',
}: {
  children: ReactNode
  locale?: string
  mode?: ColorMode
  palette?: PaletteId
  radius?: RadiusScale
}) {
  const tokens = radiusTokens[radius]
  const htmlClassName = `bg-gray-50 dark:bg-gray-900${mode === 'dark' ? ' dark' : ''}`
  const radiusStyle: RadiusStyle = {
    '--radius': tokens.radius,
    '--ui-radius': tokens.uiRadius,
    '--card-radius': tokens.cardRadius,
    '--checkbox-radius': tokens.checkboxRadius,
  }

  return (
    <html
      lang={locale}
      className={htmlClassName}
      data-palette={palette}
      data-radius={radius}
      style={radiusStyle}
    >
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-gray-50 dark:bg-gray-900 text-fg">
        {children}
        {import.meta.env.DEV ? (
          <TanStackDevtools
            plugins={[
              {
                name: 'TanStack Query',
                render: <ReactQueryDevtools />,
              },
              {
                name: 'TanStack Router',
                render: <TanStackRouterDevtools />,
              },
            ]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  )
}
