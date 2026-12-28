import { beforeEach, describe, expect, it, vi } from 'vitest'

const { initMock, trackMock } = vi.hoisted(() => ({
  initMock: vi.fn(),
  trackMock: vi.fn(),
}))

vi.mock('mixpanel-browser', () => ({
  default: {
    init: initMock,
    track: trackMock,
  },
}))

// Exercise the real analytics module (setup.ts mocks it for UI tests).
vi.unmock('@/infrastructure/analytics')

describe('analytics', () => {
  beforeEach(() => {
    vi.resetModules()
    initMock.mockClear()
    trackMock.mockClear()
    window.localStorage.clear()
    vi.stubEnv('VITE_MIXPANEL_TOKEN', '')
  })

  it('no-ops track when token is missing', async () => {
    const { initMixpanel, track } = await import(
      '@/infrastructure/analytics'
    )

    initMixpanel()
    track('Page Viewed', { path: '/' })

    expect(initMock).not.toHaveBeenCalled()
    expect(trackMock).not.toHaveBeenCalled()
  })

  it('forwards track after init with a token', async () => {
    vi.stubEnv('VITE_MIXPANEL_TOKEN', 'test-token')
    const { initMixpanel, track } = await import(
      '@/infrastructure/analytics'
    )

    initMixpanel()
    track('Page Viewed', { path: '/ask-tomi' })

    expect(initMock).toHaveBeenCalledWith('test-token', {
      track_pageview: false,
      persistence: 'localStorage',
      api_host: 'https://api-eu.mixpanel.com',
    })
    expect(trackMock).toHaveBeenCalledWith('Page Viewed', {
      path: '/ask-tomi',
    })
  })

  it('sends nothing while the visitor has analytics off', async () => {
    vi.stubEnv('VITE_MIXPANEL_TOKEN', 'test-token')
    const { initMixpanel, isTrackingOff, setTrackingOff, track } = await import(
      '@/infrastructure/analytics'
    )
    initMixpanel()
    expect(isTrackingOff()).toBe(false)

    setTrackingOff(true)
    expect(isTrackingOff()).toBe(true)
    track('Page Viewed', { path: '/' })
    expect(trackMock).not.toHaveBeenCalled()

    setTrackingOff(false)
    track('Page Viewed', { path: '/' })
    expect(trackMock).toHaveBeenCalledTimes(1)
  })

  it('sends at once when the visitor leaves the page', async () => {
    vi.stubEnv('VITE_MIXPANEL_TOKEN', 'test-token')
    const { initMixpanel, track } = await import('@/infrastructure/analytics')
    initMixpanel()
    const exit = { game_id: 'doom', session_ms: 5 }
    track('Dos Game Exited', exit, { leavingPage: true })
    expect(trackMock).toHaveBeenCalledWith('Dos Game Exited', exit, {
      transport: 'sendBeacon',
      send_immediately: true,
    })
  })
})
