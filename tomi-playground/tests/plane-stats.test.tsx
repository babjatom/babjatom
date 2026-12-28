import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { dayFile } from './flight-stats-fixture'
import { siteStats } from './site-stats-fixture'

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

describe('Plane stats', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (!url.startsWith('/plane-stats/')) return Response.json(siteStats('7d'))
        const name = url.split('/').pop()!.replace('.json', '')
        return Response.json(
          name === 'index' ? { days: Object.keys(VISITS) } : dayFile(name, VISITS[name]!),
        )
      }),
    )
  })

  // Scenario: Visitor finds the plane stats
  // Scenario: Daily part
  // Scenario: Weekly part
  // Scenario: Monthly part
  it('shows the daily, weekly, and monthly sections with the newest period', async () => {
    renderApp('/analytics')

    const daily = await screen.findByRole('region', { name: 'Daily' })
    const weekly = screen.getByRole('region', { name: 'Weekly' })
    const monthly = screen.getByRole('region', { name: 'Monthly' })
    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(['Visitors', 'Planes'])
    const partNames = ['Daily', 'Weekly', 'Monthly']
    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent)
        .filter((name) => partNames.includes(name!)),
    ).toEqual(partNames)

    expect(await within(daily).findByText('+100 from the day before')).toBeInTheDocument()
    expect(within(daily).getByRole('combobox', { name: 'Pick a day' })).toHaveTextContent(
      '24 Dec 2026',
    )
    const charts: [HTMLElement, string[]][] = [
      [daily, ['Hour by hour', 'Plane sizes', 'Aircraft types', 'Top airlines', 'Records']],
      [weekly, ['When it is busy', 'Plane sizes by day', 'Against the week before']],
      [
        monthly,
        [
          'Calendar',
          'Trend',
          'Airlines over the month',
          'Share of plane sizes',
          'Do busy days bring new planes?',
          'How far the receiver hears',
        ],
      ],
    ]
    for (const [part, titles] of charts) {
      for (const name of titles) {
        expect(within(part).getByRole('heading', { name })).toBeInTheDocument()
      }
    }
    expect(within(daily).getByText(/Probably a broken signal/)).toBeInTheDocument()
    expect(within(weekly).getByText('4 of 7')).toBeInTheDocument()
    expect(within(monthly).getByText('Average of 5 days')).toBeInTheDocument()
    expect(within(monthly).getByText('389 km')).toBeInTheDocument()
  })

  // Scenario: Visitor picks another day of plane stats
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

  // Scenario: Visitor reads a chart as a table
  it('shows the numbers of a chart as a table', async () => {
    renderApp('/analytics')
    const daily = await screen.findByRole('region', { name: 'Daily' })
    await within(daily).findByText('+100 from the day before')

    const table = within(daily).getByRole('table', { name: 'Aircraft types', hidden: true })
    expect(
      within(table)
        .getAllByRole('row', { hidden: true })
        .map((row) => row.textContent),
    ).toEqual(['TypeVisits', 'A320470', 'B77W20', 'Unknown10'])
  })

  // Scenario: The plane stats do not load
  it('says when the stats do not load and tries again', async () => {
    const user = userEvent.setup()
    const answer = vi.mocked(fetch).getMockImplementation()!
    let fails = true
    vi.mocked(fetch).mockImplementation((...args) =>
      fails && String(args[0]).startsWith('/plane-stats/')
        ? Promise.reject(new TypeError('Failed to fetch'))
        : answer(...args),
    )
    renderApp('/analytics')

    expect(await screen.findByRole('alert')).toHaveTextContent('plane stats did not load')
    fails = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('region', { name: 'Daily' })).toBeInTheDocument()
  })
})
