import { Dices, ExternalLink, Menu } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { track } from '@/infrastructure/analytics'
import { ContactPill } from '@/presentation/resume/contact-pill'
import { BrandLogo } from '@/presentation/shared/brand-logo'
import { DesignStyleMenu } from '@/presentation/design-style/design-style-menu'
import { useTheme } from '@/presentation/theme/theme-provider'
import type { ShellPage } from './app-shell'

export function ResumeHeader({ pages }: { pages: ShellPage[] }) {
  const { randomizeTheme } = useTheme()
  const { pathname } = useLocation()

  return (
    <header data-surface="header" className="sticky top-0 z-30 bg-background/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-3xl items-center justify-between px-6 sm:px-10">
        <Link
          to="/"
          onClick={() => track('Nav Clicked', { to: '/', source: 'brand' })}
          className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BrandLogo className="h-7 w-7 shrink-0 overflow-hidden rounded-lg" />
          <span className="font-medium">Tomas Babjak</span>
        </Link>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-(--resume-control-radius)"
            aria-label="Random theme"
            title="Random theme"
            onClick={randomizeTheme}
          >
            <Dices className="h-5 w-5" />
          </Button>
          <DesignStyleMenu />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-(--resume-control-radius)"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-52 rounded-(--resume-panel-radius) p-2">
              {pages.map((page) =>
                page.kind === 'external' ? (
                  <DropdownMenuItem
                    key={page.href}
                    asChild
                    className="rounded-(--resume-control-radius) px-3"
                  >
                    <a
                      href={page.href}
                      target="_blank"
                      rel="noreferrer"
                      title="Opens in a new tab"
                      className="flex items-center justify-between gap-2"
                      onClick={() =>
                        track('Nav Clicked', {
                          to: page.href,
                          source: 'resume_menu',
                        })
                      }
                    >
                      {page.label}
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden />
                    </a>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    key={page.to}
                    asChild
                    className="rounded-(--resume-control-radius) px-3"
                  >
                    <Link
                      to={page.to}
                      aria-current={pathname === page.to ? 'page' : undefined}
                      className="aria-[current=page]:font-semibold"
                      onClick={() =>
                        track('Nav Clicked', {
                          to: page.to,
                          source: 'resume_menu',
                        })
                      }
                    >
                      {page.label}
                    </Link>
                  </DropdownMenuItem>
                ),
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <ContactPill />
    </header>
  )
}
