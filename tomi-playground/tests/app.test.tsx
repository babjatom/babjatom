import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { densityToIfsCount } from '@/domain/ifs'
import { findPresetTheme } from '@/domain/presets'
import {
  DEFAULT_MAZE_DENSITY,
  densityToGrid,
  mazeLightSpeedPxPerSec,
  MAZE_LIGHT_SPEED_PX_PER_SEC,
  MAX_MAZE_DENSITY,
} from '@/domain/maze-prefs'
import { track } from '@/infrastructure/analytics'
import { setMatchMediaMatches } from './setup'
import indexHtml from '../index.html?raw'
import favicon from '../public/favicon.svg?raw'

function renderApp(path = '/') {
  window.history.pushState({}, '', path)
  return render(<App />)
}

function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: width,
  })
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    writable: true,
    value: height,
  })
}

describe('babjatom shell navigation', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setMatchMediaMatches(false)
    setViewport(1440, 900)
    vi.mocked(track).mockClear()
  })

  afterEach(() => {
    setViewport(1440, 900)
  })

  // Scenario: Other pages keep the sidebar
  // Scenario: Flood monitor leaves this site
  it('renders Ask Tomi with the sidebar pages nav', () => {
    renderApp('/ask-tomi')
    expect(screen.getByRole('heading', { name: 'Ask Tomi' })).toBeInTheDocument()
    expect(screen.getByLabelText('Question')).toBeInTheDocument()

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
    const adsbLink = within(pagesNav).getByRole('link', { name: 'ADS-B radar' })
    expect(adsbLink).toHaveAttribute('href', '/adsb-radar')
    expect(adsbLink).not.toHaveAttribute('target', '_blank')
    const floodLink = within(pagesNav).getByRole('link', { name: 'Flood monitor' })
    expect(floodLink).toHaveAttribute('href', 'https://flood.tomibabjak.dev/')
    expect(floodLink).toHaveAttribute('target', '_blank')
    expect(floodLink.querySelector('svg')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /random theme/i }),
    ).not.toBeInTheDocument()
    expect(screen.getByTestId('maze-light-background')).toBeInTheDocument()
  })

  // Scenario: Shell shows the TB logo
  it('shows the TB logo in the sidebar brand and as the favicon', () => {
    renderApp('/ask-tomi')
    expect(screen.getByRole('img', { name: 'TB logo' })).toBeInTheDocument()

    expect(indexHtml).toContain('rel="icon" type="image/svg+xml" href="/favicon.svg"')
    expect(indexHtml).toContain('rel="apple-touch-icon" href="/apple-touch-icon.png"')
    expect(favicon).toContain('M170 428 L252 510 L170 592')
  })

  // Scenario: Ambient maze light stays decorative
  it('keeps the ambient maze light behind content and non-interactive', () => {
    renderApp('/ask-tomi')
    const canvas = screen.getByTestId('maze-light-background')
    expect(canvas.tagName).toBe('CANVAS')
    expect(canvas).toHaveAttribute('aria-hidden')
    expect(canvas).toHaveClass('pointer-events-none')
    expect(canvas).toHaveClass('z-0')
  })

  // Scenario: Desktop starts with maximum maze density
  it('starts the ambient maze at maximum density on desktop', () => {
    renderApp('/ask-tomi')
    const canvas = screen.getByTestId('maze-light-background')
    const maxGrid = densityToGrid(MAX_MAZE_DENSITY, 1440, 900)
    expect(DEFAULT_MAZE_DENSITY).toBe(MAX_MAZE_DENSITY)
    expect(canvas).toHaveAttribute('data-maze-cols', String(maxGrid.cols))
    expect(canvas).toHaveAttribute('data-maze-rows', String(maxGrid.rows))
  })

  // Scenario: Ambient maze uses a taller grid on a tall phone
  it('uses a taller maze grid on a tall phone viewport', () => {
    setViewport(390, 844)
    renderApp('/ask-tomi')
    const canvas = screen.getByTestId('maze-light-background')
    const cols = Number(canvas.getAttribute('data-maze-cols'))
    const rows = Number(canvas.getAttribute('data-maze-rows'))
    expect(rows).toBeGreaterThan(cols)
    expect(densityToGrid(DEFAULT_MAZE_DENSITY, 390, 844)).toEqual({
      cols,
      rows,
    })
  })

  // Scenario: Mobile maze is half as dense as the preference
  it('halves maze density on a tall phone viewport', () => {
    setViewport(390, 844)
    renderApp('/ask-tomi')
    const canvas = screen.getByTestId('maze-light-background')
    const expected = densityToGrid(DEFAULT_MAZE_DENSITY, 390, 844)
    expect(canvas).toHaveAttribute('data-maze-cols', String(expected.cols))
    expect(canvas).toHaveAttribute('data-maze-rows', String(expected.rows))

    const fullCols = Math.round(390 / (96 / DEFAULT_MAZE_DENSITY))
    const fullRows = Math.round(844 / (96 / DEFAULT_MAZE_DENSITY))
    expect(expected.cols * expected.rows).toBeLessThan(fullCols * fullRows)
  })

  // Scenario: Ambient maze light uses the same slow speed on mobile and desktop
  it('uses the same ambient maze light speed on a tall phone as on desktop', () => {
    setViewport(390, 844)
    renderApp('/ask-tomi')
    const canvas = screen.getByTestId('maze-light-background')
    expect(canvas).toHaveAttribute(
      'data-maze-light-speed',
      String(MAZE_LIGHT_SPEED_PX_PER_SEC),
    )
    expect(mazeLightSpeedPxPerSec(390)).toBe(mazeLightSpeedPxPerSec(1440))
  })

  // Scenario: Ambient maze regenerates when the viewport is resized
  it('regenerates the maze grid when resized to a tall phone shape', async () => {
    renderApp('/ask-tomi')
    const canvas = screen.getByTestId('maze-light-background')
    const rebuildBefore = canvas.getAttribute('data-maze-rebuild')

    setViewport(390, 844)
    window.dispatchEvent(new Event('resize'))

    await waitFor(() => {
      const cols = Number(canvas.getAttribute('data-maze-cols'))
      const rows = Number(canvas.getAttribute('data-maze-rows'))
      expect(rows).toBeGreaterThan(cols)
      expect(canvas.getAttribute('data-maze-rebuild')).not.toBe(rebuildBefore)
    })
  })

  // Scenario: Ambient maze pauses when the tab is hidden
  it('pauses the ambient maze when the tab is hidden', async () => {
    const ctx = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      fillRect: vi.fn(),
      arc: vi.fn(),
      setLineDash: vi.fn(),
      drawImage: vi.fn(),
      createRadialGradient: vi.fn(() => ({
        addColorStop: vi.fn(),
      })),
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      ctx as unknown as CanvasRenderingContext2D,
    )

    let hidden = false
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => hidden,
    })

    renderApp('/ask-tomi')
    const canvas = screen.getByTestId('maze-light-background')

    await waitFor(() => {
      expect(canvas).toHaveAttribute('data-maze-animating', 'true')
    })

    hidden = true
    document.dispatchEvent(new Event('visibilitychange'))
    await waitFor(() => {
      expect(canvas).toHaveAttribute('data-maze-animating', 'false')
    })

    hidden = false
    document.dispatchEvent(new Event('visibilitychange'))
    await waitFor(() => {
      expect(canvas).toHaveAttribute('data-maze-animating', 'true')
    })
  })

  // Scenario: Ambient IFS stays decorative
  it('keeps the ambient IFS behind content and non-interactive', () => {
    window.localStorage.setItem('tomi-playground:ambient-background', 'ifs')
    renderApp('/ask-tomi')
    const canvas = screen.getByTestId('ifs-background')
    expect(canvas.tagName).toBe('CANVAS')
    expect(canvas).toHaveAttribute('aria-hidden')
    expect(canvas).toHaveClass('pointer-events-none')
    expect(canvas).toHaveClass('z-0')
    expect(screen.queryByTestId('maze-light-background')).not.toBeInTheDocument()
  })

  it('migrates the legacy fern background id to IFS', () => {
    window.localStorage.setItem('tomi-playground:ambient-background', 'fern')
    renderApp('/ask-tomi')
    expect(screen.getByTestId('ifs-background')).toBeInTheDocument()
    expect(screen.queryByTestId('maze-light-background')).not.toBeInTheDocument()
  })

  // Scenario: Mobile pages menu starts collapsed
  it('keeps the pages menu collapsed on mobile viewports', async () => {
    const user = userEvent.setup()
    setMatchMediaMatches(true)
    renderApp('/ask-tomi')

    expect(screen.queryByRole('navigation', { name: /pages/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /toggle sidebar/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /toggle sidebar/i }))
    expect(screen.getByRole('navigation', { name: /pages/i })).toBeInTheDocument()
  })

  // Scenario: Visitor dismisses the mobile menu by tapping outside
  it('dismisses the mobile menu when tapping outside', async () => {
    const user = userEvent.setup()
    setMatchMediaMatches(true)
    renderApp('/ask-tomi')

    await user.click(screen.getByRole('button', { name: /toggle sidebar/i }))
    expect(screen.getByRole('navigation', { name: /pages/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /dismiss menu/i }))
    expect(screen.queryByRole('navigation', { name: /pages/i })).not.toBeInTheDocument()
  })

  it('collapses the menu on mobile when a nav link is clicked', async () => {
    const user = userEvent.setup()
    setMatchMediaMatches(true)
    renderApp('/ask-tomi')

    await user.click(screen.getByRole('button', { name: /toggle sidebar/i }))
    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    expect(pagesNav).toBeInTheDocument()

    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )
    expect(screen.queryByRole('navigation', { name: /pages/i })).not.toBeInTheDocument()
  })

  // Scenario: Visitor opens Theme Playground from the pages menu
  // Scenario: Showcase and visits table are on the page
  it('navigates to the theme playground route', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )
    expect(screen.getByRole('button', { name: 'Primary' })).toBeInTheDocument()
    expect(screen.getByText(/recent visits/i)).toBeInTheDocument()
  })

  // Scenario: Visitor opens Ask Tomi from the pages menu
  it('navigates to Ask Tomi from the pages menu', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )
    expect(
      screen.getByRole('heading', { name: 'Theme Playground' }),
    ).toBeInTheDocument()

    await user.click(within(pagesNav).getByRole('link', { name: 'Ask Tomi' }))

    expect(window.location.pathname).toBe('/ask-tomi')
    expect(screen.getByRole('heading', { name: 'Ask Tomi' })).toBeInTheDocument()
    expect(screen.getByLabelText('Question')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText(
        /ask about tomi’s experience, stack, or approach/i,
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ask' })).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'What’s your tech stack?' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument()
  })

  // Scenario: Legacy Ask Tomi URL opens Ask Tomi
  it('redirects the legacy Ask Tomi URL', () => {
    renderApp('/tomi-ai')

    expect(window.location.pathname).toBe('/ask-tomi')
    expect(screen.getByRole('heading', { name: 'Ask Tomi' })).toBeInTheDocument()
    expect(screen.getByLabelText('Question')).toBeInTheDocument()
  })

  // Scenario: Visitor changes the design style on Theme Playground
  it('switches design styles from Theme Playground and remembers them', async () => {
    const user = userEvent.setup()
    const { unmount } = renderApp('/theme-playground')
    const themeId = document.documentElement.dataset.theme

    const styles = within(screen.getByRole('group', { name: 'Design styles' }))
    const material = styles.getByRole('button', { name: /material/i })
    await user.click(material)
    expect(material).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement.dataset.style).toBe('material')
    expect(document.documentElement.dataset.theme).toBe(themeId)
    expect(track).toHaveBeenCalledWith('Design Style Selected', {
      style_id: 'material',
      source: 'playground',
    })

    unmount()
    delete document.documentElement.dataset.style
    renderApp('/theme-playground')
    expect(document.documentElement.dataset.style).toBe('material')
  })

  // Scenario: Visitor selects a preset theme
  // Scenario: Logo and favicon follow the theme
  it('switches themes from Theme Playground', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )

    await user.click(screen.getByRole('button', { name: /ink night/i }))
    expect(document.documentElement.dataset.theme).toBe('ink-night')
    const inkNight = findPresetTheme('ink-night')!
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')!
    expect(decodeURIComponent(icon.href)).toContain(
      `fill="hsl(${inkNight.tokens.primary})"`,
    )
    expect(window.localStorage.getItem('tomi-playground:theme-id')).toBe(
      'ink-night',
    )
    expect(track).toHaveBeenCalledWith('Theme Selected', {
      theme_id: 'ink-night',
      source: 'preset',
    })
  })

  // Scenario: Visitor generates a random theme
  it('generates a random theme and persists it', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )

    await user.click(screen.getByRole('button', { name: /random theme/i }))
    const themeId = document.documentElement.dataset.theme
    expect(themeId).toMatch(/^random-/)
    expect(window.localStorage.getItem('tomi-playground:theme-id')).toBe(
      themeId,
    )
    expect(
      window.localStorage.getItem('tomi-playground:custom-theme'),
    ).toContain(themeId)
  })

  // Scenario: Visitor selects a font preset
  it('switches fonts from Theme Playground and persists them', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )

    expect(document.documentElement.dataset.font).toBe('exo-2')
    await user.click(screen.getByRole('button', { name: /^classic$/i }))
    expect(document.documentElement.dataset.font).toBe('classic')
    expect(window.localStorage.getItem('tomi-playground:font-id')).toBe(
      'classic',
    )
    expect(track).toHaveBeenCalledWith('Font Selected', { font_id: 'classic' })
  })

  // Scenario: Font choice survives a theme change
  it('keeps the selected font when switching themes', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )

    await user.click(screen.getByRole('button', { name: /^classic$/i }))
    await user.click(screen.getByRole('button', { name: /ink night/i }))

    expect(document.documentElement.dataset.theme).toBe('ink-night')
    expect(document.documentElement.dataset.font).toBe('classic')
  })

  // Scenario: Theme and font controls sit above typography
  // Scenario: Theme Playground shows typography for the active font
  it('shows theme and font controls above typography on Theme Playground', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )

    const controls = screen.getByRole('region', {
      name: /theme and font controls/i,
    })
    const typography = screen.getByRole('region', {
      name: /typography sample for/i,
    })
    expect(controls.compareDocumentPosition(typography)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
    expect(
      screen.getByRole('button', { name: /random theme/i }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^classic$/i }))

    expect(
      screen.getByRole('region', {
        name: /typography sample for classic/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/display heading in classic/i),
    ).toBeInTheDocument()
  })

  // Scenario: Background controls sit above theme and font controls
  // Scenario: Maze settings show when Maze is selected
  // Scenario: Visitor changes maze density and visibility
  // Scenario: Visitor regenerates the maze
  it('shows background controls before themes and settings when Maze is on', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )

    const backgroundControls = screen.getByRole('group', {
      name: /background controls/i,
    })
    const themeControls = screen.getByRole('region', {
      name: /theme and font controls/i,
    })
    expect(backgroundControls.compareDocumentPosition(themeControls)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )

    const options = screen.getByRole('group', { name: /background options/i })
    expect(within(options).getByRole('button', { name: /^maze$/i })).toBeInTheDocument()
    expect(within(options).getByRole('button', { name: /^ifs$/i })).toBeInTheDocument()
    expect(within(options).getByRole('button', { name: /^none$/i })).toBeInTheDocument()
    expect(
      within(options).queryByRole('button', { name: /^fern$/i }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: /background settings/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /^regenerate$/i }),
    ).toBeInTheDocument()

    const canvas = screen.getByTestId('maze-light-background')
    const baseGrid = densityToGrid(DEFAULT_MAZE_DENSITY, 1440, 900)
    expect(canvas).toHaveAttribute('data-maze-cols', String(baseGrid.cols))
    expect(canvas).toHaveAttribute('data-maze-rows', String(baseGrid.rows))
    expect(canvas).toHaveAttribute('data-maze-visibility', '1')
    expect(canvas).toHaveAttribute('data-maze-generation', '0')

    const baseCells = baseGrid.cols * baseGrid.rows
    const density = screen.getByRole('slider', { name: /^density$/i })
    fireEvent.change(density, { target: { value: '2' } })
    fireEvent.pointerUp(density)
    const sparser = densityToGrid(2, 1440, 900)
    expect(canvas).toHaveAttribute('data-maze-cols', String(sparser.cols))
    expect(canvas).toHaveAttribute('data-maze-rows', String(sparser.rows))
    expect(sparser.cols * sparser.rows).toBeLessThan(baseCells)

    const visibility = screen.getByRole('slider', { name: /^visibility$/i })
    fireEvent.change(visibility, { target: { value: '2.5' } })
    fireEvent.pointerUp(visibility)
    expect(canvas).toHaveAttribute('data-maze-visibility', '2.5')

    await user.click(screen.getByRole('button', { name: /^regenerate$/i }))
    expect(canvas).toHaveAttribute('data-maze-generation', '1')
    expect(track).toHaveBeenCalledWith('Background Setting Changed', {
      setting: 'density',
      value: 2,
    })
    expect(track).toHaveBeenCalledWith('Background Setting Changed', {
      setting: 'visibility',
      value: 2.5,
    })
    expect(track).toHaveBeenCalledWith('Background Setting Changed', {
      setting: 'regenerate',
    })
  })

  // Scenario: IFS settings show when IFS is selected
  it('shows IFS background and shared settings when IFS is selected', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )

    await user.click(screen.getByRole('button', { name: /^ifs$/i }))
    expect(track).toHaveBeenCalledWith('Background Setting Changed', {
      setting: 'background',
      value: 'ifs',
    })

    const canvas = screen.getByTestId('ifs-background')
    expect(screen.queryByTestId('maze-light-background')).not.toBeInTheDocument()
    expect(canvas).toHaveAttribute(
      'data-ifs-points',
      String(densityToIfsCount(DEFAULT_MAZE_DENSITY, 1440)),
    )
    expect(canvas).toHaveAttribute('data-ifs-variant', 'barnsley')
    const variants = screen.getByRole('group', { name: /ifs variants/i })
    expect(within(variants).getByRole('button', { name: /^barnsley$/i })).toBeInTheDocument()
    expect(
      within(variants).getByRole('button', { name: /^sierpinski$/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: /background settings/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /^regenerate$/i }),
    ).toBeInTheDocument()
  })

  // Scenario: Visitor switches IFS variant
  // Scenario: IFS variant sticks after reload
  it('switches IFS variants and persists the choice', async () => {
    const user = userEvent.setup()
    const { unmount } = renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )
    await user.click(screen.getByRole('button', { name: /^ifs$/i }))

    await user.click(screen.getByRole('button', { name: /^sierpinski$/i }))
    expect(track).toHaveBeenCalledWith('Background Setting Changed', {
      setting: 'variant',
      value: 'sierpinski',
    })
    expect(screen.getByTestId('ifs-background')).toHaveAttribute(
      'data-ifs-variant',
      'sierpinski',
    )

    unmount()
    renderApp('/ask-tomi')

    expect(screen.getByTestId('ifs-background')).toHaveAttribute(
      'data-ifs-variant',
      'sierpinski',
    )
    const remountNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(remountNav).getByRole('link', { name: 'Theme Playground' }),
    )
    expect(screen.getByRole('button', { name: /^ifs$/i })).toHaveClass(
      /border-primary/,
    )
    expect(screen.getByRole('button', { name: /^sierpinski$/i })).toHaveClass(
      /border-primary/,
    )
  })

  // Scenario: Visitor turns the background off
  it('hides ambient backgrounds when None is selected', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )

    expect(screen.getByTestId('maze-light-background')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^none$/i }))
    expect(track).toHaveBeenCalledWith('Background Setting Changed', {
      setting: 'background',
      value: 'none',
    })

    expect(
      screen.queryByTestId('maze-light-background'),
    ).not.toBeInTheDocument()
    expect(screen.queryByTestId('ifs-background')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('group', { name: /background settings/i }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByText(/no settings for this background/i),
    ).toBeInTheDocument()
  })

  // Scenario: Background and maze preferences stick after reload
  it('persists background and maze prefs across remount', async () => {
    const user = userEvent.setup()
    const { unmount } = renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )

    const density = screen.getByRole('slider', { name: /^density$/i })
    fireEvent.change(density, { target: { value: '1.5' } })
    fireEvent.pointerUp(density)
    const visibility = screen.getByRole('slider', { name: /^visibility$/i })
    fireEvent.change(visibility, { target: { value: '2' } })
    fireEvent.pointerUp(visibility)
    await user.click(screen.getByRole('button', { name: /^none$/i }))

    unmount()
    renderApp('/ask-tomi')

    expect(
      screen.queryByTestId('maze-light-background'),
    ).not.toBeInTheDocument()

    const remountNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(remountNav).getByRole('link', { name: 'Theme Playground' }),
    )

    expect(screen.getByRole('button', { name: /^none$/i })).toHaveClass(
      /border-primary/,
    )
    await user.click(screen.getByRole('button', { name: /^maze$/i }))

    const canvas = screen.getByTestId('maze-light-background')
    const saved = densityToGrid(1.5, 1440, 900)
    const defaultGrid = densityToGrid(DEFAULT_MAZE_DENSITY, 1440, 900)
    expect(saved.cols * saved.rows).toBeLessThan(
      defaultGrid.cols * defaultGrid.rows,
    )
    expect(canvas).toHaveAttribute('data-maze-cols', String(saved.cols))
    expect(canvas).toHaveAttribute('data-maze-rows', String(saved.rows))
    expect(canvas).toHaveAttribute('data-maze-visibility', '2')
    expect(screen.getByRole('slider', { name: /^density$/i })).toHaveValue(
      '1.5',
    )
    expect(screen.getByRole('slider', { name: /^visibility$/i })).toHaveValue(
      '2',
    )
  })
})
