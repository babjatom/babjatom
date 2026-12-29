import mixpanel from 'mixpanel-browser'

export type CveColumnId = 'popular' | 'all'

export type AnalyticsEventMap = {
  'Page Viewed': { path: string }
  'Nav Clicked': {
    to: string
    source: 'sidebar' | 'resume_menu' | 'home' | 'brand' | 'ask_tomi_composer' | 'adsb_fullscreen'
  }
  'Resume Link Clicked': {
    link: 'book_call' | 'download_cv' | 'email' | 'linkedin' | 'github'
    source: 'intro' | 'about' | 'contact_panel'
  }
  'Contact Panel Opened': Record<string, never>
  /** `section` is `about` or a project id. */
  'Resume Section Viewed': { section: string }
  'Resume Project Opened': { project_id: string }
  'Resume Radar Opened': { source: 'picture' | 'text' }
  'Resume Project Link Clicked': {
    project_id: string
    destination: 'app_store' | 'website'
    source: 'picture' | 'text'
  }
  'Theme Selected': {
    theme_id: string
    source: 'preset' | 'random'
  }
  'Design Style Selected': {
    style_id: string
    source: 'playground' | 'resume_menu'
  }
  'Font Selected': {
    font_id: string
  }
  'Background Setting Changed': {
    setting: 'background' | 'density' | 'visibility' | 'regenerate' | 'variant'
    value?: string | number
  }
  'Ask Tomi Message Sent': {
    source: 'starter' | 'typed'
    starter_id?: string
    turn_index: number
    is_follow_up: boolean
    submit_method?: 'button' | 'enter' | 'chip' | 'resume'
  }
  'Ask Tomi Chip Clicked': {
    chip:
      | 'schedule_call'
      | 'download_cv_fullstack'
      | 'download_cv_frontend'
      | 'download_cv_backend'
      | 'match_jd'
      | 'starter'
    starter_id?: string
  }
  'Ask Tomi Composer Used': {
    action: 'focus' | 'first_input'
  }
  'Ask Tomi Action': {
    action:
      | 'stop'
      | 'regenerate'
      | 'clear'
      | 'copy'
      | 'download_cv_fullstack'
      | 'download_cv_frontend'
      | 'download_cv_backend'
      | 'match_jd'
      | 'preview_cv'
  }
  'Ask Tomi Result': {
    status: 'complete' | 'error' | 'cancelled'
    latency_ms: number
    error_kind?: 'network' | 'http' | 'unknown' | 'parse'
    kind?:
      | 'chat'
      | 'schedule'
      | 'schedule_preview'
      | 'schedule_cancel'
      | 'cv_match'
  }
  /** `technology` is a technology id or `everything`. */
  'Cve Technology Selected': { technology: string }
  'Cve Opened': { cve_id: string; column: CveColumnId; technology: string }
  'Cve Show More Clicked': { column: CveColumnId; technology: string }
  'Cve List Failed': { column: CveColumnId; technology: string }
  'Agent Source Clicked': { agent_id: string }
  'Dos Game Started': { game_id: string }
  'Dos Game Ready': { game_id: string }
  'Dos Game Failed': { game_id: string }
  'Dos Game Exited': { game_id: string; session_ms: number }
  'Dos Game Fullscreen': { game_id: string; active: boolean }
  'Visits Table Interacted': {
    action: 'sort' | 'select' | 'reorder' | 'row_action'
  }
  'Site Stats Range Picked': { range: '24h' | '7d' | '30d' }
  'Site Stats Source Picked': { source: string }
  'Showcase Control Used': {
    control: 'button' | 'select' | 'switch' | 'dialog' | 'input'
    value?: string
  }
}

export type AnalyticsEvent = keyof AnalyticsEventMap

const TRACKING_OFF_KEY = 'tomi-playground:analytics-off'

let enabled = false

/** The visitor's choice on the Privacy page. It applies to this browser only. */
export function isTrackingOff(): boolean {
  return window.localStorage.getItem(TRACKING_OFF_KEY) === '1'
}

export function setTrackingOff(off: boolean): void {
  if (off) window.localStorage.setItem(TRACKING_OFF_KEY, '1')
  else window.localStorage.removeItem(TRACKING_OFF_KEY)
}

export function initMixpanel(): void {
  const token = import.meta.env.VITE_MIXPANEL_TOKEN?.trim()
  if (!token) {
    enabled = false
    return
  }

  mixpanel.init(token, {
    track_pageview: false,
    persistence: 'localStorage',
    // Project is hosted in the EU (eu.mixpanel.com).
    api_host: 'https://api-eu.mixpanel.com',
  })
  enabled = true
}

export function track<E extends AnalyticsEvent>(
  event: E,
  properties: AnalyticsEventMap[E],
  options: { leavingPage?: boolean } = {},
): void {
  if (!enabled || isTrackingOff()) return
  if (options.leavingPage) {
    // The normal queue is asynchronous, so the browser can drop it with the page.
    mixpanel.track(event, properties, {
      transport: 'sendBeacon',
      send_immediately: true,
    })
    return
  }
  mixpanel.track(event, properties)
}

/** Test helper — reset module state between cases. */
export function __resetAnalyticsForTests(options?: {
  enabled?: boolean
}): void {
  enabled = options?.enabled ?? false
}
