import { render, waitFor } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import App from '@/App'
import { track } from '@/infrastructure/analytics'

const sections = () =>
  vi
    .mocked(track)
    .mock.calls.filter(([event]) => event === 'Resume Section Viewed')
    .map(([, properties]) => properties)

beforeEach(() => {
  window.localStorage.clear()
  window.history.pushState({}, '', '/')
})

it('records each Resume section once, also when the visitor comes back', async () => {
  const all = ['about', 'adsb-radar', 'plots', 'elitebrains', 'propertyguru', 'rabbit']
  const { unmount } = render(<App />)
  await waitFor(() => expect(sections()).toHaveLength(all.length))
  expect(sections()).toEqual(
    expect.arrayContaining(all.map((section) => ({ section }))),
  )

  unmount()
  render(<App />)
  await Promise.resolve()
  expect(sections()).toHaveLength(all.length)
})
