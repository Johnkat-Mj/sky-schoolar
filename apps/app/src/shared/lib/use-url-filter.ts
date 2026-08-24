import { useEffect, useState } from 'react'

function readUrlFilter(name: string, fallback: string) {
  return typeof window === 'undefined'
    ? fallback
    : (new URLSearchParams(window.location.search).get(name) ?? fallback)
}

export function useUrlFilter(name: string, fallback = '') {
  const [value, setValue] = useState(() => readUrlFilter(name, fallback))

  useEffect(() => {
    const onPopState = () => setValue(readUrlFilter(name, fallback))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [fallback, name])

  const update = (next: string) => {
    setValue(next)
    const url = new URL(window.location.href)
    if (next && next !== fallback) url.searchParams.set(name, next)
    else url.searchParams.delete(name)
    window.history.replaceState(window.history.state, '', url)
  }

  return [value, update] as const
}
