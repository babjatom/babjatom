import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { siteStats } from './site-stats-fixture'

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
        if (url.startsWith('/plane-stats/')) return Response.json({ days: [] })
        const query = new URLSearchParams(url.split('?')[1])
        return Response.json(siteStats(query.get('range')!, query.get('source')))
      }),
    )
  })

  // Scenario: Analytics sits after Ask Tomi and Theme Playground
  // Scenario: Visitor opens Analytics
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

  // Scenario: Visitor opens Analytics
  // Scenario: Visitors section
  it('shows the site numbers of the last 7 days first', async () => {
    renderApp('/analytics')
    const visitors = screen.getByRole('region', { name: 'Visitors' })

    expect(await within(visitors).findByText('+50% from the period before')).toBeInTheDocument()
    expect(within(visitors).getByRole('button', { name: '7 days' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(
      within(visitors).getByRole('img', { name: 'Page views for each hour in the last 7 days' }),
    ).toBeInTheDocument()
    const card = (name: string) => within(visitors).getByRole('group', { name })
    expect(card('Countries')).toHaveTextContent('Thailand20 (67%)')
    expect(card('Browsers')).toHaveTextContent('Chrome24 (80%)')
    expect(card('Browsers')).toHaveTextContent('Phone or tablet 40%')
    expect(card('Top pages')).toHaveTextContent('Resume60ADS-B radar25Other5')
    expect(card('Came from')).toHaveTextContent('Direct15GitHub10')
  })

  // Scenario: Visitor opens the full list of countries
  it('opens and closes the rest of the countries', async () => {
    const user = userEvent.setup()
    const countries = ['TH', 'CZ', 'US', 'SK', 'DE', 'PL', 'JP'].map((name, index) => ({
      name,
      count: 7 - index,
    }))
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ ...siteStats('7d'), countries }))
    renderApp('/analytics')
    const card = await screen.findByRole('group', { name: 'Countries' })
    expect(card).not.toHaveTextContent(/Other|Japan/)

    await user.click(within(card).getByRole('button', { name: '2 more' }))
    expect(card).toHaveTextContent('Poland2 (7%)Japan1 (4%)')
    await user.click(within(card).getByRole('button', { name: 'Show less' }))
    expect(card).not.toHaveTextContent('Japan')
  })

  // Scenario: Visitor picks another period for the site numbers
  it('changes the site numbers to 30 days', async () => {
    const user = userEvent.setup()
    renderApp('/analytics')
    const visitors = screen.getByRole('region', { name: 'Visitors' })
    await user.click(within(visitors).getByRole('button', { name: '30 days' }))

    expect(
      await within(visitors).findByRole('img', {
        name: 'Page views for each day in the last 30 days',
      }),
    ).toBeInTheDocument()
  })

  // Scenario: Visitor looks at one source
  it('shows only the visitors from the picked source, and then all again', async () => {
    const user = userEvent.setup()
    renderApp('/analytics')
    const visitors = screen.getByRole('region', { name: 'Visitors' })
    await user.click(await within(visitors).findByRole('button', { name: /GitHub/ }))

    expect(await within(visitors).findByText('33')).toBeInTheDocument()
    expect(within(visitors).getByRole('button', { name: /^GitHub/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await user.click(
      within(visitors).getByRole('button', { name: 'From GitHub. Show all sources' }),
    )
    expect(await within(visitors).findByText('90')).toBeInTheDocument()
  })

  // Scenario: The site has no visits in the period
  it('says when the site has no visits', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      Response.json({ ...siteStats('7d'), now: { views: 0, visitors: 0 } }),
    )
    renderApp('/analytics')

    expect(await screen.findByText('No visits in the last 7 days.')).toBeInTheDocument()
  })

  // Scenario: The visitor numbers do not load
  it('says when the site numbers do not load and tries again', async () => {
    const user = userEvent.setup()
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('Failed to fetch'))
    renderApp('/analytics')

    expect(await screen.findByRole('alert')).toHaveTextContent('visitor numbers did not load')
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('+50% from the period before')).toBeInTheDocument()
  })
})
