import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { track } from '@/infrastructure/analytics'
import { TOMI_CHAT_HISTORY_KEY } from '@/infrastructure/tomi-chat-history'
import {
  TOMI_CHAT_SESSION_KEY,
  TOMI_CHAT_URL,
} from '@/infrastructure/tomi-chat-api'
import { TOMI_OWN_CAL_URL } from '@/infrastructure/tomi-schedule-api'
import { downloadCvPdf } from '@/presentation/ask-tomi/download-cv'
import { openMatchedCvPreview } from '@/presentation/ask-tomi/print-matched-cv'
import { JdParseError, parseJdFile } from '@/infrastructure/parse-jd-file'
import { TOMI_CV_MATCH_URL } from '@/infrastructure/tomi-cv-match-api'

vi.mock('@/presentation/ask-tomi/download-cv', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/presentation/ask-tomi/download-cv')>()
  return {
    ...actual,
    downloadCvPdf: vi.fn(),
  }
})

vi.mock('@/presentation/ask-tomi/print-matched-cv', () => ({
  openMatchedCvPreview: vi.fn(() => true),
  matchedCvHtml: vi.fn(),
}))

vi.mock('@/infrastructure/parse-jd-file', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/infrastructure/parse-jd-file')>()
  return {
    ...actual,
    parseJdFile: vi.fn(),
  }
})

const MATCHED_CV = {
  headline: 'Senior Frontend Engineer · Prague, Czechia',
  summary:
    "I'm a software engineer who ships and designs frontend software, from small fixes to complex production systems.",
  skills: [{ group: 'Frontend', items: 'React, Next.js, TypeScript' }],
  jobs: [
    {
      id: 'plots',
      title: 'Fullstack Engineer · Plots Inc',
      when: '2024–2026',
      location: 'Los Angeles',
      stack: 'React',
      bullets: ['Built public pages in React.'],
    },
  ],
  projects: [
    {
      id: 'ask-tomi',
      name: 'Ask Tomi',
      when: '2026',
      bullets: ['Built a chat.'],
    },
  ],
  education: {
    school: 'Czech Technical University, Prague',
    when: '2009–2013',
  },
  interests: 'Plane spotting and flight tracking.',
}

function renderApp(path = '/') {
  window.history.pushState({}, '', path)
  return render(<App />)
}

async function openAskTomi(
  user: ReturnType<typeof userEvent.setup>,
  path = '/ask-tomi',
) {
  renderApp(path)
  const pagesNav = screen.getByRole('navigation', { name: /pages/i })
  await user.click(within(pagesNav).getByRole('link', { name: 'Ask Tomi' }))
}

function chatNav() {
  return screen.getByRole('navigation', { name: 'My chat' })
}

function conversation() {
  return screen.getByRole('region', { name: /conversation/i })
}

function getChatRequestBody(callIndex = 0) {
  const fetchMock = vi.mocked(fetch)
  const init = fetchMock.mock.calls[callIndex]?.[1] as RequestInit | undefined
  expect(init?.body).toEqual(expect.any(String))
  return JSON.parse(String(init?.body)) as {
    question: string
    session_id: string
  }
}

