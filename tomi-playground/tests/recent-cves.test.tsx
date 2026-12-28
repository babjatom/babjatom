import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { track } from '@/infrastructure/analytics'
import { setMatchMediaMatches } from './setup'

const id = (n: number) => `CVE-2026-${10000 + n}`

/** A higher number is an older CVE. */
const publishedAt = (n: number) =>
  new Date(Date.UTC(2026, 11, 22, 12, -n)).toISOString()

/** Numbers 102 and 103 are only Medium, and most of the new CVEs have no score. */
function scores(n: number) {
  if (n === 1) return [9.8]
  if (n === 102 || n === 103) return [5.3]
  return n > 100 ? [8.1] : []
}

/** Numbers 101 and 201 to 212 affect Next.js. Number 213 only has the same product name. */
function affected(n: number) {
  if (n === 213) return { vendor: 'Someone', product: 'next.js' }
  if (n === 101 || n > 200) return { vendor: 'vercel', product: 'next.js' }
  return { vendor: 'Acme', product: `Widget ${n}` }
}

function record(n: number) {
  return {
    cveMetadata: {
      cveId: id(n),
      state: n === 3 ? 'REJECTED' : 'PUBLISHED',
      // Number 104 is popular, but it is from 2018.
      datePublished: n === 104 ? '2018-05-04T03:00:00.000Z' : publishedAt(n),
    },
    containers: {
      cna: {
        title: `Title ${n}`,
        descriptions: [{ lang: 'en', value: `Description ${n}` }],
        affected: [affected(n)],
        metrics: scores(n).map((baseScore) => ({ cvssV3_1: { baseScore } })),
      },
    },
  }
}

/** CIRCL's ranking: a non-CVE ID, then 12 CVEs numbered from 101, most sighted first. */
function sightingsResponse() {
  return new Response(
    JSON.stringify([
      { vulnerability: 'ghsa-xxxx-yyyy-zzzz', count: 99 },
      ...Array.from({ length: 12 }, (_, index) => ({
        vulnerability: id(101 + index).toLowerCase(),
        count: 50 - index,
      })),
    ]),
  )
}

/** CISA's catalog: number 102 is used in attacks. */
function exploitedResponse() {
  return new Response(JSON.stringify({ vulnerabilities: [{ cveID: id(102) }] }))
}

/** A log with 25 new CVEs, split into small chunks to exercise the stream reader. */
function logResponse() {
  const changes = Array.from({ length: 25 }, (_, index) => ({
    cveId: id(index + 1),
    dateUpdated: publishedAt(index + 1),
  }))
  const log = [
    // The newest batch has more than one page, and its order is not by time.
    { fetchTime: 'a "quoted" } time', new: changes.slice(0, 15).reverse() },
    { fetchTime: 'older', new: changes.slice(15), updated: [{ cveId: 'CVE-2020-9999' }] },
  ]
  const bytes = new TextEncoder().encode(JSON.stringify(log, null, 2))
  return new Response(
    new ReadableStream<Uint8Array>({
      start(controller) {
        for (let i = 0; i < bytes.length; i += 37) {
          controller.enqueue(bytes.slice(i, i + 37))
        }
        controller.close()
      },
    }),
  )
}

const fetchMock = vi.fn<(url: string) => Promise<Response>>()

function serveCves() {
  fetchMock.mockImplementation(async (url) => {
    if (url.endsWith('/deltaLog.json')) return logResponse()
    if (url.includes('/cisagov/kev-data/')) return exploitedResponse()
    if (url.includes('/most_sighted?')) return sightingsResponse()
    if (url.includes('/api/vulnerability/?')) {
      const isNext = new URL(url).searchParams.get('product') === 'next.js'
      const numbers = isNext ? Array.from({ length: 13 }, (_, index) => 213 - index) : []
      return new Response(JSON.stringify(numbers.map(record)))
    }
    const n = Number(/CVE-2026-(\d+)\.json$/.exec(url)?.[1]) - 10000
    return new Response(JSON.stringify(record(n)))
  })
}

async function findColumn(name: string) {
  const column = screen.getByRole('region', { name })
  await within(column).findByRole('list')
  return within(column)
}

