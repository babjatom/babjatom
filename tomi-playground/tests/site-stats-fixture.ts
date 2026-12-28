import type { SiteRange, SiteStats } from '@/domain/site-stats'

const HOUR = 3600
const TO = Date.UTC(2026, 11, 28, 10) / 1000
const HOURS: Record<string, number> = { '24h': 24, '7d': 168, '30d': 720 }

export function siteStats(range = '7d', source: string | null = null): SiteStats {
  const hours = HOURS[range]!
  return {
    range: range as SiteRange,
    source,
    from: TO - (hours - 1) * HOUR,
    to: TO,
    since: TO - 5000 * HOUR,
    now: source ? { views: 33, visitors: 11 } : { views: 90, visitors: 30 },
    before: { views: 60, visitors: 30 },
    hours: [
      { at: TO - 3 * HOUR, views: 80 },
      { at: TO, views: 10 },
    ],
    countries: [
      { name: 'TH', count: 20 },
      { name: 'CZ', count: 10 },
    ],
    browsers: [
      { name: 'Chrome', count: 24 },
      { name: 'Safari', count: 6 },
    ],
    devices: [
      { name: 'desktop', count: 18 },
      { name: 'phone', count: 12 },
    ],
    sources: [
      { name: 'Direct', count: 15 },
      { name: 'GitHub', count: 10 },
    ],
    pages: [
      { name: '/', count: 60 },
      { name: '/adsb-radar', count: 25 },
      { name: '/made-up', count: 5 },
    ],
  }
}