describe('Ask Tomi chat', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    vi.mocked(track).mockClear()
    vi.mocked(downloadCvPdf).mockClear()
    vi.mocked(openMatchedCvPreview).mockClear()
    vi.mocked(parseJdFile).mockReset()
    vi.mocked(parseJdFile).mockResolvedValue(
      'Senior frontend engineer. React TypeScript Next.js.',
    )
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json({
          answer: 'Tomi is a full-stack engineer based in Prague.',
        }),
      ),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  // Scenario: Empty chat shows starter prompts
  it('shows starter prompts on the empty state', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    expect(screen.getByRole('heading', { name: 'Ask Tomi' })).toBeInTheDocument()
    expect(
      screen.getByText(/prototype — don’t take the results seriously/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/don’t send secrets/i),
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('link', { name: 'Privacy' }).length,
    ).toBeGreaterThanOrEqual(1)
    const starterHint = screen.getByText(
      /start with a suggested question, or type your own below/i,
    )
    expect(starterHint).toBeInTheDocument()
    expect(starterHint.className).toMatch(/\bhidden\b/)
    expect(starterHint.className).toMatch(/\bsm:block\b/)
    expect(
      screen.getByRole('button', { name: 'What’s your tech stack?' }),
    ).toBeInTheDocument()
    const downloadCv = screen.getByRole('button', { name: 'Download CV' })
    const scheduleCall = screen.getByRole('button', { name: 'Schedule call' })
    expect(downloadCv).toBeInTheDocument()
    expect(screen.getByTestId('download-cv-chip')).toBeInTheDocument()
    expect(screen.getByTestId('download-cv-chevron')).toBeInTheDocument()
    expect(downloadCv.className).toMatch(/\bh-10\b/)
    expect(downloadCv.className).not.toMatch(/(?:^|\s)h-14(?:\s|$)/)
    expect(downloadCv.className).toMatch(/\bsm:h-12\b/)
    expect(downloadCv).toHaveClass('w-full')
    expect(screen.getByTestId('action-line')).toHaveClass('sm:grid-cols-2')
    expect(screen.getByTestId('starter-lines')).toHaveClass('sm:grid-cols-2')
    expect(screen.getByTestId('action-line-rest')).toHaveClass('sm:flex-row')
    expect(scheduleCall).toHaveClass('w-full')
    expect(scheduleCall.className).not.toMatch(/\bsm:w-auto\b/)
    expect(scheduleCall.parentElement).toHaveClass('sm:flex-1')
    const techStack = screen.getByRole('button', {
      name: 'What’s your tech stack?',
    })
    expect(techStack).toHaveClass('w-full')
    expect(techStack.parentElement).toHaveClass('sm:flex-1')
    expect(scheduleCall.className).toMatch(/\bh-10\b/)
    expect(
      downloadCv.compareDocumentPosition(scheduleCall) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(screen.getByTestId('schedule-call-chip')).toBeInTheDocument()
    expect(
      screen.queryByRole('menuitem', { name: 'CV (PDF)' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: 'How do you structure a React + TypeScript app?',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: 'What’s your approach to testing and CI?',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: 'How do you design APIs and data models?',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: 'What have you shipped end-to-end recently?',
      }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Question')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ask' })).toBeDisabled()
    expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument()
    expect(
      screen.getByText(/follow-ups in this chat can refer to earlier answers/i),
    ).toBeInTheDocument()

    const askHeading = screen.getByRole('heading', { name: 'Ask Tomi' })
    const askTitleMesh = askHeading
      .closest('header')
      ?.querySelector('.theme-mesh')
    expect(askTitleMesh).toBeTruthy()

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )
    const playgroundTitleMesh = screen
      .getByRole('heading', { name: 'Theme Playground' })
      .closest('header')
      ?.querySelector('.theme-mesh')
    expect(playgroundTitleMesh).toBeTruthy()
    expect(askTitleMesh?.className).toBe(playgroundTitleMesh?.className)
  })

  // Scenario: Empty chat shows only Download CV and Schedule call on a phone
  it('shows only Download CV and Schedule call on a mobile viewport', () => {
    renderApp('/ask-tomi')

    // Phone layouts rely on Tailwind `hidden sm:*` (see ask-tomi.feature).
    const hiddenClass = /(?:^|\s)hidden(?:\s|$)/
    expect(screen.getByTestId('download-cv-chip').className).not.toMatch(
      hiddenClass,
    )
    expect(
      screen.getByTestId('schedule-call-chip').parentElement?.className,
    ).not.toMatch(hiddenClass)
    const techStackWrapper = screen.getByRole('button', {
      name: 'What’s your tech stack?',
    }).parentElement
    expect(techStackWrapper).toHaveClass('hidden', 'sm:block')
    expect(screen.getByTestId('starter-lines')).toHaveClass('hidden', 'sm:grid')

    const starterHint = screen.getByText(
      /start with a suggested question, or type your own below/i,
    )
    // Phone layouts rely on Tailwind `hidden sm:block` (see ask-tomi.feature).
    expect(starterHint.className).toMatch(/\bhidden\b/)
    expect(starterHint.className).toMatch(/\bsm:block\b/)
  })

  // Scenario: Empty chat does not show an inner scrollbar when content fits
  it('keeps empty chat without an inner scrollbar when starters fit and does not clip the heading', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    const askHeading = screen.getByRole('heading', { name: 'Ask Tomi' })
    expect(askHeading).toBeInTheDocument()
    expect(screen.getByLabelText('Question')).toBeInTheDocument()

    const header = askHeading.closest('header')
    expect(header).toBeTruthy()
    expect(header?.className).not.toMatch(/overflow-hidden/)
    expect(askHeading.className).toMatch(/leading-tight/)
    const headerInner = header?.querySelector(':scope > div.relative')
    expect(headerInner?.className).toMatch(/pt-5/)

    const conversation = screen.getByRole('region', { name: /conversation/i })
    expect(conversation).toBeInTheDocument()
    // jsdom reports 0×0 sizes, so empty content is treated as fitting.
    expect(conversation.className).toMatch(/overflow-hidden/)
    expect(conversation.className).not.toMatch(/overflow-y-auto/)
    expect(conversation.className).not.toMatch(/scrollbar-overlay/)
    expect(conversation.className).not.toMatch(/\bborder\b/)
    expect(conversation.className).not.toMatch(/bg-background/)
  })

  // Scenario: Empty chat scrolls starter prompts when they do not fit
  it('scrolls empty starters when they do not fit the conversation area', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    const conversation = screen.getByRole('region', { name: /conversation/i })
    const content = conversation.querySelector('.flex.flex-col.gap-5')
    expect(content).toBeTruthy()

    Object.defineProperty(conversation, 'clientHeight', {
      configurable: true,
      value: 120,
    })
    Object.defineProperty(content as HTMLElement, 'scrollHeight', {
      configurable: true,
      value: 480,
    })

    window.dispatchEvent(new Event('resize'))

    await waitFor(() => {
      expect(conversation.className).toMatch(/overflow-y-auto/)
      expect(conversation.className).toMatch(/scrollbar-overlay/)
    })

    expect(
      screen.getByRole('button', { name: 'What’s your tech stack?' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: 'What have you shipped end-to-end recently?',
      }),
    ).toBeInTheDocument()
  })

  // Scenario: Active chat scrolls inside the conversation area
  it('enables inner conversation scroll once chatting', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText(
        'Tomi is a full-stack engineer based in Prague.',
      ),
    ).toBeInTheDocument()

    const conversation = screen.getByRole('region', { name: /conversation/i })
    expect(conversation.className).toMatch(/overflow-y-auto/)
    expect(conversation.className).toMatch(/scrollbar-overlay/)
    expect(conversation.className).not.toMatch(/\bborder\b/)
  })

  // Scenario: Empty chat centers starter prompts when they fit
  it('keeps starter prompts in the conversation area', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    const conversation = screen.getByRole('region', { name: /conversation/i })
    const starter = within(conversation).getByRole('button', {
      name: 'What’s your tech stack?',
    })
    expect(starter).toBeInTheDocument()
    expect(starter.closest('.max-w-3xl')).toBeTruthy()
  })

  // Scenario: Active chat quiets the header and composer
  it('quiets the header and composer once chatting', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText(
        'Tomi is a full-stack engineer based in Prague.',
      ),
    ).toBeInTheDocument()

    expect(screen.getByRole('heading', { name: 'Ask Tomi' })).toBeInTheDocument()
    expect(
      screen.queryByText(/follow-ups in this chat can refer to earlier answers/i),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByText(/prototype — don’t take the results seriously/i),
    ).not.toBeInTheDocument()

    const main = document.querySelector('main')
    expect(main).toBeTruthy()
    expect(
      within(main as HTMLElement).queryByRole('link', { name: 'Privacy' }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByLabelText('Question'))

    expect(
      screen.getByText(/prototype — don’t take the results seriously/i),
    ).toBeInTheDocument()
    expect(
      within(main as HTMLElement).getByRole('link', { name: 'Privacy' }),
    ).toBeInTheDocument()
  })

  // Scenario: Active chat uses a compact auto-growing composer
  it('uses a compact auto-growing composer once chatting', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText(
        'Tomi is a full-stack engineer based in Prague.',
      ),
    ).toBeInTheDocument()

    const composer = screen.getByLabelText('Question')
    expect(composer).toHaveAttribute('rows', '1')
    expect(composer).toHaveAttribute('placeholder', 'Ask a follow-up…')
    expect(composer.className).toMatch(/overflow-hidden/)
    expect(composer.style.overflowY).toBe('hidden')
  })

  // Scenario: Visitor sends a starter prompt
  it('sends a starter prompt and renders the answer', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))

    expect(track).toHaveBeenCalledWith('Ask Tomi Message Sent', {
      source: 'starter',
      starter_id: 'What’s your tech stack?',
      turn_index: 1,
      is_follow_up: false,
      submit_method: 'chip',
    })
    expect(track).toHaveBeenCalledWith('Ask Tomi Chip Clicked', {
      chip: 'starter',
      starter_id: 'What’s your tech stack?',
    })

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        TOMI_CHAT_URL,
        expect.objectContaining({
          method: 'POST',
        }),
      )
    })

    const body = getChatRequestBody()
    expect(body.question).toBe('What’s your tech stack?')
    expect(body.session_id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    )
    expect(sessionStorage.getItem(TOMI_CHAT_SESSION_KEY)).toBe(body.session_id)

    expect(
      await screen.findByText(
        'Tomi is a full-stack engineer based in Prague.',
      ),
    ).toBeInTheDocument()
    expect(
      within(conversation()).getByText('What’s your tech stack?'),
    ).toBeInTheDocument()

    expect(track).toHaveBeenCalledWith(
      'Ask Tomi Result',
      expect.objectContaining({
        status: 'complete',
        latency_ms: expect.any(Number),
      }),
    )
  })

  // Scenario: Ask Tomi retries once when the first request never reaches the service
  it('retries once when the first chat request fails to reach the service', async () => {
    const user = userEvent.setup()
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(
        Response.json({
          answer: 'Tomi is a full-stack engineer based in Prague.',
        }),
      )
    vi.stubGlobal('fetch', fetchMock)

    await openAskTomi(user)
    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))

    expect(
      await screen.findByText(
        'Tomi is a full-stack engineer based in Prague.',
      ),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(getChatRequestBody(0).question).toBe('What’s your tech stack?')
    expect(getChatRequestBody(1).question).toBe('What’s your tech stack?')
  })

  // Scenario: Ask Tomi does not retry when the service returns an error status
  it('does not retry when the chat service returns an error status', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn(async () =>
      Response.json({ error: 'rate limit exceeded' }, { status: 429 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await openAskTomi(user)
    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))

    expect(await screen.findByText('rate limit exceeded')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  // Scenario: Visitor submits a typed question
  it('submits a typed question from the composer', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    await user.type(
      screen.getByLabelText('Question'),
      'What languages does he use?',
    )
    await user.click(screen.getByRole('button', { name: 'Ask' }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled()
    })

    expect(track).toHaveBeenCalledWith('Ask Tomi Composer Used', {
      action: 'focus',
    })
    expect(track).toHaveBeenCalledWith('Ask Tomi Composer Used', {
      action: 'first_input',
    })
    expect(track).toHaveBeenCalledWith('Ask Tomi Message Sent', {
      source: 'typed',
      turn_index: 1,
      is_follow_up: false,
      submit_method: 'button',
    })

    const body = getChatRequestBody()
    expect(body).toEqual({
      question: 'What languages does he use?',
      session_id: expect.any(String),
    })

    expect(
      await screen.findByText(
        'Tomi is a full-stack engineer based in Prague.',
      ),
    ).toBeInTheDocument()
  })

  // Scenario: Follow-ups stay in the same conversation
  it('reuses the same session_id across messages in one conversation', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText(
        'Tomi is a full-stack engineer based in Prague.',
      ),
    ).toBeInTheDocument()

    await user.type(
      screen.getByLabelText('Question'),
      'What other projects?',
    )
    await user.click(screen.getByRole('button', { name: 'Ask' }))

    await waitFor(() => {
      expect(vi.mocked(fetch).mock.calls).toHaveLength(2)
    })

    const first = getChatRequestBody(0)
    const second = getChatRequestBody(1)
    expect(first.session_id).toBe(second.session_id)
    expect(second.question).toBe('What other projects?')

    expect(track).toHaveBeenCalledWith('Ask Tomi Message Sent', {
      source: 'typed',
      turn_index: 2,
      is_follow_up: true,
      submit_method: 'button',
    })
  })

  // Scenario: Visitor clears the chat
  it('clears the conversation', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText(
        'Tomi is a full-stack engineer based in Prague.',
      ),
    ).toBeInTheDocument()

    const sessionBeforeClear = getChatRequestBody(0).session_id

    await user.click(screen.getByRole('button', { name: 'Clear chat' }))

    expect(
      screen.queryByText('Tomi is a full-stack engineer based in Prague.'),
    ).not.toBeInTheDocument()
    expect(
      within(chatNav()).queryByRole('button', { name: 'What’s your tech stack?' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'What’s your tech stack?' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    await waitFor(() => {
      expect(vi.mocked(fetch).mock.calls).toHaveLength(2)
    })

    const sessionAfterClear = getChatRequestBody(1).session_id
    expect(sessionAfterClear).not.toBe(sessionBeforeClear)
  })

  // Scenario: Visitor stops an in-flight answer
  it('stops an in-flight request', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('Aborted', 'AbortError'))
            })
          }),
      ),
    )

    await openAskTomi(user)
    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(await screen.findByRole('button', { name: 'Stop' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Stop' }))

    expect(await screen.findByText('Stopped.')).toBeInTheDocument()
  })

  // Scenario: Visitor regenerates the latest answer
  it('regenerates the latest assistant answer', async () => {
    const user = userEvent.setup()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ answer: 'First answer about Tomi.' }),
      )
      .mockResolvedValueOnce(
        Response.json({ answer: 'Regenerated answer about Tomi.' }),
      )
    vi.stubGlobal('fetch', fetchMock)

    await openAskTomi(user)
    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText('First answer about Tomi.'),
    ).toBeInTheDocument()

    await user.click(
      await screen.findByRole('button', { name: 'Regenerate answer' }),
    )

    expect(
      await screen.findByText('Regenerated answer about Tomi.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('First answer about Tomi.')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)

    const first = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)) as {
      session_id: string
    }
    const second = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body)) as {
      session_id: string
    }
    expect(first.session_id).toBe(second.session_id)
  })

  // Scenario: Visitor copies an answer
  it('copies the assistant answer to the clipboard', async () => {
    const user = userEvent.setup()
    const clipboardWrite = vi.fn(async () => undefined)
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      writable: true,
      value: { writeText: clipboardWrite },
    })

    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText(
        'Tomi is a full-stack engineer based in Prague.',
      ),
    ).toBeInTheDocument()

    await user.click(
      await screen.findByRole('button', { name: 'Copy answer' }),
    )

    await waitFor(() => {
      expect(clipboardWrite).toHaveBeenCalledWith(
        'Tomi is a full-stack engineer based in Prague.',
      )
    })
    expect(await screen.findByText('Copied')).toBeInTheDocument()
  })

  // Scenario: Schedule call chip shows open times
  it('shows open times and booking advice when Schedule call is chosen', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('/schedule/preview')) {
        return Response.json({
          ok: true,
          answer:
            'Found open times. Reply with **1–2** to book that slot, or **no** to cancel.',
          slots: [
            {
              start: '2026-10-02T05:00:00Z',
              end: '2026-10-02T05:30:00Z',
              label: 'Fri, 02 Oct 2026, 12:00 (Asia/Bangkok)',
            },
            {
              start: '2026-10-02T05:30:00Z',
              end: '2026-10-02T06:00:00Z',
              label: 'Fri, 02 Oct 2026, 12:30 (Asia/Bangkok)',
            },
          ],
        })
      }
      if (url.includes('/schedule')) {
        return Response.json({
          ok: true,
          answer: 'Booked — should not happen yet.',
        })
      }
      return Response.json({
        answer: 'chat should not run',
      })
    })

    await openAskTomi(user)
    await user.click(screen.getByRole('button', { name: 'Schedule call' }))

    expect(
      await within(conversation()).findByText('Schedule call'),
    ).toBeInTheDocument()
    expect(
      await screen.findByText(/reply with/i),
    ).toBeInTheDocument()
    expect(await screen.findByText(/12:00/)).toBeInTheDocument()
    expect(await screen.findByText(/12:30/)).toBeInTheDocument()
    expect(track).toHaveBeenCalledWith('Ask Tomi Chip Clicked', {
      chip: 'schedule_call',
    })

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/schedule/preview'),
        expect.objectContaining({ method: 'POST' }),
      )
    })
    const previewCall = fetchMock.mock.calls.find((call) =>
      String(call[0]).includes('/schedule/preview'),
    )
    const body = JSON.parse(String(previewCall?.[1]?.body)) as { url: string }
    expect(body.url).toBe(TOMI_OWN_CAL_URL)

    const bookCalls = fetchMock.mock.calls.filter((call) => {
      const url = String(call[0])
      return url.includes('/schedule') && !url.includes('/preview')
    })
    expect(bookCalls).toHaveLength(0)
    const chatCalls = fetchMock.mock.calls.filter(
      (call) => String(call[0]) === TOMI_CHAT_URL,
    )
    expect(chatCalls).toHaveLength(0)
  })

  // Scenario: Match to your JD is hidden on the public site
  it('hides Match to your JD on the public site', async () => {
    vi.stubEnv('DEV', false)
    const user = userEvent.setup()
    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'Download CV' }))

    expect(
      await screen.findByRole('menuitem', { name: 'CV (PDF)' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('menuitem')).toHaveLength(1)
    expect(
      screen.queryByRole('menuitem', { name: 'Match to your JD' }),
    ).not.toBeInTheDocument()
  })

  // Scenario: Download CV chip lists the CV
  // Scenario: Download CV chip lists Match to your JD in local development
  it('lists the CV when Download CV is opened', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    const downloadCv = screen.getByRole('button', { name: 'Download CV' })
    downloadCv.getBoundingClientRect = () =>
      ({
        width: 320,
        height: 40,
        top: 0,
        left: 0,
        right: 320,
        bottom: 40,
        x: 0,
        y: 0,
        toJSON() {
          return {}
        },
      }) as DOMRect
    await user.click(downloadCv)

    expect(
      await screen.findByRole('menuitem', { name: 'CV (PDF)' }),
    ).toBeInTheDocument()
    const matchJd = screen.getByRole('menuitem', { name: 'Match to your JD' })
    expect(matchJd).toBeInTheDocument()
    expect(matchJd).not.toHaveClass('bg-muted')
    expect(screen.getByRole('menuitem', { name: 'CV (PDF)' })).not.toHaveClass(
      'bg-muted',
    )
    const menu = screen.getByRole('menu')
    expect(menu).toHaveStyle({ width: '320px' })
    for (const name of [
      'CV (PDF)',
      'Match to your JD',
    ]) {
      expect(screen.getByRole('menuitem', { name })).toHaveClass(
        'w-full',
        'cursor-pointer',
      )
    }
    expect(downloadCvPdf).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
    expect(screen.queryByText(/tomi is thinking/i)).not.toBeInTheDocument()
  })

  // Scenario: Choosing Match to your JD opens a PDF or DOCX picker
  it('opens a PDF or DOCX picker when Match to your JD is chosen', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    const input = screen.getByTestId('match-jd-file')
    expect(input.getAttribute('accept')).toContain('.pdf')
    expect(input.getAttribute('accept')).toContain('.docx')
    const clickSpy = vi.spyOn(input, 'click')

    await user.click(screen.getByRole('button', { name: 'Download CV' }))
    await user.click(
      await screen.findByRole('menuitem', { name: 'Match to your JD' }),
    )

    expect(clickSpy).toHaveBeenCalled()
    expect(downloadCvPdf).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
    expect(screen.queryByText(/tomi is thinking/i)).not.toBeInTheDocument()
  })

  // Scenario: A readable job description shows a matched CV preview
  it('shows a matched CV preview after a readable job-description file', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockImplementation(async (input) => {
      if (String(input).includes('/cv-match')) {
        return Response.json({
          answer: 'I matched this to a senior frontend role.',
          role: 'frontend',
          cv: MATCHED_CV,
          omitted_tools: [],
        })
      }
      return Response.json({ answer: 'chat should not run' })
    })
    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'Download CV' }))
    await user.click(
      await screen.findByRole('menuitem', { name: 'Match to your JD' }),
    )
    const file = new File(['react'], 'frontend-jd.pdf', {
      type: 'application/pdf',
    })
    await user.upload(screen.getByTestId('match-jd-file'), file)

    expect(
      await within(conversation()).findByText(/Match to your JD \(frontend-jd\.pdf\)/),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('I matched this to a senior frontend role.'),
    ).toBeInTheDocument()
    expect(await screen.findByTestId('cv-match-preview')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Preview' })).toBeInTheDocument()
    expect(parseJdFile).toHaveBeenCalled()
    const matchCalls = fetchMock.mock.calls.filter((call) =>
      String(call[0]).includes('/cv-match'),
    )
    expect(matchCalls.length).toBeGreaterThan(0)
    expect(String(matchCalls[0]?.[0])).toBe(TOMI_CV_MATCH_URL)
    const chatCalls = fetchMock.mock.calls.filter((call) =>
      String(call[0]).includes('/chat'),
    )
    expect(chatCalls).toHaveLength(0)
    expect(downloadCvPdf).not.toHaveBeenCalled()
  })

  // Scenario: A bad job-description file stays in chat as an error
  it('shows an error for a bad job-description file without calling the APIs', async () => {
    const user = userEvent.setup()
    vi.mocked(parseJdFile).mockRejectedValueOnce(
      new JdParseError(
        'That file had no readable text. Use a text PDF or a DOCX file.',
      ),
    )
    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'Download CV' }))
    await user.click(
      await screen.findByRole('menuitem', { name: 'Match to your JD' }),
    )
    await user.upload(
      screen.getByTestId('match-jd-file'),
      new File(['%PDF'], 'scanned-jd.pdf', { type: 'application/pdf' }),
    )

    expect(
      await screen.findByText(
        'That file had no readable text. Use a text PDF or a DOCX file.',
      ),
    ).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
    expect(downloadCvPdf).not.toHaveBeenCalled()
  })

  // Scenario: Preview opens the matched CV in a new tab
  it('opens the matched CV in a new tab from Preview', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockImplementation(async (input) => {
      if (String(input).includes('/cv-match')) {
        return Response.json({
          answer: 'I matched this to a senior frontend role.',
          role: 'frontend',
          cv: MATCHED_CV,
          omitted_tools: [],
        })
      }
      return Response.json({ answer: 'chat should not run' })
    })
    await openAskTomi(user)

    await user.click(screen.getByRole('button', { name: 'Download CV' }))
    await user.click(
      await screen.findByRole('menuitem', { name: 'Match to your JD' }),
    )
    await user.upload(
      screen.getByTestId('match-jd-file'),
      new File(['react'], 'frontend-jd.pdf', { type: 'application/pdf' }),
    )
    const previewButton = await screen.findByRole('button', { name: 'Preview' })
    fetchMock.mockClear()
    await user.click(previewButton)

    expect(openMatchedCvPreview).toHaveBeenCalledTimes(1)
    expect(fetch).not.toHaveBeenCalled()
    expect(track).toHaveBeenCalledWith('Ask Tomi Action', {
      action: 'preview_cv',
    })
  })

  // Scenario: Choosing CV (PDF) starts a PDF download
  it.each([
    ['CV (PDF)', 'fullstack'],
  ] as const)(
    'downloads the %s PDF without asking the chat',
    async (label, variant) => {
      const user = userEvent.setup()
      await openAskTomi(user)

      await user.click(screen.getByRole('button', { name: 'Download CV' }))
      await user.click(await screen.findByRole('menuitem', { name: label }))

      expect(downloadCvPdf).toHaveBeenCalledTimes(1)
      expect(downloadCvPdf).toHaveBeenCalledWith(variant)
      expect(track).toHaveBeenCalledWith('Ask Tomi Chip Clicked', {
        chip: `download_cv_${variant}`,
      })
      expect(track).toHaveBeenCalledWith('Ask Tomi Action', {
        action: `download_cv_${variant}`,
      })
      expect(fetch).not.toHaveBeenCalled()
      expect(screen.queryByText(/tomi is thinking/i)).not.toBeInTheDocument()
    },
  )

  // Scenario: Pasting a Cal.com link previews slots
  it('previews slots for a Cal.com link without booking', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('/schedule/preview')) {
        return Response.json({
          ok: true,
          answer:
            'Found open times on acme/intro. Reply with **1–3** to book that slot, or **no** to cancel.',
          slots: [
            {
              start: '2026-09-23T05:00:00Z',
              end: '2026-09-23T05:30:00Z',
              label: 'Wed, 23 Sept 2026, 12:00 (Asia/Bangkok)',
            },
            {
              start: '2026-09-23T06:00:00Z',
              end: '2026-09-23T06:30:00Z',
              label: 'Wed, 23 Sept 2026, 13:00 (Asia/Bangkok)',
            },
            {
              start: '2026-09-23T07:00:00Z',
              end: '2026-09-23T07:30:00Z',
              label: 'Wed, 23 Sept 2026, 14:00 (Asia/Bangkok)',
            },
          ],
        })
      }
      if (url.includes('/schedule')) {
        return Response.json({
          ok: true,
          answer: 'Booked — should not happen yet.',
        })
      }
      return Response.json({
        answer: 'Tomi is a full-stack engineer based in Prague.',
      })
    })

    await openAskTomi(user)
    await user.type(
      screen.getByLabelText('Question'),
      'https://cal.com/acme/intro',
    )
    await user.click(screen.getByRole('button', { name: 'Ask' }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/schedule/preview'),
        expect.objectContaining({ method: 'POST' }),
      )
    })

    expect(
      await screen.findByTestId('schedule-preview-slots'),
    ).toBeInTheDocument()
    expect(screen.getByText(/Found open times/i)).toBeInTheDocument()
    expect(screen.getByText(/13:00/)).toBeInTheDocument()

    const bookCalls = fetchMock.mock.calls.filter((call) => {
      const url = String(call[0])
      return url.includes('/schedule') && !url.includes('/preview')
    })
    expect(bookCalls).toHaveLength(0)

    const chatCalls = fetchMock.mock.calls.filter(
      (call) => String(call[0]) === TOMI_CHAT_URL,
    )
    expect(chatCalls).toHaveLength(0)
  })

  // Scenario: Choosing a previewed slot books it
  it('books the chosen preview slot when the visitor replies with a number', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('/schedule/preview')) {
        return Response.json({
          ok: true,
          answer:
            'Found open times on acme/intro. Reply with **1–3** to book that slot, or **no** to cancel.',
          slots: [
            {
              start: '2026-09-23T05:00:00Z',
              end: '2026-09-23T05:30:00Z',
              label: 'Wed, 23 Sept 2026, 12:00 (Asia/Bangkok)',
            },
            {
              start: '2026-09-23T06:00:00Z',
              end: '2026-09-23T06:30:00Z',
              label: 'Wed, 23 Sept 2026, 13:00 (Asia/Bangkok)',
            },
            {
              start: '2026-09-23T07:00:00Z',
              end: '2026-09-23T07:30:00Z',
              label: 'Wed, 23 Sept 2026, 14:00 (Asia/Bangkok)',
            },
          ],
        })
      }
      if (url.includes('/schedule')) {
        return Response.json({
          ok: true,
          answer:
            'Booked **Wed, 23 Sep 2026, 13:00** (Asia/Bangkok) on acme/intro.',
        })
      }
      return Response.json({ answer: 'chat should not run' })
    })

    await openAskTomi(user)
    await user.type(
      screen.getByLabelText('Question'),
      'https://cal.com/acme/intro',
    )
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    await screen.findByTestId('schedule-preview-slots')

    await user.type(screen.getByLabelText('Question'), '2')
    await user.click(screen.getByRole('button', { name: 'Ask' }))

    await waitFor(() => {
      expect(screen.getByText(/Booked/i)).toBeInTheDocument()
    })

    const bookCall = fetchMock.mock.calls.find((call) => {
      const url = String(call[0])
      return url.includes('/schedule') && !url.includes('/preview')
    })
    expect(bookCall).toBeTruthy()
    const body = JSON.parse(String(bookCall![1]?.body)) as {
      url: string
      start: string
    }
    expect(body.url).toBe('https://cal.com/acme/intro')
    expect(body.start).toBe('2026-09-23T06:00:00Z')
  })

  // Scenario: Declining a schedule preview cancels
  it('cancels scheduling when the visitor replies no', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('/schedule/preview')) {
        return Response.json({
          ok: true,
          answer:
            'Found open times on acme/intro. Reply with **1–2** to book that slot, or **no** to cancel.',
          slots: [
            {
              start: '2026-09-23T05:00:00Z',
              end: '2026-09-23T05:30:00Z',
              label: 'Wed, 23 Sept 2026, 12:00 (Asia/Bangkok)',
            },
            {
              start: '2026-09-23T06:00:00Z',
              end: '2026-09-23T06:30:00Z',
              label: 'Wed, 23 Sept 2026, 13:00 (Asia/Bangkok)',
            },
          ],
        })
      }
      if (url.includes('/schedule')) {
        return Response.json({
          ok: true,
          answer: 'Booked — should not happen.',
        })
      }
      return Response.json({ answer: 'chat' })
    })

    await openAskTomi(user)
    await user.type(
      screen.getByLabelText('Question'),
      'https://cal.com/acme/intro',
    )
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    await screen.findByTestId('schedule-preview-slots')

    await user.type(screen.getByLabelText('Question'), 'no')
    await user.click(screen.getByRole('button', { name: 'Ask' }))

    expect(await screen.findByText('Cancelled.')).toBeInTheDocument()

    const bookCalls = fetchMock.mock.calls.filter((call) => {
      const url = String(call[0])
      return url.includes('/schedule') && !url.includes('/preview')
    })
    expect(bookCalls).toHaveLength(0)
  })

  it('is reachable from shell navigation', async () => {
    const user = userEvent.setup()
    await openAskTomi(user)

    expect(screen.getByRole('heading', { name: 'Ask Tomi' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'What’s your tech stack?' }),
    ).toBeInTheDocument()
  })

  // Scenario: Sidebar lists My chat
  it('lists the current chat in the sidebar', () => {
    const { container } = renderApp('/ask-tomi')

    const myChat = screen.getByText('My chat')
    const pages = screen.getByText('Pages')
    expect(myChat).toBeInTheDocument()
    expect(myChat.className).toContain('uppercase')
    expect(myChat.className).toContain('tracking-[0.14em]')
    expect(pages.className).toContain('uppercase')

    const asideText = container.querySelector('aside')?.textContent ?? ''
    expect(asideText.indexOf('Pages')).toBeGreaterThanOrEqual(0)
    expect(asideText.indexOf('Pages')).toBeLessThan(asideText.indexOf('My chat'))
    expect(asideText.indexOf('My chat')).toBeLessThan(asideText.indexOf('Privacy'))

    const newChat = screen.getByRole('button', { name: 'New chat' })
    expect(newChat).toBeEnabled()
    expect(newChat).toHaveClass('cursor-pointer')
    expect(newChat.className).not.toMatch(/bg-secondary/)
    expect(screen.queryByRole('button', { name: 'Current chat' })).not.toBeInTheDocument()
  })

  // Scenario: New chat keeps the previous conversation in the sidebar
  it('keeps the previous chat in the sidebar when starting a new one', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText('Tomi is a full-stack engineer based in Prague.'),
    ).toBeInTheDocument()
    const firstSession = getChatRequestBody(0).session_id

    await user.click(screen.getByRole('button', { name: 'New chat' }))

    expect(
      within(screen.getByRole('region', { name: /conversation/i })).getByRole(
        'button',
        { name: 'What’s your tech stack?' },
      ),
    ).toBeInTheDocument()
    expect(
      within(chatNav()).getByRole('button', { name: 'What’s your tech stack?' }),
    ).toHaveClass('cursor-pointer')
    expect(
      within(chatNav()).queryByRole('button', { name: 'Current chat' }),
    ).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Question'), 'What other projects?')
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    await waitFor(() => {
      expect(vi.mocked(fetch).mock.calls).toHaveLength(2)
    })
    expect(getChatRequestBody(1).session_id).not.toBe(firstSession)
  })

  // Scenario: Visitor opens a previous chat
  it('opens a previous chat and keeps that conversation', async () => {
    const user = userEvent.setup()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ answer: 'First answer about the stack.' }),
      )
      .mockResolvedValueOnce(
        Response.json({ answer: 'Second answer about projects.' }),
      )
      .mockResolvedValueOnce(
        Response.json({ answer: 'Follow-up on the stack.' }),
      )
    vi.stubGlobal('fetch', fetchMock)
    renderApp('/ask-tomi')

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText('First answer about the stack.'),
    ).toBeInTheDocument()
    const firstSession = getChatRequestBody(0).session_id

    await user.click(screen.getByRole('button', { name: 'New chat' }))
    await user.type(screen.getByLabelText('Question'), 'What other projects?')
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    expect(
      await screen.findByText('Second answer about projects.'),
    ).toBeInTheDocument()

    await user.click(
      within(chatNav()).getByRole('button', { name: 'What’s your tech stack?' }),
    )

    const conversation = screen.getByRole('region', { name: /conversation/i })
    expect(within(conversation).getByText('What’s your tech stack?')).toBeInTheDocument()
    expect(
      within(conversation).getByText('First answer about the stack.'),
    ).toBeInTheDocument()
    expect(
      within(conversation).queryByText('What other projects?'),
    ).not.toBeInTheDocument()
    expect(
      within(chatNav()).getByRole('button', { name: 'What’s your tech stack?' }),
    ).toBeInTheDocument()
    expect(
      within(chatNav()).getByRole('button', { name: 'What other projects?' }),
    ).toBeInTheDocument()
    expect(
      within(chatNav()).queryByRole('button', { name: 'Current chat' }),
    ).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Question'), 'Tell me more about that')
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    expect(
      await screen.findByText('Follow-up on the stack.'),
    ).toBeInTheDocument()
    expect(getChatRequestBody(2).session_id).toBe(firstSession)
    expect(getChatRequestBody(2).question).toBe('Tell me more about that')
  })

  // Scenario: Refresh restores chats from the last 30 minutes
  it('restores the open chat and the previous chat after refresh', async () => {
    const user = userEvent.setup()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ answer: 'First answer about the stack.' }),
      )
      .mockResolvedValueOnce(
        Response.json({ answer: 'Second answer about projects.' }),
      )
    vi.stubGlobal('fetch', fetchMock)
    const first = renderApp('/ask-tomi')

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText('First answer about the stack.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'New chat' }))
    await user.type(screen.getByLabelText('Question'), 'What other projects?')
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    expect(
      await screen.findByText('Second answer about projects.'),
    ).toBeInTheDocument()

    first.unmount()
    renderApp('/ask-tomi')

    expect(
      within(conversation()).getByText('What other projects?'),
    ).toBeInTheDocument()
    expect(screen.getByText('Second answer about projects.')).toBeInTheDocument()
    expect(
      within(chatNav()).getByRole('button', { name: 'What other projects?' }),
    ).toBeInTheDocument()
    expect(
      within(chatNav()).getByRole('button', { name: 'What’s your tech stack?' }),
    ).toBeInTheDocument()
    expect(
      within(chatNav()).queryByRole('button', { name: 'Current chat' }),
    ).not.toBeInTheDocument()
  })

  // Scenario: A chat idle for more than 30 minutes disappears
  it('drops a chat that has been idle for more than 30 minutes', async () => {
    const user = userEvent.setup()
    const first = renderApp('/ask-tomi')

    await user.type(
      screen.getByLabelText('Question'),
      'Where did the Prague office sit?',
    )
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    expect(
      await screen.findByText('Tomi is a full-stack engineer based in Prague.'),
    ).toBeInTheDocument()

    const raw = window.localStorage.getItem(TOMI_CHAT_HISTORY_KEY)
    expect(raw).toEqual(expect.any(String))
    const parsed = JSON.parse(String(raw)) as {
      chats: { updatedAt: number }[]
    }
    const stale = Date.now() - 31 * 60 * 1000
    for (const chat of parsed.chats) chat.updatedAt = stale
    window.localStorage.setItem(TOMI_CHAT_HISTORY_KEY, JSON.stringify(parsed))

    first.unmount()
    renderApp('/ask-tomi')

    expect(
      screen.queryByText('Where did the Prague office sit?'),
    ).not.toBeInTheDocument()
    expect(
      within(chatNav()).queryByRole('button', {
        name: 'Where did the Prague office sit?',
      }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'What’s your tech stack?' }),
    ).toBeInTheDocument()
    expect(
      within(chatNav()).queryByRole('button', { name: 'Current chat' }),
    ).not.toBeInTheDocument()
  })

  // Scenario: New chat stops after three chats
  it('disables New chat after three chats', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    await user.click(screen.getByRole('button', { name: 'What’s your tech stack?' }))
    expect(
      await screen.findByText('Tomi is a full-stack engineer based in Prague.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'New chat' }))
    await user.type(screen.getByLabelText('Question'), 'What other projects?')
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    expect(
      await within(conversation()).findByText('What other projects?'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'New chat' }))
    await user.type(screen.getByLabelText('Question'), 'How do you test?')
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    expect(
      await within(conversation()).findByText('How do you test?'),
    ).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'New chat' })).toBeDisabled()
    expect(
      within(chatNav()).getByRole('button', { name: 'What’s your tech stack?' }),
    ).toBeInTheDocument()
    expect(
      within(chatNav()).getByRole('button', { name: 'What other projects?' }),
    ).toBeInTheDocument()
    expect(
      within(chatNav()).getByRole('button', { name: 'How do you test?' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear chat' }))

    expect(screen.getByRole('button', { name: 'New chat' })).toBeEnabled()
    expect(
      within(chatNav()).queryByRole('button', { name: 'How do you test?' }),
    ).not.toBeInTheDocument()
    expect(
      within(chatNav()).getByRole('button', { name: 'What other projects?' }),
    ).toBeInTheDocument()
  })

  // Scenario: Chat list stays on the Ask Tomi page
  it('hides the chat list away from Ask Tomi', async () => {
    const user = userEvent.setup()
    renderApp('/ask-tomi')

    const pagesNav = screen.getByRole('navigation', { name: /pages/i })
    await user.click(
      within(pagesNav).getByRole('link', { name: 'Theme Playground' }),
    )

    expect(screen.queryByText('My chat')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: 'My chat' }),
    ).not.toBeInTheDocument()
  })
})