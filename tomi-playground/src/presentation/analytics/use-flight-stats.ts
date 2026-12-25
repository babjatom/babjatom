import { useCallback, useEffect, useRef, useState } from 'react'
import type { DayStats } from '@/domain/flight-stats'
import { fetchDayStats, fetchStatDays } from '@/infrastructure/flight-stats-api'

/** The list of days that have stats, oldest first. */
export function useStatDays() {
  const [days, setDays] = useState<string[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      setDays(await fetchStatDays())
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return { days, status, reload: load }
}

/** Loads the files of the wanted days once and keeps them. */
export function useDayStats(wanted: string[]) {
  const [stats, setStats] = useState<ReadonlyMap<string, DayStats>>(new Map())
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set())
  const requested = useRef(new Set<string>())
  const wantedKey = wanted.join()

  const load = useCallback((days: string[]) => {
    for (const day of days) {
      if (requested.current.has(day)) continue
      requested.current.add(day)
      fetchDayStats(day).then(
        (body) => setStats((current) => new Map(current).set(day, body)),
        () => setFailed((current) => new Set(current).add(day)),
      )
    }
  }, [])

  useEffect(() => {
    if (wantedKey) load(wantedKey.split(','))
  }, [load, wantedKey])

  const retry = useCallback(() => {
    for (const day of failed) requested.current.delete(day)
    setFailed(new Set())
    load([...failed])
  }, [failed, load])

  return {
    stats,
    retry,
    loading: wanted.some((day) => !stats.has(day) && !failed.has(day)),
    failed: wanted.filter((day) => failed.has(day)),
  }
}
