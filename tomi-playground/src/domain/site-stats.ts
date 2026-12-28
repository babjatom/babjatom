/** Totals of the visits to this site, from the homepage-stats Worker. */

export const SITE_RANGES = [
  { id: '24h', label: '24 hours' },
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
] as const

export type SiteRange = (typeof SITE_RANGES)[number]['id']

export type NamedCount = { name: string; count: number }
export type Totals = { views: number; visitors: number }

export type SiteStats = {
  range: SiteRange
  /** The totals cover only visitors from this source, or all when null. */
  source: string | null
  /** Start of the first and of the last hour, Unix time in seconds. */
  from: number
  to: number
  /** Time of the first page view ever, or null when there is none. */
  since: number | null
  now: Totals
  before: Totals
  /** Only hours that have page views. */
  hours: { at: number; views: number }[]
  countries: NamedCount[]
  browsers: NamedCount[]
  devices: NamedCount[]
  sources: NamedCount[]
  pages: NamedCount[]
}

const HOUR = 3600

export function parseSiteStats(body: unknown): SiteStats {
  const stats = body as SiteStats
  const lists = [
    stats?.hours,
    stats?.countries,
    stats?.browsers,
    stats?.devices,
    stats?.sources,
    stats?.pages,
  ]
  if (!lists.every(Array.isArray) || typeof stats.now?.views !== 'number') {
    throw new Error('Unexpected site stats')
  }
  return stats
}

/** One bar for each hour, or for each local day in the 30-day view. */
export function viewBars(stats: SiteStats): { at: number; views: number }[] {
  const views = new Map(stats.hours.map((hour) => [hour.at, hour.views]))
  const bars: { at: number; views: number }[] = []
  let lastDay = ''
  for (let at = stats.from; at <= stats.to; at += HOUR) {
    const count = views.get(at) ?? 0
    const day = new Date(at * 1000).toDateString()
    if (stats.range === '30d' && day === lastDay) bars.at(-1)!.views += count
    else bars.push({ at, views: count })
    lastDay = day
  }
  return bars
}

/** The largest entries. The rest becomes one "Other" entry at the end. */
export function topWithOther(list: NamedCount[], size: number): NamedCount[] {
  const named = list.filter(({ name }) => name !== 'Other').sort((a, b) => b.count - a.count)
  const top = named.slice(0, size)
  const rest =
    list.reduce((sum, { count }) => sum + count, 0) -
    top.reduce((sum, { count }) => sum + count, 0)
  return rest ? [...top, { name: 'Other', count: rest }] : top
}

/** Change in percent, or null when the counter did not run for the full period before. */
export function changePercent(stats: SiteStats, key: keyof Totals): number | null {
  const periodStart = stats.from - (stats.to - stats.from + HOUR)
  if (stats.since === null || stats.since > periodStart || !stats.before[key]) return null
  return Math.round((stats.now[key] / stats.before[key] - 1) * 100)
}
