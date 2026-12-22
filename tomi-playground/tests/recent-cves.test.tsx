import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { setMatchMediaMatches } from './setup'

const id = (n: number) => `CVE-2026-${10000 + n}`

function record(n: number) {
  return {
    cveMetadata: {
      cveId: id(n),
      state: n === 3 ? 'REJECTED' : 'PUBLISHED',
      datePublished: new Date(Date.UTC(2026, 11, 22, 12, -n)).toISOString(),
    },
    containers: {
      cna: {
        title: `Title ${n}`,
        descriptions: [{ lang: 'en', value: `Description ${n}` }],
        affected: [{ vendor: 'Acme', product: `Widget ${n}` }],
        metrics: n === 1 ? [{ cvssV3_1: { baseScore: 9.8 } }] : [],
      },
    },
  }
}

/** A log with 25 new CVEs, split into small chunks to exercise the stream reader. */
function logResponse() {
  const log = Array.from({ length: 25 }, (_, index) => ({
    fetchTime: 'a "quoted" } time',
    new: [{ cveId: id(index + 1) }],
    updated: [{ cveId: 'CVE-2020-9999' }],
  }))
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
    const n = Number(/CVE-2026-(\d+)\.json$/.exec(url)?.[1]) - 10000
    return new Response(JSON.stringify(record(n)))
  })
}

function renderApp(path: string) {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('Recent CVEs page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setMatchMediaMatches(false)
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    serveCves()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens from the pages menu and lists the newest CVEs with their main facts', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')
    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(within(pagesNav).getByRole('link', { name: 'Recent CVEs' }))

    expect(screen.getByRole('heading', { name: 'Recent CVEs' })).toBeInTheDocument()
    expect(screen.getByText(/public ID for a known security vulnerability/)).toBeInTheDocument()

    const list = await screen.findByRole('list', { name: 'Recent CVEs' })
    const items = within(list).getAllByRole('listitem')
    // 20 per page, and number 3 is rejected.
    expect(items).toHaveLength(19)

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

  it('adds older CVEs with Show more until none are left', async () => {
    const user = userEvent.setup()
    renderApp('/cves')
    await user.click(await screen.findByRole('button', { name: 'Show more' }))

    await screen.findByRole('link', { name: id(25) })
    const items = within(screen.getByRole('list', { name: 'Recent CVEs' })).getAllByRole('listitem')
    expect(items).toHaveLength(24)
    expect(within(items[0]).getByRole('link', { name: id(1) })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Show more' })).not.toBeInTheDocument()
  })

  it('says when the CVEs did not load and lets the visitor try again', async () => {
    const user = userEvent.setup()
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    renderApp('/cves')

    expect(await screen.findByRole('alert')).toHaveTextContent('The CVEs did not load')
    serveCves()
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('link', { name: id(1) })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })
})
