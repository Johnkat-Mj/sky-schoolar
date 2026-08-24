/**
 * On a full page load, TanStack Start runs route loaders on the server, where
 * `credentials: 'include'` has no effect: there is no browser cookie jar, so the
 * incoming session cookie must be forwarded explicitly to the API.
 */
export async function forwardedCookieHeader(): Promise<Record<string, string>> {
  if (!import.meta.env.SSR) return {}
  const { getRequestHeader } = await import('@tanstack/react-start/server')
  const cookie = getRequestHeader('cookie')
  return cookie ? { Cookie: cookie } : {}
}
