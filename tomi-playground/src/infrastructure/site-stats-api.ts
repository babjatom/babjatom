import { parseSiteStats, type SiteRange, type SiteStats } from '@/domain/site-stats'
import { isTrackingOff } from './analytics'

const WORKER_URL = 'https://homepage-stats.tomibabjak.workers.dev'
// The Worker only allows the live site, so local pages go through Vite.
const STATS_URL = import.meta.env.DEV ? '/site-stats' : `${WORKER_URL}/stats`

export const VISITOR_KEY = 'tomi-playground:visitor'

export async function fetchSiteStats(
  range: SiteRange,
  source: string | null,
): Promise<SiteStats> {
  const query = new URLSearchParams(source ? { range, source } : { range })
  const response = await fetch(`${STATS_URL}?${query}`)
  if (!response.ok) throw new Error(`Site stats answered ${response.status}`)
  return parseSiteStats(await response.json())
}

function visitorId(): string {
  const saved = window.localStorage.getItem(VISITOR_KEY)
  if (saved) return saved
  const id = crypto.randomUUID()
  window.localStorage.setItem(VISITOR_KEY, id)
  return id
}

/** `cv` for a link in the CV, or else the host of the page with the link. Empty when there is none. */
function arrivalSource(): string | undefined {
  // A PDF sends no referrer, so the links in the CV carry a mark.
  if (new URLSearchParams(window.location.search).get('utm_source') === 'cv') return 'cv'
  // A reload is not a new arrival.
  const [load] = performance.getEntriesByType?.('navigation') ?? []
  if ((load as PerformanceNavigationTiming | undefined)?.type === 'reload') return undefined
  try {
    const { host } = new URL(document.referrer)
    return host === window.location.host ? undefined : host
  } catch {
    return ''
  }
}

/** Removes the mark, so a bookmark or a copied address does not count as the CV. */
function removeMark() {
  const { pathname, hash } = window.location
  window.history.replaceState(window.history.state, '', `${pathname}${hash}`)
}

let arrived = false

/** Counts one page view on the live site. A lost page view must never show an error. */
export function countPageView(path: string): void {
  if (window.location.hostname !== 'tomibabjak.dev') return
  if (navigator.webdriver) return
  if (isTrackingOff()) {
    window.localStorage.removeItem(VISITOR_KEY)
    return
  }
  const from = arrived ? undefined : arrivalSource()
  arrived = true
  if (from === 'cv') removeMark()
  // Plain text needs no CORS preflight, so one page view is one request.
  void fetch(`${WORKER_URL}/view`, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    body: JSON.stringify({ path, visitor: visitorId(), from }),
  }).catch(() => {})
}
