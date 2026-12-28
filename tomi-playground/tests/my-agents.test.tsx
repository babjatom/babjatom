import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '@/App'
import { track } from '@/infrastructure/analytics'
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

  // Scenario: Visitor opens My agents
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
    ).toEqual(['CTO', 'Graphic designer', 'Software engineer', 'QA engineer', 'Junior developers'])
    expect(screen.getByText(/last checked in \w+ \d{4}/i)).toBeInTheDocument()
  })

  // Scenario: Each card introduces one agent
  it.each([
    ['CTO', 'Claude Fable 5.2', 'by Anthropic', ['Claude logo']],
    ['Graphic designer', 'GPT Image 2.6 Sunburst', 'by OpenAI', ['OpenAI logo']],
    ['Software engineer', 'Claude Opus 5.6', 'by Anthropic', ['Claude logo']],
    ['QA engineer', 'GPT-6.3 Astra', 'by OpenAI', ['OpenAI logo']],
    ['Junior developers', 'DeepSeek V4.1 Flash', 'by DeepSeek, running in OpenCode', ['DeepSeek logo', 'OpenCode logo']],
  ])('introduces the %s', (role, model, maker, logos) => {
    renderApp('/my-agents')
    const card = screen.getByRole('article', { name: role })
    expect(
      within(card).getAllByRole('img').map((logo) => logo.getAttribute('aria-label')),
    ).toEqual(logos)
    expect(within(card).getByText(model)).toBeInTheDocument()
    expect(within(card).getByText(maker)).toBeInTheDocument()
    expect(
      within(within(card).getByRole('list', { name: 'Tasks' })).getAllByRole('listitem'),
    ).toHaveLength(3)
    const source = within(card).getByRole('link', { name: /^Source:/ })
    expect(source).toHaveAttribute('href', expect.stringMatching(/^https:/))
    expect(source).toHaveAttribute('target', '_blank')
  })

  it('records which source the visitor opens', async () => {
    const user = userEvent.setup()
    renderApp('/my-agents')
    const card = screen.getByRole('article', { name: 'CTO' })
    await user.click(within(card).getByRole('link', { name: /^Source:/ }))
    expect(track).toHaveBeenLastCalledWith('Agent Source Clicked', { agent_id: 'cto' })
  })
})
