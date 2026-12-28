/**
 * Counts the page views of tomibabjak.dev and answers with totals.
 * It stores no IP address and no full user agent.
 */

type Statement = {
  bind(...values: unknown[]): Statement
  run(): Promise<unknown>
}

export type Env = {
  DB: {
    prepare(sql: string): Statement
    batch(statements: Statement[]): Promise<{ results: unknown[] }[]>
  }
  LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

const SITE = 'https://tomibabjak.dev'
const HOUR = 3600
const RANGE_HOURS: Record<string, number> = { '24h': 24, '7d': 7 * 24, '30d': 30 * 24 }
const KEEP_SECONDS = 365 * 24 * HOUR
const CACHE_MS = 60_000

const BOTS =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|facebookexternalhit|curl|wget|python|node|axios|go-http/i

export function browserOf(agent: string): string {
  if (/SamsungBrowser/.test(agent)) return 'Samsung Internet'
  if (/Instagram|FBAN|FBAV/.test(agent)) return 'In-app browser'
  if (/Edg(e|A|iOS)?\//.test(agent)) return 'Edge'
  if (/OPR\/|OPiOS/.test(agent)) return 'Opera'
  if (/Firefox|FxiOS/.test(agent)) return 'Firefox'
  if (/Chrome|CriOS/.test(agent)) return 'Chrome'
  if (/Safari/.test(agent)) return 'Safari'
  return 'Other'
}

const deviceOf = (agent: string) =>
  /Mobi|Android|iPhone|iPad/.test(agent) ? 'phone' : 'desktop'

/** Only known sites get a name, so nobody can put their own text on the page. */
const SOURCES: [RegExp, string][] = [
  [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)(facebook\.com|fb\.com)$/, 'Facebook'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'LinkedIn'],
  [/(^|\.)google\.[a-z.]{2,6}$/, 'Google'],
  [/(^|\.)(bing\.com|duckduckgo\.com)$/, 'Other search'],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, 'X'],
]

const SOURCE_NAMES = new Set([...SOURCES.map(([, name]) => name), 'My CV', 'Direct', 'Other sites'])

export function sourceOf(host: unknown): string | null {
  if (typeof host !== 'string') return null
  if (!host) return 'Direct'
  if (host === 'cv') return 'My CV'
  return SOURCES.find(([pattern]) => pattern.test(host))?.[1] ?? 'Other sites'
}

