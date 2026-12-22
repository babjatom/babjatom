import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  ExternalLink,
  FileText,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { track } from '@/infrastructure/analytics'
import { cn } from '@/lib/utils'
import { BrandLogo } from '@/presentation/shared/brand-logo'
import { IfsBackground } from '@/presentation/shared/ifs-background'
import { MazeLightBackground } from '@/presentation/shared/maze-light-background'
import { useTomiChat } from '@/presentation/ask-tomi/use-tomi-chat'
import { useTheme } from '@/presentation/theme/theme-provider'

type ShellPage =
  | { kind: 'route'; to: string; label: string; end: boolean }
  | { kind: 'external'; href: string; label: string }

const pages: ShellPage[] = [
  { kind: 'route', to: '/', label: 'Resume', end: true },
  { kind: 'route', to: '/ask-tomi', label: 'Ask Tomi', end: false },
  { kind: 'route', to: '/adsb-radar', label: 'ADS-B radar', end: false },
  { kind: 'route', to: '/theme-playground', label: 'Theme Playground', end: false },
  { kind: 'route', to: '/analytics', label: 'Analytics', end: false },
  { kind: 'route', to: '/dos-games', label: 'Dos games', end: false },
  {
    kind: 'external',
    href: 'https://flood.tomibabjak.dev/',
    label: 'Flood monitor',
  },
]

const sectionTitleClassName =
  'text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground'

const navItemClassName = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-lg border px-3 py-2 text-sm transition-colors',
    isActive
      ? 'border-primary bg-primary/10 text-foreground'
      : 'border-transparent bg-secondary/50 hover:bg-secondary',
  )

/** The same pages as the sidebar, as one row. Only the Resume uses it. */
function TopNav() {
  const linkClassName =
    'rounded-sm text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring'

  return (
    <nav className="flex items-center gap-5" aria-label="Pages">
      {pages.map((page) =>
        page.kind === 'external' ? (
          <a
            key={page.href}
            href={page.href}
            target="_blank"
            rel="noreferrer"
            title="Opens in a new tab"
            onClick={() =>
              track('Nav Clicked', { to: page.href, source: 'top_nav' })
            }
            className={cn(linkClassName, 'flex items-center gap-1.5')}
          >
            {page.label}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
          </a>
        ) : (
          <NavLink
            key={page.to}
            to={page.to}
            end={page.end}
            onClick={() =>
              track('Nav Clicked', { to: page.to, source: 'top_nav' })
            }
            className={({ isActive }) =>
              cn(linkClassName, isActive && 'font-semibold text-foreground')
            }
          >
            {page.label}
          </NavLink>
        ),
      )}
    </nav>
  )
}

