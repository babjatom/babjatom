import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { downloadCvPdf } from '@/presentation/ask-tomi/download-cv'
import { TECH_LOGOS } from '@/presentation/resume/tech-logos'
import indexHtml from '../index.html?raw'
import { setMatchMediaMatches } from './setup'

vi.mock('@/presentation/ask-tomi/download-cv', () => ({
  downloadCvPdf: vi.fn(),
}))

function renderApp(path = '/') {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('Resume home page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.mocked(downloadCvPdf).mockClear()
  })

  it('introduces Tomi with contact actions', async () => {
    const user = userEvent.setup()
    renderApp()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Senior Full-stack Engineer' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Tomas Babjak' })).toBeInTheDocument()

    const main = within(screen.getByRole('main'))
    expect(main.getAllByRole('link', { name: 'Book a call' })[0]).toHaveAttribute(
      'href',
      'https://cal.com/tomi-ar8loz/30min',
    )
    expect(main.getByRole('link', { name: 'Ask Tomi' })).toHaveAttribute(
      'href',
      '/ask-tomi',
    )
    expect(main.getAllByRole('link', { name: 'LinkedIn' })).not.toHaveLength(0)
    expect(main.getAllByRole('link', { name: 'GitHub' })).not.toHaveLength(0)
    expect(main.getByRole('link', { name: 'Email' })).toHaveAttribute(
      'href',
      'mailto:babjatom@gmail.com',
    )

    await user.click(main.getByRole('button', { name: 'Download CV' }))
    expect(downloadCvPdf).toHaveBeenCalledWith('fullstack')
  })

  it('shows the pages in a top menu, without sidebar or ambient background', () => {
    renderApp()
    const nav = screen.getByRole('navigation', { name: 'Pages' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual([
      'Resume',
      'Ask Tomi',
      'ADS-B radar',
      'Theme Playground',
      'Analytics',
      'Dos games',
      'Flood monitor',
    ])
    expect(
      screen.queryByRole('button', { name: 'Collapse sidebar' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByTestId('maze-light-background')).not.toBeInTheDocument()
  })

  it('opens the pages menu on a phone', async () => {
    const user = userEvent.setup()
    setMatchMediaMatches(true)
    renderApp()
    expect(
      screen.queryByRole('navigation', { name: 'Pages' }),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /toggle sidebar/i }))
    expect(screen.getByRole('navigation', { name: 'Pages' })).toBeInTheDocument()
  })

  it('names each tool once for screen readers', () => {
    renderApp()
    const carousel = screen.getByRole('region', { name: 'Tech I use' })
    expect(
      within(carousel)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(TECH_LOGOS.map((logo) => logo.name))
  })

  it('lists the projects and opens a description in place', async () => {
    const user = userEvent.setup()
    renderApp()
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent),
    ).toEqual([
      'ADS-B radar',
      'Plots',
      'Elitebrains',
      'PropertyGuru',
      'Rabbit Finance',
    ])

    const plots = screen.getByRole('article', { name: 'Plots' })
    expect(within(plots).getByText('2024–2026')).toBeInTheDocument()
    const details = plots.querySelector('details')!
    expect(details).not.toHaveAttribute('open')
    await user.click(within(plots).getByText('What I did'))
    expect(details).toHaveAttribute('open')
  })

  it('opens the live radar page', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(screen.getByRole('link', { name: 'See it live' }))
    expect(window.location.pathname).toBe('/adsb-radar')
  })

  it('sends unknown addresses to the Resume', () => {
    renderApp('/nope')
    expect(window.location.pathname).toBe('/')
    expect(
      screen.getByRole('heading', { name: 'Senior Full-stack Engineer' }),
    ).toBeInTheDocument()
  })

  it('titles the Resume and Ask Tomi separately', () => {
    expect(indexHtml).toContain(
      '<title>Tomas Babjak, Senior Full-stack Engineer</title>',
    )
    const { unmount } = renderApp()
    expect(document.title).toBe('Tomas Babjak, Senior Full-stack Engineer')
    unmount()
    renderApp('/ask-tomi')
    expect(document.title).toBe('Ask Tomi')
  })
})
