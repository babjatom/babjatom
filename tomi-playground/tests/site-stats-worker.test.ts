// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { localDb } from '../../site-stats-worker/local-db.ts'
import worker, { browserOf, readStats, sourceOf } from '../../site-stats-worker/src/worker.ts'

const CHROME =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
const VISITOR = '0b0f5a3e-7a0c-4a51-9f0e-3a4b1c2d3e4f'
const view = { path: '/cves', visitor: VISITOR, from: 'github.com' }

function post(body: unknown, headers: Record<string, string> = {}) {
  const request = new Request('https://stats.test/view', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  // Node drops these headers from a Request, but the Worker receives them.
  const all = new Headers({ Origin: 'https://tomibabjak.dev', 'User-Agent': CHROME, ...headers })
  Object.defineProperty(request, 'headers', { value: all })
  return Object.assign(request, { cf: { country: 'TH' } })
}

describe('homepage-stats Worker', () => {
  it('saves a page view and puts it in the totals', async () => {
    const { env } = localDb()
    expect((await worker.fetch(post(view), env)).status).toBe(204)
    await worker.fetch(post({ path: '/', visitor: VISITOR }), env)

    const answer = await worker.fetch(new Request('https://stats.test/stats?range=24h'), env)
    expect(answer.headers.get('Access-Control-Allow-Origin')).toBe('https://tomibabjak.dev')
    expect(await answer.json()).toMatchObject({
      now: { views: 2, visitors: 1 },
      countries: [{ name: 'TH', count: 1 }],
      browsers: [{ name: 'Chrome', count: 1 }],
      devices: [{ name: 'desktop', count: 1 }],
      sources: [{ name: 'GitHub', count: 1 }],
      pages: [
        { name: '/', count: 1 },
        { name: '/cves', count: 1 },
      ],
    })
  })

  it('ignores bots, other sites, and wrong data', async () => {
    const { db, env } = localDb()
    const statusOf = async (...args: Parameters<typeof post>) =>
      (await worker.fetch(post(...args), env)).status
    expect(await statusOf(view, { 'User-Agent': 'Googlebot/2.1' })).toBe(204)
    expect(await statusOf(view, { Origin: 'https://example.com' })).toBe(403)
    expect(await statusOf({ ...view, path: '/<b>' })).toBe(400)
    expect(await statusOf({ ...view, visitor: 'me' })).toBe(400)
    expect(await statusOf(null)).toBe(400)
    expect(await statusOf({ ...view, from: 'x'.repeat(600) })).toBe(413)
    const limited = { ...env, LIMITER: { limit: async () => ({ success: false }) } }
    expect((await worker.fetch(post(view), limited)).status).toBe(429)
    expect(db.prepare('SELECT COUNT(*) AS count FROM views').get()).toEqual({ count: 0 })
  })

  it('compares with the same part of the period before', async () => {
    const { db, env } = localDb()
    const now = Date.UTC(2026, 11, 28, 10, 30) / 1000
    const add = (at: number) =>
      db.prepare("INSERT INTO views VALUES (?, '/', 'a', 'TH', 'Chrome', 'phone', NULL)").run(at)
    add(now - 60)
    add(now - 7 * 86400 - 60)
    add(now - 7 * 86400 + 60)
    add(now - 20 * 86400)

    const stats = await readStats(env, '7d', null, now * 1000)
    expect(stats).toMatchObject({
      now: { views: 1 },
      before: { views: 1 },
      since: now - 20 * 86400,
      hours: [{ at: now - 1800, views: 1 }],
    })
  })

  it('keeps all pages of the visitors from one source, and the full list of sources', async () => {
    const { db, env } = localDb()
    const now = Date.UTC(2026, 11, 28, 10, 30) / 1000
    const add = db.prepare("INSERT INTO views VALUES (?, ?, ?, ?, 'Chrome', 'phone', ?)")
    add.run(now - 60, '/', 'a', 'DE', 'My CV')
    add.run(now - 30, '/cves', 'a', 'DE', null)
    add.run(now - 60, '/', 'b', 'TH', 'Direct')

    expect(await readStats(env, '7d', 'My CV', now * 1000)).toMatchObject({
      now: { views: 2, visitors: 1 },
      countries: [{ name: 'DE', count: 1 }],
      pages: [{ name: '/' }, { name: '/cves' }],
      sources: [{ name: 'Direct' }, { name: 'My CV' }],
    })
    const wrong = new Request('https://stats.test/stats?range=7d&source=nobody')
    expect((await worker.fetch(wrong, env)).status).toBe(400)
  })

  it('names browsers and sources, and never repeats an unknown host', () => {
    expect(browserOf(`${CHROME} Edg/140.0`)).toBe('Edge')
    expect(browserOf('Mozilla/5.0 (iPhone) Version/18.0 Mobile/15E148 Safari/604.1')).toBe('Safari')
    expect(sourceOf('l.instagram.com')).toBe('Instagram')
    expect(sourceOf('github.com.evil.test')).toBe('Other sites')
    expect(sourceOf('cv')).toBe('My CV')
    expect(sourceOf('')).toBe('Direct')
    expect(sourceOf(undefined)).toBeNull()
  })
})
