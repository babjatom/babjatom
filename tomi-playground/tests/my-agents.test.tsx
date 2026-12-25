import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '@/App'
import { setMatchMediaMatches } from './setup'

function renderApp(path: string) {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('My agents page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setMatchMediaMatches(false)
  })

  it('opens from the pages menu and lists the roles in order', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')
    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(within(pagesNav).getByRole('link', { name: 'My agents' }))

    expect(
      screen.getByRole('heading', { level: 1, name: 'My agents' }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent),
    ).toEqual(['CTO', 'Graphic designer', 'Software engineer', 'QA engineer'])
    expect(screen.getByText(/last checked in \w+ \d{4}/i)).toBeInTheDocument()
  })

  it.each([
    ['CTO', 'Claude Fable 5.2', 'by Anthropic'],
    ['Graphic designer', 'GPT Image 2.6 Sunburst', 'by OpenAI'],
    ['Software engineer', 'Claude Opus 5.6', 'by Anthropic'],
    ['QA engineer', 'GPT-6.3 Astra', 'by OpenAI'],
  ])('introduces the %s', (role, model, maker) => {
    renderApp('/my-agents')
    const card = screen.getByRole('article', { name: role })
    expect(card.querySelector('svg')).toBeInTheDocument()
    expect(within(card).getByText(model)).toBeInTheDocument()
    expect(within(card).getByText(maker)).toBeInTheDocument()
    expect(
      within(within(card).getByRole('list', { name: 'Tasks' })).getAllByRole('listitem'),
    ).toHaveLength(3)
    const source = within(card).getByRole('link', { name: /^Source:/ })
    expect(source).toHaveAttribute('href', expect.stringMatching(/^https:/))
    expect(source).toHaveAttribute('target', '_blank')
  })
})
