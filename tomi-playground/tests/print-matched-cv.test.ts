import { describe, expect, it, vi } from 'vitest'
import {
  matchedCvHtml,
  openMatchedCvPreview,
} from '@/presentation/ask-tomi/print-matched-cv'
import type { MatchedCv } from '@/infrastructure/tomi-cv-match-api'

const cv: MatchedCv = {
  headline: 'Senior Frontend Engineer · Prague, Czechia',
  summary:
    "I'm a software engineer who ships and designs frontend software, from small fixes to complex production systems.",
  skills: [{ group: 'Frontend', items: 'React, Next.js' }],
  jobs: [
    {
      id: 'plots',
      title: 'Fullstack Engineer · Plots Inc',
      when: '2024–2026',
      location: 'Los Angeles',
      stack: 'React',
      pageBreak: false,
      bullets: ['Built public pages in React.'],
    },
    {
      id: 'propertyguru',
      title: 'Tech Lead · PropertyGuru.com.sg',
      when: '2017–2021',
      location: 'Singapore',
      stack: 'React',
      pageBreak: true,
      bullets: ['Led a 4-person team.'],
    },
  ],
  projects: [
    {
      id: 'ask-tomi',
      name: 'Ask Tomi',
      href: 'https://tomibabjak.dev',
      when: '2026',
      bullets: ['Built a chat.'],
    },
  ],
  education: { school: 'Czech Technical University, Prague', when: '2009–2013' },
  interests: 'Plane spotting and flight tracking.',
}

describe('matchedCvHtml', () => {
  it('renders headline, jobs, and skills', () => {
    const html = matchedCvHtml(cv, 'https://tomibabjak.dev')
    expect(html).toContain('<h1>Tomas Babjak</h1>')
    expect(html).toContain('Senior Frontend Engineer')
    expect(html).toContain('Built public pages in React.')
    expect(html).toContain('React, Next.js')
    expect(html).toContain('Exo 2')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('page-break')
  })
})

describe('openMatchedCvPreview', () => {
  it('opens the full matched CV in a new tab', async () => {
    const open = vi.fn(() => ({ closed: false }) as unknown as Window)
    const createObjectURL = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:cv-preview')
    const opened = openMatchedCvPreview(cv, open)
    expect(opened).toBe(true)
    expect(open).toHaveBeenCalledWith(
      'blob:cv-preview',
      '_blank',
      'noopener,noreferrer',
    )
    const blob = createObjectURL.mock.calls[0]?.[0] as Blob
    expect(blob.type).toContain('text/html')
    expect(await blob.text()).toContain('Built public pages in React.')
    createObjectURL.mockRestore()
  })
})