function ChatHistoryNav({ onNavigate }: { onNavigate: () => void }) {
  const { chatList, newChatDisabled, startNewChat, selectChat } = useTomiChat()

  return (
    <div className="mb-4">
      <p className={cn(sectionTitleClassName, 'mb-2')}>My chat</p>
      <button
        type="button"
        className="flex w-full cursor-pointer items-center gap-2 rounded-md px-1 py-1.5 text-left text-sm text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        disabled={newChatDisabled}
        onClick={() => {
          startNewChat()
          onNavigate()
        }}
      >
        <Plus className="h-4 w-4 shrink-0" aria-hidden />
        New chat
      </button>
      <nav
        className="flex max-h-64 flex-col overflow-y-auto"
        aria-label="My chat"
      >
        {chatList.map((chat) => (
          <button
            key={chat.id}
            type="button"
            aria-current={chat.active ? 'true' : undefined}
            onClick={() => {
              selectChat(chat.id)
              onNavigate()
            }}
            className={cn(
              'flex w-full cursor-pointer items-center gap-2 rounded-md px-1 py-1.5 text-left text-sm text-muted-foreground hover:text-foreground',
              chat.active && 'text-foreground',
            )}
          >
            <FileText className="h-4 w-4 shrink-0" aria-hidden />
            <span className="truncate">{chat.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

const RESUME_TITLE = 'Tomas Babjak, Senior Full-stack Engineer'
const ASK_TOMI_TITLE = 'Ask Tomi'

const MOBILE_BREAKPOINT = '(max-width: 1023px)'

function getIsMobileViewport() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(MOBILE_BREAKPOINT).matches
}

export function AppShell() {
  const { sidebarCollapsed, setSidebarCollapsed } = useTheme()
  const { pathname } = useLocation()
  const isResume = pathname === '/'
  const isAskTomi = pathname.replace(/\/$/, '') === '/ask-tomi'
  const [isMobile, setIsMobile] = useState(getIsMobileViewport)
  const mobileMenuOpen = isMobile && !sidebarCollapsed

  const closeMobileMenu = () => {
    if (window.matchMedia(MOBILE_BREAKPOINT).matches) {
      setSidebarCollapsed(true)
    }
  }

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia(MOBILE_BREAKPOINT)
    const sync = (event: MediaQueryListEvent | MediaQueryList) => {
      setIsMobile(event.matches)
    }
    sync(media)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileMenuOpen])

  useEffect(() => {
    document.title = isAskTomi ? ASK_TOMI_TITLE : RESUME_TITLE
  }, [isAskTomi])

  const menuPanel = (
    <>
      <div className="mb-3 flex items-center justify-between">
        <p className={sectionTitleClassName}>
          Pages
        </p>
        <Button
          variant="ghost"
          size="icon"
          className="hidden lg:inline-flex"
          aria-label="Collapse sidebar"
          onClick={() => setSidebarCollapsed(true)}
        >
          <PanelLeftClose className="h-4 w-4" />
        </Button>
      </div>
      <nav className="mb-4 flex flex-col gap-2" aria-label="Pages">
        {pages.map((page) =>
          page.kind === 'external' ? (
            <a
              key={page.href}
              href={page.href}
              target="_blank"
              rel="noreferrer"
              title="Opens in a new tab"
              onClick={() => {
                track('Nav Clicked', { to: page.href, source: 'sidebar' })
                closeMobileMenu()
              }}
              className={navItemClassName({ isActive: false })}
            >
              <span className="flex items-center justify-between gap-2">{page.label}<ExternalLink className="h-4 w-4 shrink-0" aria-hidden /></span>
            </a>
          ) : (
            <NavLink
              key={page.to}
              to={page.to}
              end={page.end}
              onClick={() => {
                track('Nav Clicked', { to: page.to, source: 'sidebar' })
                closeMobileMenu()
              }}
              className={navItemClassName}
            >
              {page.label}
            </NavLink>
          ),
        )}
      </nav>

      <div className="mt-6 border-t border-border/60 pt-4">
        {isAskTomi && <ChatHistoryNav onNavigate={closeMobileMenu} />}
        <NavLink
          to="/privacy"
          onClick={() => {
            track('Nav Clicked', { to: '/privacy', source: 'sidebar' })
            closeMobileMenu()
          }}
          className={({ isActive }) =>
            cn(
              'text-xs text-muted-foreground underline-offset-4 hover:underline',
              isActive && 'text-foreground underline',
            )
          }
        >
          Privacy
        </NavLink>
      </div>
    </>
  )

  return (
    <div
      className={cn(
        'relative',
        isResume ? 'bg-background' : 'lg:grid lg:grid-cols-[auto_1fr]',
        isAskTomi
          ? 'flex h-dvh max-h-dvh flex-col overflow-hidden'
          : 'min-h-screen',
      )}
    >
      {!isResume && (
        <>
          <MazeLightBackground />
          <IfsBackground />
        </>
      )}
      <aside
        className={cn(
          'relative z-30 shrink-0 border-b border-border/80 bg-card/70 pt-[env(safe-area-inset-top)] backdrop-blur-md',
          !isResume &&
            'transition-[width,padding] duration-300 lg:min-h-screen lg:border-b-0 lg:border-r lg:pt-0',
          !isResume && (sidebarCollapsed ? 'lg:w-[4.5rem]' : 'lg:w-72'),
        )}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-4">
          <NavLink
            to="/"
            onClick={() => {
              track('Nav Clicked', { to: '/', source: 'brand' })
              closeMobileMenu()
            }}
            className={cn(
              'flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring',
              !isResume && sidebarCollapsed && 'lg:justify-center lg:w-full',
            )}
          >
            <BrandLogo className="theme-orb h-10 w-10 shrink-0 overflow-hidden rounded-xl" />
            <div
              className={cn(
                'animate-rise',
                !isResume && sidebarCollapsed && 'lg:hidden',
              )}
            >
              <p className="font-display text-lg font-semibold leading-none">
                babjatom
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Tomi Babjak · Full Stack Engineer
              </p>
            </div>
          </NavLink>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Toggle sidebar"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          {isResume && !isMobile && <TopNav />}
        </div>

        {!isResume && !isMobile && (
          <div className="px-4 pb-4">
            {!sidebarCollapsed && menuPanel}

            {sidebarCollapsed && (
              <div className="flex flex-col items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Expand sidebar"
                  onClick={() => setSidebarCollapsed(false)}
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </Button>
                <NavLink
                  to="/privacy"
                  onClick={() => {
                    track('Nav Clicked', { to: '/privacy', source: 'sidebar' })
                    closeMobileMenu()
                  }}
                  className={({ isActive }) =>
                    cn(
                      'mt-2 text-[10px] text-muted-foreground underline-offset-2 hover:underline',
                      isActive && 'text-foreground underline',
                    )
                  }
                >
                  Privacy
                </NavLink>
              </div>
            )}
          </div>
        )}
      </aside>

      {mobileMenuOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-background/60 backdrop-blur-[2px]"
            aria-label="Dismiss menu"
            onClick={() => setSidebarCollapsed(true)}
          />
          <div
            className="fixed inset-x-0 bottom-0 top-[calc(env(safe-area-inset-top)+4.5rem)] z-50 overflow-y-auto border-b border-border/80 bg-card px-4 py-4 shadow-lg"
            role="dialog"
            aria-label="Pages menu"
          >
            {menuPanel}
          </div>
        </>
      )}

      <main
        className={cn(
          'relative z-10',
          isAskTomi
            ? 'flex min-h-0 flex-1 flex-col px-3 pt-3 sm:px-6 sm:pt-6 lg:min-h-0 lg:px-6 lg:py-8'
            : 'px-3 py-3 sm:px-6 sm:py-6 lg:px-10 lg:py-8',
        )}
      >
        <Outlet />
      </main>
    </div>
  )
}
