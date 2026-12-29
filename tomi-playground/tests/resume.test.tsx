import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { askTomiChat } from '@/infrastructure/tomi-chat-api'
import { track } from '@/infrastructure/analytics'
import { downloadCvPdf } from '@/presentation/ask-tomi/download-cv'
import { TECH_LOGOS } from '@/presentation/resume/tech-logos'
import indexHtml from '../index.html?raw'

vi.mock('@/presentation/ask-tomi/download-cv', () => ({
  downloadCvPdf: vi.fn(),
}))

vi.mock('@/infrastructure/tomi-chat-api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/infrastructure/tomi-chat-api')>()),
  askTomiChat: vi.fn(),
}))

function renderApp(path = '/') {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('Resume home page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    vi.mocked(askTomiChat).mockReset()
    vi.mocked(downloadCvPdf).mockClear()
  })

  // Scenario: Visitor sees the introduction
  it('introduces Tomi with contact links and the resume download', async () => {
    const user = userEvent.setup()
    renderApp()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Senior Full-stack Engineer' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Tomas Babjak' })).toBeInTheDocument()

    const main = within(screen.getByRole('main'))
    expect(main.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/babyak',
    )
    expect(main.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/babjatom',
    )
    expect(main.getByRole('link', { name: 'email' })).toHaveAttribute(
      'href',
      'mailto:babjatom@gmail.com',
    )
    expect(main.getByRole('link', { name: 'book a call' })).toHaveAttribute(
      'href',
      'https://cal.com/tomi-ar8loz/30min',
    )

    await user.click(
      main.getByRole('button', { name: 'Download complete resume' }),
    )
    expect(downloadCvPdf).toHaveBeenCalledWith('fullstack')
  })

  // Scenario: Home is the Resume with the pages in a hamburger menu
  it('keeps the pages in a hamburger menu, without sidebar or background', async () => {
    const user = userEvent.setup()
    renderApp()
    expect(
      screen.queryByRole('navigation', { name: 'Pages' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByTestId('maze-light-background')).not.toBeInTheDocument()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(
      screen.getAllByRole('menuitem').map((item) => item.textContent),
    ).toEqual([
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
    await user.click(screen.getByRole('menuitem', { name: 'Analytics' }))
    expect(window.location.pathname).toBe('/analytics')
  })

  // Scenario: Visitor changes the theme with the dice
  it('switches to a random theme with the dice', async () => {
    const user = userEvent.setup()
    renderApp()
    const dice = screen.getByRole('button', { name: 'Random theme' })
    const radius = () =>
      document.documentElement.style.getPropertyValue('--radius')
    for (let roll = 0; roll < 5; roll += 1) {
      const before = radius()
      await user.click(dice)
      expect(radius()).not.toBe(before)
    }
    expect(document.documentElement.dataset.theme).toMatch(/^random-/)
  })

  // Scenario: Visitor changes the design style on the home page
  // Scenario: Design style survives the dice
  it('switches the design style from the header and keeps it with the dice', async () => {
    const user = userEvent.setup()
    renderApp()
    expect(document.documentElement.dataset.style).toBe('original')

    await user.click(screen.getByRole('button', { name: 'Design style' }))
    expect(
      screen.getAllByRole('menuitemradio').map((item) => item.textContent),
    ).toEqual(['Original', 'Glass', 'Material', 'Soft UI'])
    await user.click(screen.getByRole('menuitemradio', { name: 'Glass' }))
    expect(document.documentElement.dataset.style).toBe('glass')

    await user.click(screen.getByRole('button', { name: 'Random theme' }))
    expect(document.documentElement.dataset.theme).toMatch(/^random-/)
    expect(document.documentElement.dataset.style).toBe('glass')
  })

  // Scenario: Visitor opens the contact panel
  it('opens and closes the contact panel', async () => {
    const user = userEvent.setup()
    renderApp()
    const pill = screen.getByRole('button', { name: 'Book a call or ask me' })
    expect(screen.queryByRole('region', { name: 'Contact Tomi' })).toBeNull()
    expect(pill.childElementCount).toBe(0)

    vi.mocked(track).mockClear()
    await user.click(pill)
    expect(pill.querySelector('svg')).not.toBeNull()
    expect(track).toHaveBeenCalledWith('Contact Panel Opened', {})
    const panel = within(screen.getByRole('region', { name: 'Contact Tomi' }))
    expect(panel.getByRole('link', { name: 'Book a call' })).toBeInTheDocument()
    expect(panel.getByRole('link', { name: 'Email me' })).toBeInTheDocument()
    expect(panel.getByLabelText('Ask me anything')).toBeInTheDocument()

    await user.click(pill)
    expect(screen.queryByRole('region', { name: 'Contact Tomi' })).toBeNull()
    expect(
      vi.mocked(track).mock.calls.filter(([event]) => event === 'Contact Panel Opened'),
    ).toHaveLength(1)

    await user.click(pill)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('region', { name: 'Contact Tomi' })).toBeNull()

    await user.click(pill)
    await user.click(screen.getByRole('heading', { level: 1 }))
    expect(screen.queryByRole('region', { name: 'Contact Tomi' })).toBeNull()
  })

  it('records which contact link was used, and where', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(screen.getByRole('button', { name: 'Book a call or ask me' }))
    for (const [name, link, source] of [
      ['LinkedIn', 'linkedin', 'intro'],
      ['email', 'email', 'about'],
      ['book a call', 'book_call', 'about'],
      ['Email me', 'email', 'contact_panel'],
      ['Book a call', 'book_call', 'contact_panel'],
    ] as const) {
      const pill = screen.getByRole('button', { name: 'Book a call or ask me' })
      if (pill.getAttribute('aria-expanded') === 'false') await user.click(pill)
      await user.click(screen.getByRole('link', { name }))
      expect(track).toHaveBeenLastCalledWith('Resume Link Clicked', { link, source })
    }
  })

  // Scenario: Visitor asks from the contact panel
  it('sends a question from the panel and shows the answer on Ask Tomi', async () => {
    const user = userEvent.setup()
    vi.mocked(askTomiChat).mockResolvedValue('Mostly React and Go.')
    renderApp()
    await user.click(screen.getByRole('button', { name: 'Book a call or ask me' }))
    const input = screen.getByLabelText('Ask me anything')

    await user.type(input, '   ')
    expect(screen.queryByRole('button', { name: 'Tomi AI' })).toBeNull()
    await user.type(input, 'What do you use?')
    await user.click(screen.getByRole('button', { name: 'Tomi AI' }))

    expect(window.location.pathname).toBe('/ask-tomi')
    expect(askTomiChat).toHaveBeenCalledTimes(1)
    expect(vi.mocked(askTomiChat).mock.calls[0]![0]).toBe('What do you use?')
    const conversation = screen.getByRole('region', { name: /conversation/i })
    expect(within(conversation).getByText('What do you use?')).toBeInTheDocument()
    expect(
      await within(conversation).findByText('Mostly React and Go.', undefined, {
        timeout: 4000,
      }),
    ).toBeInTheDocument()
  })

  // Scenario: Visitor sees the tech carousel
  it('names each tool once for screen readers', () => {
    renderApp()
    const carousel = screen.getByRole('region', { name: 'Tech I use' })
    expect(
      within(carousel)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(TECH_LOGOS.map((logo) => logo.name))
  })

  // Scenario: Visitor sees the projects
  // Scenario: Visitor sees the Plots and PropertyGuru apps
  // Scenario: Visitor opens a project description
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
      'Rabbit Care',
    ])

    const plots = screen.getByRole('article', { name: 'Plots' })
    expect(within(plots).getByText('2024–2026')).toBeInTheDocument()
    expect(
      within(plots)
        .getAllByRole('img')
        .map((image) => image.getAttribute('alt')),
    ).toEqual([
      'Plots app: map of events nearby',
      'Plots app: creating an event',
      'Plots app: event page with tickets',
    ])
    expect(
      within(screen.getByRole('article', { name: 'PropertyGuru' }))
        .getAllByRole('img')
        .map((image) => image.getAttribute('alt')),
    ).toEqual([
      'PropertyGuru app: property listings',
      'PropertyGuru app: search with nearby places',
      'PropertyGuru app: tracking a home’s value',
    ])
    const details = plots.querySelector('details')!
    expect(details).not.toHaveAttribute('open')
    await user.click(within(plots).getByText('What I did'))
    expect(details).toHaveAttribute('open')
  })

  // Scenario: Visitor sees the live radar on its project card
  it('shows the live radar on the ADS-B card', () => {
    renderApp()
    const radar = screen.getByTitle('Live ADS-B radar')
    expect(radar).toHaveAttribute('src', 'https://adsb.tomibabjak.dev')
    expect(radar).toHaveClass('pointer-events-none')
  })

  // Scenario: Visitor sees the Elitebrains and Rabbit Care websites
  it.each([
    ['Elitebrains', 'Elitebrains website: home page'],
    [
      'Rabbit Care',
      'Rabbit Care website: home page',
    ],
  ])('shows the website home page on %s', (name, alt) => {
    renderApp()
    const project = within(screen.getByRole('article', { name }))
    expect(project.getByRole('img')).toHaveAttribute('alt', alt)
  })

  // Scenario: Visitor opens a product from its project
  it.each([
    [
      'plots',
      'Plots',
      'Open Plots on the App Store in a new tab',
      'View on the App Store: Plots',
      'https://apps.apple.com/us/app/plots-host-find-events/id1633178565',
      'app_store',
    ],
    [
      'elitebrains',
      'Elitebrains',
      'Open Elitebrains website in a new tab',
      'Visit the website: Elitebrains',
      'https://www.elitebrains.com/',
      'website',
    ],
    [
      'rabbit',
      'Rabbit Care',
      'Open Rabbit Care website in a new tab',
      'Visit the website: Rabbit Care',
      'https://rabbitcare.com/en',
      'website',
    ],
    [
      'propertyguru',
      'PropertyGuru',
      'Open PropertyGuru on the App Store in a new tab',
      'View on the App Store: PropertyGuru',
      'https://apps.apple.com/sg/app/propertyguru-singapore/id482524585',
      'app_store',
    ],
  ])('links %s to its public page', async (id, name, picture, text, href, destination) => {
    const user = userEvent.setup()
    renderApp()
    const project = within(screen.getByRole('article', { name }))
    for (const [label, source] of [
      [picture, 'picture'],
      [text, 'text'],
    ] as const) {
      const link = project.getByRole('link', { name: label })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noreferrer')
      await user.click(link)
      expect(track).toHaveBeenCalledWith('Resume Project Link Clicked', {
        project_id: id,
        destination,
        source,
      })
    }
  })

  // Scenario: Visitor opens the live radar over the home page
  it.each(['Open the live radar', 'Open the radar'])(
    'opens the usable radar over the page from "%s" and closes it',
    async (name) => {
      const user = userEvent.setup()
      renderApp()
      await user.click(screen.getByRole('button', { name }))

      const overlay = within(screen.getByRole('dialog', { name: 'Live ADS-B radar' }))
      const map = overlay.getByTitle('Live ADS-B radar map')
      expect(map).toHaveAttribute('src', 'https://adsb.tomibabjak.dev')
      expect(map).not.toHaveClass('pointer-events-none')
      expect(window.location.pathname).toBe('/')

      await user.click(overlay.getByRole('button', { name: 'Close the radar' }))
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(window.location.pathname).toBe('/')
    },
  )

  // Scenario: Visitor opens the live radar over the home page
  it('closes the radar with Escape and with Back', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(screen.getByRole('button', { name: 'Open the radar' }))
    // Focus in the map's iframe would keep Escape from the page.
    expect(screen.getByRole('button', { name: 'Close the radar' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Open the radar' })).toHaveFocus(),
    )

    await user.click(screen.getByRole('button', { name: 'Open the radar' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    act(() => window.history.back())
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(window.location.pathname).toBe('/')
  })

  // Scenario: Unknown address opens the Resume
  it('sends unknown addresses to the Resume', () => {
    renderApp('/nope')
    expect(window.location.pathname).toBe('/')
    expect(
      screen.getByRole('heading', { name: 'Senior Full-stack Engineer' }),
    ).toBeInTheDocument()
  })

  // Scenario: Shared links describe the page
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
