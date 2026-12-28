import { useCallback, useEffect, useState } from 'react'
import type { SiteRange, SiteStats } from '@/domain/site-stats'
import { fetchSiteStats } from '@/infrastructure/site-stats-api'

/** Totals of the range. The old totals stay until the new ones arrive. */
export function useSiteStats(range: SiteRange) {
  const [stats, setStats] = useState<SiteStats>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let stale = false
    fetchSiteStats(range).then(
      (next) => {
        if (stale) return
        setStats(next)
        setFailed(false)
      },
      () => {
        if (!stale) setFailed(true)
      },
    )
    return () => {
      stale = true
    }
  }, [range, attempt])

  const retry = useCallback(() => {
    setFailed(false)
    setAttempt((current) => current + 1)
  }, [])

  return { stats, failed, retry, loading: !failed && stats?.range !== range }
}
