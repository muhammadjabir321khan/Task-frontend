import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

/**
 * Keeps list state (page, search and filters) in the URL query string so it
 * survives refreshes and works with the browser back button.
 */
export function useListParams<const K extends string>(filterKeys: readonly K[] = []) {
  const [searchParams, setSearchParams] = useSearchParams()

  const keys = filterKeys.join(',')

  const params = useMemo(() => {
    const page = Math.max(1, Number(searchParams.get('page')) || 1)
    const search = searchParams.get('search') ?? ''
    const filters = Object.fromEntries(
      keys.split(',').filter(Boolean).map((key) => [key, searchParams.get(key) ?? '']),
    ) as Record<K, string>
    return { page, search, filters }
  }, [searchParams, keys])

  /** Update one or more params; any change other than "page" resets to page 1. */
  const update = useCallback(
    (changes: Record<string, string | number | null | undefined>) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries(changes)) {
            if (value === null || value === undefined || value === '' || (key === 'page' && Number(value) <= 1)) {
              next.delete(key)
            } else {
              next.set(key, String(value))
            }
          }
          if (!('page' in changes)) next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  return { ...params, update }
}
