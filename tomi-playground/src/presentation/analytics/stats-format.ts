import type { CountKey, DayFilter, PlaneSize } from '@/domain/flight-stats'

export type StatsFilters = {
  count: CountKey
  size: PlaneSize | 'all'
  /** Airline code, or "all". */
  airline: string
  days: DayFilter
}

const dayFormat = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' })
  return (day: string) => format.format(new Date(`${day}T00:00:00Z`))
}

export const longDay = dayFormat({
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
export const shortDay = dayFormat({ day: 'numeric', month: 'short' })
export const weekdayName = dayFormat({ weekday: 'short' })
const longMonth = dayFormat({ month: 'long', year: 'numeric' })
export const monthLabel = (month: string) => longMonth(`${month}-01`)

export const number = (value: number) => value.toLocaleString('en-US')

export const hourLabel = (hour: number) => `${String(hour).padStart(2, '0')}:00`

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
})
export const bangkokTime = (seconds: number | null) =>
  seconds === null ? '' : timeFormat.format(new Date(seconds * 1000))

export const COUNT_LABELS: Record<CountKey, string> = {
  visits: 'Visits',
  planes: 'Planes',
}

/** One hue from pale to strong, because plane sizes have an order. */
export const SIZE_COLORS: Record<PlaneSize, string> = {
  light:
    'color-mix(in oklab, hsl(var(--primary)) 45%, hsl(var(--card)))',
  medium: 'hsl(var(--primary))',
  heavy:
    'color-mix(in oklab, hsl(var(--primary)) 45%, hsl(var(--foreground)))',
  unknown:
    'color-mix(in oklab, hsl(var(--muted-foreground)) 55%, hsl(var(--card)))',
}

export const MAIN_COLOR = 'hsl(var(--primary))'
export const QUIET_COLOR =
  'color-mix(in oklab, hsl(var(--muted-foreground)) 60%, hsl(var(--card)))'

/** Heatmap cell color for a share from 0 to 1. */
export const heatColor = (share: number) =>
  `color-mix(in oklab, hsl(var(--primary)) ${Math.round(8 + share * 92)}%, hsl(var(--card)))`

/** Colorblind-safe in this order, one set for light and one for dark cards. */
export const LINE_COLORS = {
  light: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac'],
  dark: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b'],
}
