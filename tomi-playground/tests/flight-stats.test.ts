import { describe, expect, it } from 'vitest'
import {
  airlineChanges,
  daysOfMonth,
  daysOfWeek,
  foldTypes,
  isBadSignal,
  matchesDayFilter,
  parseDayList,
  parseDayStats,
  sizeCounts,
  typeCounts,
  weekOf,
} from '@/domain/flight-stats'
import { dayFile } from './flight-stats-fixture'

const days = [dayFile('2026-12-23', 100), dayFile('2026-12-24', 200)]

describe('flight stats', () => {
  it('starts weeks on Monday and crosses the year', () => {
    expect(weekOf('2027-01-03')).toBe('2026-12-28')
    expect(daysOfWeek('2026-12-28').at(-1)).toBe('2027-01-03')
    expect(daysOfMonth('2028-02')).toHaveLength(29)
  })

  it('splits weekdays and weekends', () => {
    expect(matchesDayFilter('2026-12-25', 'weekdays')).toBe(true)
    expect(matchesDayFilter('2026-12-26', 'weekdays')).toBe(false)
    expect(matchesDayFilter('2026-12-26', 'weekends')).toBe(true)
  })

  it('adds up sizes and types over days', () => {
    expect(sizeCounts(days, 'visits')).toEqual({
      light: 0,
      medium: 240,
      heavy: 40,
      unknown: 20,
    })
    expect(typeCounts(days, 'visits', 'heavy')).toEqual([
      { type: 'B77W', size: 'heavy', count: 40 },
    ])
    expect(foldTypes(typeCounts(days, 'visits'), 1).slice(1)).toEqual([
      { type: 'Other', size: 'heavy', count: 40 },
      { type: 'Other', size: 'unknown', count: 20 },
    ])
  })

  it('compares the daily average of airlines, not the sum', () => {
    expect(
      airlineChanges(days, [dayFile('2026-12-17', 100)], 'visits', 5),
    ).toEqual([
      { code: 'THA', change: 50 },
      { code: 'AIQ', change: 0 },
    ])
  })

  it('reads only valid files and marks impossible records', () => {
    expect(parseDayList({ days: ['2026-12-24', 'x', '2026-12-23'] })).toEqual([
      '2026-12-23',
      '2026-12-24',
    ])
    expect(() => parseDayStats({ error: 'no_stats' })).toThrow()
    expect(isBadSignal('highest', 126600)).toBe(true)
    expect(isBadSignal('farthest', 389)).toBe(false)
  })
})
