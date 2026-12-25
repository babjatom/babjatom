import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { dayFile } from './flight-stats-fixture'

const VISITS: Record<string, number> = {
  '2026-12-24': 500,
  '2026-12-23': 400,
  '2026-12-22': 300,
  '2026-12-21': 200,
  '2026-12-18': 100,
}

function renderApp(path = '/') {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('Analytics page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        const name = url.split('/').pop()!.replace('.json', '')
        return Response.json(
          name === 'index' ? { days: Object.keys(VISITS) } : dayFile(name, VISITS[name]!),
        )
      }),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('is listed after Ask Tomi and Theme Playground', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    const links = within(pagesNav).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      'Resume',
      'Ask Tomi',
      'ADS-B radar',
      'Theme Playground',
      'Analytics',
      'Dos games',
      'Recent CVEs',
      'My agents',
      'Flood monitor',
    ])

    await user.click(within(pagesNav).getByRole('link', { name: 'Analytics' }))

    expect(screen.getByRole('heading', { name: 'Analytics' })).toBeInTheDocument()
  })

  it('shows the daily, weekly, and monthly sections with the newest period', async () => {
    renderApp('/analytics')

    const daily = await screen.findByRole('region', { name: 'Daily' })
    const weekly = screen.getByRole('region', { name: 'Weekly' })
    const monthly = screen.getByRole('region', { name: 'Monthly' })
    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(['Daily', 'Weekly', 'Monthly'])

    expect(await within(daily).findByText('+100 from the day before')).toBeInTheDocument()
    expect(within(daily).getByRole('combobox', { name: 'Pick a day' })).toHaveTextContent(
      '24 Dec 2026',
    )
    expect(within(daily).getByText('Aircraft types')).toBeInTheDocument()
    expect(within(daily).getByText(/Probably a broken signal/)).toBeInTheDocument()
    expect(within(weekly).getByText('4 of 7')).toBeInTheDocument()
    expect(within(weekly).getByText('Against the week before')).toBeInTheDocument()
    expect(within(monthly).getByText('Average of 5 days')).toBeInTheDocument()
    expect(within(monthly).getByText('389 km')).toBeInTheDocument()
  })

  it('changes only the daily section when the visitor goes to the day before', async () => {
    const user = userEvent.setup()
    renderApp('/analytics')
    const daily = await screen.findByRole('region', { name: 'Daily' })
    await within(daily).findByText('+100 from the day before')

    await user.click(within(daily).getByRole('button', { name: 'Previous day' }))

    expect(within(daily).getByRole('combobox', { name: 'Pick a day' })).toHaveTextContent(
      '23 Dec 2026',
    )
    expect(within(daily).getAllByText('400').length).toBeGreaterThan(0)
    expect(
      within(screen.getByRole('region', { name: 'Weekly' })).getByText('4 of 7'),
    ).toBeInTheDocument()
  })

  it('filters the charts by plane size, airline, count, and days', async () => {
    // jsdom has no pointer capture or scrolling, and the select menu calls both.
    Element.prototype.hasPointerCapture = () => false
    Element.prototype.scrollIntoView = () => {}
    const user = userEvent.setup()
    renderApp('/analytics')
    const daily = await screen.findByRole('region', { name: 'Daily' })
    await within(daily).findByText('+100 from the day before')
    const pick = async (filter: RegExp, option: string) => {
      await user.click(screen.getByRole('combobox', { name: filter }))
      await user.click(await screen.findByRole('option', { name: option }))
    }
    const rows = (region: HTMLElement, chart: string) =>
      within(within(region).getByRole('table', { name: chart, hidden: true }))
        .getAllByRole('row', { hidden: true })
        .slice(1)
        .map((row) => row.textContent)
    const monthly = screen.getByRole('region', { name: 'Monthly' })

    expect(rows(daily, 'Aircraft types')).toEqual(['A320470', 'B77W20', 'Unknown10'])
    await pick(/Plane size/, 'Heavy')
    expect(rows(daily, 'Aircraft types')).toEqual(['B77W20'])
    await pick(/Count/, 'Planes')
    expect(rows(daily, 'Aircraft types')).toEqual(['B77W5'])
    await pick(/Airline/, 'AIQ')
    expect(rows(monthly, 'Airlines over the month')[0]).toBe('18 Dec4')
    await pick(/Days/, 'Weekends')
    expect(within(monthly).getByText(/no stats for these days/)).toBeInTheDocument()
  })

  it('says when the stats do not load and tries again', async () => {
    const user = userEvent.setup()
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('Failed to fetch'))
    renderApp('/analytics')

    expect(await screen.findByRole('alert')).toHaveTextContent('did not load')
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('region', { name: 'Daily' })).toBeInTheDocument()
  })
})
