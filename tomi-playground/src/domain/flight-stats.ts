/**
 * Daily plane counts, one file per day, written by the pi-adsb receiver.
 * Only the fields that the Analytics page uses are typed here.
 */

export type PlaneRecord = {
  value: number | null
  unit: string
  callsign: string | null
  icao: string | null
  type: string | null
  ts: number | null
}

export type Counts = { planes: number; visits: number }

export type CountKey = keyof Counts

export type RecordKey =
  | 'highest'
  | 'lowest_in_air'
  | 'fastest'
  | 'farthest'
  | 'closest'

export type DayStats = {
  /** YYYY-MM-DD in Bangkok time. */
  day: string
  totals: Counts & { ufo_visits: number; new_planes: number }
  hours: (Counts & { hour: number })[]
  types: (Counts & { type: string | null; wtc: string | null })[]
  /** The ten airlines with the most visits that day. */
  airlines: (Counts & { code: string })[]
  rare_types: { type: string; planes_ever: number }[]
  records: Partial<Record<RecordKey, PlaneRecord | null>>
  emergencies: {
    callsign: string | null
    icao: string | null
    squawks: string[]
    ts: number | null
  }[]
}

export type PlaneSize = 'light' | 'medium' | 'heavy' | 'unknown'

/** Smallest first, so stacks and legends keep one order. */
export const PLANE_SIZES: { id: PlaneSize; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'medium', label: 'Medium' },
  { id: 'heavy', label: 'Heavy' },
  { id: 'unknown', label: 'Unknown' },
]

const SIZE_BY_WAKE_CLASS: Record<string, PlaneSize> = {
  L: 'light',
  M: 'medium',
  H: 'heavy',
  J: 'heavy',
}

/** No airliner gets past these, so a higher value is a broken signal. */
const HIGHEST_POSSIBLE: Partial<Record<RecordKey, number>> = {
  highest: 60_000,
  fastest: 750,
}

export function isBadSignal(key: RecordKey, value: number): boolean {
  return value > (HIGHEST_POSSIBLE[key] ?? Infinity)
}

export type DayFilter = 'all' | 'weekdays' | 'weekends'

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const DAY_MS = 86_400_000

const toDate = (day: string) => new Date(`${day}T00:00:00Z`)

const listOf = <T>(value: unknown): T[] => (Array.isArray(value) ? value : [])

export function parseDayList(body: unknown): string[] {
  const days = listOf<unknown>((body as { days?: unknown } | null)?.days)
  return days
    .filter((day): day is string => typeof day === 'string' && DAY_PATTERN.test(day))
    .sort()
}

export function parseDayStats(body: unknown): DayStats {
  const file = body as Partial<DayStats> | null
  if (!file?.day || !DAY_PATTERN.test(file.day) || !file.totals) {
    throw new Error('Not a daily stats file')
  }
  return {
    day: file.day,
    totals: file.totals,
    hours: listOf(file.hours),
    types: listOf(file.types),
    airlines: listOf(file.airlines),
    rare_types: listOf(file.rare_types),
    records: file.records ?? {},
    emergencies: listOf(file.emergencies),
  }
}

export function addDays(day: string, count: number): string {
  return new Date(toDate(day).getTime() + count * DAY_MS)
    .toISOString()
    .slice(0, 10)
}

/** 0 is Monday, 6 is Sunday. */
export function weekdayIndex(day: string): number {
  return (toDate(day).getUTCDay() + 6) % 7
}

export const weekOf = (day: string) => addDays(day, -weekdayIndex(day))

export const monthOf = (day: string) => day.slice(0, 7)

export function daysOfWeek(monday: string): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index))
}

export function daysOfMonth(month: string): string[] {
  const [year, number] = month.split('-').map(Number)
  const length = new Date(Date.UTC(year!, number!, 0)).getUTCDate()
  return Array.from({ length }, (_, index) => addDays(`${month}-01`, index))
}

export function matchesDayFilter(day: string, filter: DayFilter): boolean {
  if (filter === 'all') return true
  return weekdayIndex(day) >= 5 === (filter === 'weekends')
}

export function sizeOf(wakeClass: string | null): PlaneSize {
  return SIZE_BY_WAKE_CLASS[wakeClass ?? ''] ?? 'unknown'
}

export function sizeCounts(
  days: DayStats[],
  key: CountKey,
): Record<PlaneSize, number> {
  const counts = { light: 0, medium: 0, heavy: 0, unknown: 0 }
  for (const { types } of days) {
    for (const row of types) counts[sizeOf(row.wtc)] += row[key]
  }
  return counts
}

export type TypeCount = { type: string; size: PlaneSize; count: number }

/** Aircraft types with the most visits (or planes) first. */
export function typeCounts(
  days: DayStats[],
  key: CountKey,
  size: PlaneSize | 'all' = 'all',
): TypeCount[] {
  const byType = new Map<string, TypeCount>()
  for (const { types } of days) {
    for (const row of types) {
      const rowSize = sizeOf(row.wtc)
      if (size !== 'all' && rowSize !== size) continue
      const type = row.type ?? 'Unknown'
      const entry = byType.get(type) ?? { type, size: rowSize, count: 0 }
      entry.count += row[key]
      byType.set(type, entry)
    }
  }
  return [...byType.values()].sort((a, b) => b.count - a.count)
}

/** Keeps the first rows and adds the others up in one "Other" row for each size. */
export function foldTypes(rows: TypeCount[], keep: number): TypeCount[] {
  const other = new Map<PlaneSize, TypeCount>()
  for (const row of rows.slice(keep)) {
    const entry = other.get(row.size) ?? { type: 'Other', size: row.size, count: 0 }
    entry.count += row.count
    other.set(row.size, entry)
  }
  return [...rows.slice(0, keep), ...other.values()]
}

/** Airlines with the most visits (or planes) first. */
export function airlineCounts(
  days: DayStats[],
  key: CountKey,
): { code: string; count: number }[] {
  const byCode = new Map<string, number>()
  for (const { airlines } of days) {
    for (const row of airlines) {
      byCode.set(row.code, (byCode.get(row.code) ?? 0) + row[key])
    }
  }
  return [...byCode]
    .map(([code, count]) => ({ code, count }))
    .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code))
}

/** Change of the daily average between two periods, biggest changes only. */
export function airlineChanges(
  current: DayStats[],
  before: DayStats[],
  key: CountKey,
  keep: number,
): { code: string; change: number }[] {
  if (!current.length || !before.length) return []
  const now = new Map(airlineCounts(current, key).map((r) => [r.code, r.count]))
  const then = new Map(airlineCounts(before, key).map((r) => [r.code, r.count]))
  return [...new Set([...now.keys(), ...then.keys()])]
    .map((code) => ({
      code,
      change: round(
        (now.get(code) ?? 0) / current.length -
          (then.get(code) ?? 0) / before.length,
      ),
    }))
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, keep)
    .sort((a, b) => b.change - a.change)
}

export function total(days: DayStats[], key: keyof DayStats['totals']): number {
  return days.reduce((sum, day) => sum + day.totals[key], 0)
}

export const round = (value: number) => Math.round(value * 10) / 10

export const percent = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0
