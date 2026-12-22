import { useCallback, useEffect, useRef, useState } from 'react'
import type { Cve } from '@/domain/cve'
import { fetchCves, fetchRecentCveIds } from '@/infrastructure/cve-list-api'

const PAGE_SIZE = 20
const MAX_CVES = 200

export function useRecentCves() {
  const [cves, setCves] = useState<Cve[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [hasMore, setHasMore] = useState(false)
  const pendingIds = useRef<string[] | null>(null)
  const request = useRef<AbortController | null>(null)

  const loadMore = useCallback(async () => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setStatus('loading')

    try {
      pendingIds.current ??= await fetchRecentCveIds(MAX_CVES, controller.signal)
      const ids = pendingIds.current
      const page = await fetchCves(ids.slice(0, PAGE_SIZE), controller.signal)
      if (controller.signal.aborted) return
      pendingIds.current = ids.slice(PAGE_SIZE)
      setHasMore(pendingIds.current.length > 0)
      setCves((current) => [...current, ...page])
      setStatus('ready')
    } catch {
      if (!controller.signal.aborted) setStatus('error')
    }
  }, [])

  useEffect(() => {
    void loadMore()
    return () => request.current?.abort()
  }, [loadMore])

  return { cves, status, hasMore, loadMore }
}