function renderApp(path: string) {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('Recent CVEs page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setMatchMediaMatches(false)
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-22T15:00:00Z') })
    fetchMock.mockReset()
    vi.mocked(track).mockClear()
    vi.stubGlobal('fetch', fetchMock)
    serveCves()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  // Scenario: Visitor opens Recent CVEs
  // Scenario: All shows every new CVE
  // Scenario: Each CVE shows the main facts
  // Scenario: Rejected CVEs are left out
  it('opens from the pages menu and lists the newest CVEs with their main facts', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')
    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(within(pagesNav).getByRole('link', { name: 'Recent CVEs' }))

    expect(screen.getByRole('heading', { name: 'Recent CVEs' })).toBeInTheDocument()
    expect(screen.getByText(/public ID for a known security vulnerability/)).toBeInTheDocument()

    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(['Most popular', 'All'])

    const all = await findColumn('All')
    const items = all.getAllByRole('listitem')
    // 10 per page, and number 3 is rejected.
    expect(items).toHaveLength(9)

    expect(items.map((item) => within(item).getByRole('link').textContent)).toEqual(
      [1, 2, 4, 5, 6, 7, 8, 9, 10].map(id),
    )

    const first = within(items[0])
    const link = first.getByRole('link', { name: id(1) })
    expect(link).toHaveAttribute('href', `https://www.cve.org/CVERecord?id=${id(1)}`)
    expect(link).toHaveAttribute('target', '_blank')
    expect(first.getByText('Critical 9.8')).toBeInTheDocument()
    expect(first.getByText('Acme Widget 1')).toBeInTheDocument()
    expect(first.getByText('Description 1')).toBeInTheDocument()
    expect(first.getByText(/22 Dec 2026/)).toBeInTheDocument()
    expect(within(items[1]).getByText('Not scored')).toBeInTheDocument()
    expect(screen.queryByText(id(3))).not.toBeInTheDocument()
  })

  // Scenario: Most popular shows dangerous CVEs that get attention now
  it('ranks dangerous CVEs by sightings in Most popular', async () => {
    renderApp('/cves')
    const popular = await findColumn('Most popular')
    const items = popular.getAllByRole('listitem')
    // 10 per page. Number 103 is neither High nor used in attacks, and 104 is old.
    expect(items).toHaveLength(8)
    expect(popular.queryByText(id(104))).not.toBeInTheDocument()
    expect(popular.queryByText(id(103))).not.toBeInTheDocument()

    expect(within(items[0]).getByRole('link', { name: id(101) })).toBeInTheDocument()
    expect(within(items[0]).getByText(/Seen 50 times in a year/)).toBeInTheDocument()
    expect(within(items[0]).queryByText('Used in attacks')).not.toBeInTheDocument()
    expect(within(items[1]).getByRole('link', { name: id(102) })).toBeInTheDocument()
    expect(within(items[1]).getByText('Used in attacks')).toBeInTheDocument()
    expect(popular.getByText(/CISA reports which ones/)).toBeInTheDocument()
    expect(popular.getByRole('link', { name: 'CIRCL' })).toHaveAttribute(
      'href',
      'https://vulnerability.circl.lu/',
    )

    const [url] = fetchMock.mock.calls.find(([called]) => called.includes('/most_sighted?'))!
    const from = Date.parse(new URL(url).searchParams.get('date_from')!)
    const days = (Date.now() - from) / 86_400_000
    expect(days).toBeGreaterThanOrEqual(365)
    expect(days).toBeLessThan(366)
  })

  it('still ranks CVEs when the list of exploited ones is not available', async () => {
    const serve = fetchMock.getMockImplementation()!
    fetchMock.mockImplementation(async (url) => {
      if (url.includes('/cisagov/')) throw new TypeError('Failed to fetch')
      return serve(url)
    })
    renderApp('/cves')
    const popular = await findColumn('Most popular')
    expect(popular.getByRole('link', { name: id(101) })).toBeInTheDocument()
    expect(popular.queryByText('Used in attacks')).not.toBeInTheDocument()
  })

  // Scenario: Visitor loads older CVEs
  it('adds older CVEs to one column with Show more until none are left', async () => {
    const user = userEvent.setup()
    renderApp('/cves')
    const popular = await findColumn('Most popular')
    const all = await findColumn('All')
    await user.click(popular.getByRole('button', { name: 'Show more' }))
    expect(track).toHaveBeenLastCalledWith('Cve Show More Clicked', {
      column: 'popular',
      technology: 'everything',
    })

    await popular.findByRole('link', { name: id(112) })
    expect(popular.getAllByRole('listitem')).toHaveLength(10)
    expect(popular.queryByRole('button', { name: 'Show more' })).not.toBeInTheDocument()
    expect(all.getAllByRole('listitem')).toHaveLength(9)
  })

  // Scenario: Visitor filters by technology
  it('filters both columns with one row of technology chips', async () => {
    const user = userEvent.setup()
    renderApp('/cves')
    const chips = within(screen.getByRole('group', { name: 'Filter by technology' }))
    const everything = chips.getByRole('button', { name: 'Everything' })
    const next = chips.getByRole('button', { name: 'Next.js' })
    for (const name of ['Go', 'Laravel', 'Docker', 'Windows']) {
      expect(chips.getByRole('button', { name })).toBeInTheDocument()
    }
    expect(everything).toHaveAttribute('aria-pressed', 'true')

    await user.click(everything)
    expect(track).not.toHaveBeenCalledWith('Cve Technology Selected', expect.anything())

    await user.click(next)
    expect(track).toHaveBeenCalledWith('Cve Technology Selected', { technology: 'nextjs' })
    expect(next).toHaveAttribute('aria-pressed', 'true')
    expect(everything).toHaveAttribute('aria-pressed', 'false')
    const popular = await findColumn('Most popular')
    expect(popular.getAllByRole('listitem')).toHaveLength(1)
    expect(popular.getByRole('link', { name: id(101) })).toBeInTheDocument()

    await user.click(popular.getByRole('link', { name: id(101) }))
    expect(track).toHaveBeenCalledWith('Cve Opened', {
      cve_id: id(101),
      column: 'popular',
      technology: 'nextjs',
    })

    const all = await findColumn('All')
    const ids = () =>
      all.getAllByRole('listitem').map((item) => within(item).getByRole('link').textContent)
    expect(ids()).toEqual(Array.from({ length: 10 }, (_, index) => id(201 + index)))
    await user.click(all.getByRole('button', { name: 'Show more' }))
    expect(await all.findByRole('link', { name: id(212) })).toBeInTheDocument()
    expect(all.queryByRole('link', { name: id(213) })).not.toBeInTheDocument()

    // The popular records are already loaded, so the chip does not load them again.
    const loads = fetchMock.mock.calls.filter(([url]) => url.includes(`${id(101)}.json`))
    expect(loads.length).toBeLessThanOrEqual(1)

    await user.click(next)
    expect(everything).toHaveAttribute('aria-pressed', 'true')
    expect(
      await (await findColumn('All')).findByRole('link', { name: id(1) }),
    ).toBeInTheDocument()
  })

  it('loads a record again when GitHub says that there were too many requests', async () => {
    vi.resetModules()
    const { fetchCves } = await import('@/infrastructure/cve-list-api')
    vi.useFakeTimers()
    try {
      fetchMock.mockResolvedValueOnce(new Response('', { status: 429 }))
      const cves = fetchCves([{ id: id(1) }])
      await vi.advanceTimersByTimeAsync(1000)
      expect((await cves).map((cve) => cve.id)).toEqual([id(1)])
    } finally {
      vi.useRealTimers()
    }
  })

  // Scenario: No popular CVE matches the technology
  it('says when no CVE matches the technology', async () => {
    const user = userEvent.setup()
    renderApp('/cves')
    await user.click(screen.getByRole('button', { name: 'Redis' }))
    expect(
      await screen.findByText('No Redis CVE is among the most popular ones of the last year.'),
    ).toBeInTheDocument()
    expect(await screen.findByText('No CVE found for Redis.')).toBeInTheDocument()
  })

  // Scenario: A column cannot load
  it('says when the CVEs did not load and lets the visitor try again', async () => {
    const user = userEvent.setup()
    const serve = fetchMock.getMockImplementation()!
    fetchMock.mockImplementation(async (url) => {
      if (url.endsWith('/deltaLog.json')) throw new TypeError('Failed to fetch')
      return serve(url)
    })
    renderApp('/cves')

    await findColumn('Most popular')
    const all = within(screen.getByRole('region', { name: 'All' }))
    expect(await all.findByRole('alert')).toHaveTextContent('The CVEs did not load')
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(track).toHaveBeenCalledWith('Cve List Failed', {
      column: 'all',
      technology: 'everything',
    })
    serveCves()
    await user.click(all.getByRole('button', { name: 'Try again' }))

    expect(await all.findByRole('link', { name: id(1) })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })
})
