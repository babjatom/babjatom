import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { isTrackingOff, setTrackingOff, track } from '@/infrastructure/analytics'
import { setMatchMediaMatches } from './setup'

function renderApp(path = '/') {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('Privacy page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setMatchMediaMatches(false)
    vi.mocked(track).mockClear()
  })

  // Scenario: Privacy is reachable from the shell
  it('links Privacy from the shell and discloses hosting, Ask Tomi, and the profile pixel', async () => {
    const user = userEvent.setup()
    const { container } = renderApp('/ask-tomi')

    const aside = container.querySelector('aside')
    expect(aside).toBeTruthy()
    await user.click(within(aside as HTMLElement).getByRole('link', { name: 'Privacy' }))

    expect(screen.getByRole('heading', { name: 'Privacy' })).toBeInTheDocument()
    expect(
      screen.getByText(/does not use advertising cookies/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Mixpanel product analytics/i),
    ).toHaveTextContent(/parts of the Resume that you see.*opened CVEs.*Dos games play sessions/)
    expect(screen.getByText(/small visit counter/i)).toHaveTextContent(
      /homepage-stats.*does not save your IP address/,
    )
    expect(
      screen.getByText(/the playground is hosted on GitHub Pages/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/theme, design style, font, and background preferences/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/tomi-interview-bot\.tomibabjak\.workers\.dev/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        /questions and answers stay in this browser for about 30 minutes/i,
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Match to your JD sends job-description text/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/does not keep the uploaded file/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/loads the public CVE lists from GitHub/i),
    ).toHaveTextContent('vulnerability.circl.lu')
    expect(
      screen.getByText(/github-visitors-tracking\.tomibabjak\.workers\.dev/i),
    ).toBeInTheDocument()
    expect(track).toHaveBeenCalledWith('Nav Clicked', {
      to: '/privacy',
      source: 'sidebar',
    })
  })

  // Scenario: Privacy is reachable from Ask Tomi
  it('is reachable from Ask Tomi composer disclosure', async () => {
    const user = userEvent.setup()
    const { container } = renderApp('/ask-tomi')

    expect(
      screen.getByText(/don’t send secrets/i),
    ).toBeInTheDocument()

    const main = container.querySelector('main')
    expect(main).toBeTruthy()
    await user.click(within(main as HTMLElement).getByRole('link', { name: 'Privacy' }))
    expect(screen.getByRole('heading', { name: 'Privacy' })).toBeInTheDocument()
    expect(track).toHaveBeenCalledWith('Nav Clicked', {
      to: '/privacy',
      source: 'ask_tomi_composer',
    })
  })

  // Scenario: Visitor turns off analytics
  it('turns analytics off and on for this browser', async () => {
    const user = userEvent.setup()
    const { unmount } = renderApp('/privacy')
    const toggle = () => screen.getByRole('switch', { name: 'Record my visits' })
    expect(toggle()).toBeChecked()

    await user.click(toggle())
    expect(setTrackingOff).toHaveBeenLastCalledWith(true)
    expect(toggle()).not.toBeChecked()

    unmount()
    vi.mocked(isTrackingOff).mockReturnValueOnce(true)
    renderApp('/privacy')
    expect(toggle()).not.toBeChecked()
    await user.click(toggle())
    expect(setTrackingOff).toHaveBeenLastCalledWith(false)
    expect(toggle()).toBeChecked()
  })
})
