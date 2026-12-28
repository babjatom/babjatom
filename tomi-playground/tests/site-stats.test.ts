import { beforeEach, describe, expect, it, vi } from 'vitest'
import { changePercent, topWithOther, viewBars } from '@/domain/site-stats'
import { siteStats } from './site-stats-fixture'

describe('site stats', () => {
  it('has one bar for each hour of the week, also for hours without views', () => {
    const bars = viewBars(siteStats('7d'))
    expect(bars).toHaveLength(168)
    expect(bars.at(-1)!.views).toBe(10)
    expect(bars.at(-2)!.views).toBe(0)
  })

  it('has one bar for each day of the month view and loses no views', () => {
    const bars = viewBars(siteStats('30d'))
    expect([30, 31]).toContain(bars.length)
    expect(bars.reduce((sum, { views }) => sum + views, 0)).toBe(90)
  })

  it('puts small and unknown entries in one Other entry', () => {
    const list = [
      { name: 'Other', count: 9 },
      { name: 'A', count: 5 },
      { name: 'B', count: 3 },
    ]
    expect(topWithOther(list, 1)).toEqual([
      { name: 'A', count: 5 },
      { name: 'Other', count: 12 },
    ])
  })

  it('does not compare when the counter is younger than the period before', () => {
    const stats = siteStats('7d')
    expect(changePercent(stats, 'views')).toBe(50)
    expect(changePercent({ ...stats, since: stats.from - 3600 }, 'views')).toBeNull()
  })
})

describe('page view counter', () => {
  const load = async (hostname: string, search = '') => {
    vi.resetModules()
    vi.stubGlobal('location', { hostname, host: hostname, pathname: '/', hash: '', search })
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null)))
    return import('@/infrastructure/site-stats-api')
  }
  const sent = () =>
    vi.mocked(fetch).mock.calls.map(([, init]) => JSON.parse(String(init!.body)))

  beforeEach(() => {
    window.localStorage.clear()
  })

  it('sends each page with one visitor id, and the source only on arrival', async () => {
    const { countPageView } = await load('tomibabjak.dev')
    countPageView('/')
    countPageView('/cves')

    const [first, second] = sent()
    expect(first).toMatchObject({ path: '/', from: '' })
    expect(second).toEqual({ path: '/cves', visitor: first.visitor })
  })

  // Scenario: Someone opens a site link in the CV
  it('names the CV as the source and removes the mark from the address', async () => {
    const replaceState = vi.spyOn(window.history, 'replaceState')
    const { countPageView } = await load('tomibabjak.dev', '?utm_source=cv')
    countPageView('/')
    expect(sent()[0]).toMatchObject({ path: '/', from: 'cv' })
    expect(replaceState).toHaveBeenCalledWith(window.history.state, '', '/')
  })

  it('does not count a local page', async () => {
    const { countPageView } = await load('localhost')
    countPageView('/')
    expect(fetch).not.toHaveBeenCalled()
  })

  // Scenario: Visitor turns off analytics
  it('does not count a visitor who turned off the switch, and forgets the id', async () => {
    const { countPageView, VISITOR_KEY } = await load('tomibabjak.dev')
    window.localStorage.setItem(VISITOR_KEY, 'old')
    const analytics = await import('@/infrastructure/analytics')
    vi.mocked(analytics.isTrackingOff).mockReturnValueOnce(true)
    countPageView('/')
    expect(fetch).not.toHaveBeenCalled()
    expect(window.localStorage.getItem(VISITOR_KEY)).toBeNull()
  })
})