async function saveView(request: Request, env: Env): Promise<Response> {
  if (request.headers.get('Origin') !== SITE) return new Response(null, { status: 403 })
  const agent = request.headers.get('User-Agent') ?? ''
  if (!agent || BOTS.test(agent)) return new Response(null, { status: 204 })

  const body = await request.text()
  if (body.length > 500) return new Response(null, { status: 413 })
  let view: { path?: unknown; visitor?: unknown; from?: unknown } | null
  try {
    view = JSON.parse(body)
  } catch {
    return new Response(null, { status: 400 })
  }
  const path = view?.path
  const visitor = view?.visitor
  if (
    typeof path !== 'string' ||
    !/^\/[a-z0-9/-]{0,60}$/.test(path) ||
    typeof visitor !== 'string' ||
    !/^[0-9a-f-]{36}$/.test(visitor)
  ) {
    return new Response(null, { status: 400 })
  }

  // The IP address is only the key of the one-minute limit. It is not saved.
  const key = request.headers.get('CF-Connecting-IP') ?? visitor
  if (env.LIMITER && !(await env.LIMITER.limit({ key })).success) {
    return new Response(null, { status: 429 })
  }

  const now = Math.floor(Date.now() / 1000)
  const country = (request as { cf?: { country?: string } }).cf?.country ?? 'XX'
  await env.DB.prepare(
    'INSERT INTO views (at, path, visitor, country, browser, device, source) VALUES (?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(now, path, visitor, country, browserOf(agent), deviceOf(agent), sourceOf(view?.from))
    .run()
  if (Math.random() < 0.01) {
    await env.DB.prepare('DELETE FROM views WHERE at < ?').bind(now - KEEP_SECONDS).run()
  }
  return new Response(null, { status: 204 })
}

const TOP = {
  countries: ['country', 'COUNT(DISTINCT visitor)'],
  browsers: ['browser', 'COUNT(DISTINCT visitor)'],
  devices: ['device', 'COUNT(DISTINCT visitor)'],
  sources: ['source', 'COUNT(DISTINCT visitor)'],
  pages: ['path', 'COUNT(*)'],
} as const

/** With a source, all totals except the list of sources cover only visitors who came from it. */
export async function readStats(env: Env, range: string, source: string | null = null, nowMs = Date.now()) {
  const hours = RANGE_HOURS[range]!
  const thisHour = Math.floor(nowMs / 1000 / HOUR) * HOUR
  const from = thisHour - (hours - 1) * HOUR
  // ?1 and ?2 are the start and the end of the period, ?3 is the source.
  const period = 'at >= ?1 AND at < ?2'
  const visits = source
    ? `${period} AND visitor IN (SELECT visitor FROM views WHERE ${period} AND source = ?3)`
    : period
  const end = Math.floor(nowMs / 1000) + 1
  const inPeriod = (sql: string, start = from, stop = end) =>
    source && sql.includes('?3')
      ? env.DB.prepare(sql).bind(start, stop, source)
      : env.DB.prepare(sql).bind(start, stop)
  const totals = 'SELECT COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM views'
  const names = Object.keys(TOP) as (keyof typeof TOP)[]

  // The period before ends at the same point in time, so a part hour compares with a part hour.
  const results = await env.DB.batch([
    inPeriod(`${totals} WHERE ${visits}`),
    inPeriod(`${totals} WHERE ${visits}`, from - hours * HOUR, end - hours * HOUR),
    env.DB.prepare('SELECT MIN(at) AS since FROM views'),
    inPeriod(
      `SELECT at / ${HOUR} * ${HOUR} AS at, COUNT(*) AS views FROM views WHERE ${visits} GROUP BY 1 ORDER BY 1`,
    ),
    ...names.map((name) => {
      const [column, count] = TOP[name]
      const wanted = name === 'sources' ? period : visits
      return inPeriod(
        `SELECT ${column} AS name, ${count} AS count FROM views WHERE ${wanted} AND ${column} IS NOT NULL GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 300`,
      )
    }),
  ])

  const rows = results.map(({ results: found }) => found)
  return {
    range,
    source,
    from,
    to: thisHour,
    since: (rows[2]![0] as { since: number | null }).since,
    now: rows[0]![0],
    before: rows[1]![0],
    hours: rows[3],
    ...Object.fromEntries(names.map((name, index) => [name, rows[4 + index]])),
  }
}

/** One answer per range and source for a minute, so many visitors cost few database reads. */
const cache = new Map<string, { until: number; body: string }>()

async function sendStats(url: URL, env: Env): Promise<Response> {
  const range = url.searchParams.get('range') ?? '7d'
  if (!Object.hasOwn(RANGE_HOURS, range)) return new Response('Unknown range', { status: 400 })
  const source = url.searchParams.get('source')
  if (source !== null && !SOURCE_NAMES.has(source)) {
    return new Response('Unknown source', { status: 400 })
  }
  const key = `${range} ${source}`
  let answer = cache.get(key)
  if (!answer || answer.until < Date.now()) {
    answer = {
      until: Date.now() + CACHE_MS,
      body: JSON.stringify(await readStats(env, range, source)),
    }
    cache.set(key, answer)
  }
  return new Response(answer.body, {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=60',
      'Access-Control-Allow-Origin': SITE,
    },
  })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/view' && request.method === 'POST') return saveView(request, env)
    if (url.pathname === '/stats' && request.method === 'GET') return sendStats(url, env)
    return new Response('Not found', { status: 404 })
  },
}
