import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import plotsCreateEvent from '@/assets/plots/create-event.webp'
import plotsMap from '@/assets/plots/map.webp'
import plotsTickets from '@/assets/plots/tickets.webp'
import elitebrainsHome from '@/assets/elitebrains/home.webp'
import rabbitHome from '@/assets/rabbit/home.webp'
import guruHomeValue from '@/assets/propertyguru/home-value.webp'
import guruListings from '@/assets/propertyguru/listings.webp'
import guruSearch from '@/assets/propertyguru/search.webp'
import { track } from '@/infrastructure/analytics'
import { ADSB_URL } from '@/presentation/adsb-radar/adsb-url'
import { RadarOverlay } from './radar-overlay'
import type { ResumeProject } from './resume-content'
import { TECH_LOGOS } from './tech-logos'
import { useSectionView } from './use-section-view'

/** Drawn radar that shows until the live one has loaded. */
function RadarArt() {
  return (
    <svg
      viewBox="0 0 400 225"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <g fill="none" stroke="hsl(var(--primary) / 0.45)">
        {[35, 70, 105, 140, 175].map((r) => (
          <circle key={r} cx="200" cy="112" r={r} />
        ))}
        <path d="M0 112H400M200 0V225" stroke="hsl(var(--primary) / 0.25)" />
      </g>
      <path
        className="radar-sweep"
        d="M200 112 L200 -88 A200 200 0 0 1 341 -29 Z"
        fill="hsl(var(--primary) / 0.22)"
      />
      <g fill="hsl(var(--foreground))">
        {[
          [255, 70, 40],
          [130, 85, 110],
          [285, 160, 300],
          [160, 170, 200],
        ].map(([x, y, turn]) => (
          <path
            key={x}
            d="M0 -8 L2 -2 L9 3 L2 2 L1 7 L3 9 L-3 9 L-1 7 L-2 2 L-9 3 L-2 -2 Z"
            transform={`translate(${x} ${y}) rotate(${turn})`}
          />
        ))}
      </g>
    </svg>
  )
}

/**
 * The live radar. It ignores the pointer, so the map does not catch the page
 * scroll. A click on the picture opens the radar overlay, where the map is usable.
 * On a phone it draws at twice the size and shrinks, so the radar's own buttons
 * do not cover the map.
 */
function LiveRadar({ onOpen }: { onOpen: (opener: HTMLElement) => void }) {
  return (
    <>
      <RadarArt />
      <iframe
        title="Live ADS-B radar"
        src={ADSB_URL}
        loading="lazy"
        tabIndex={-1}
        className="pointer-events-none absolute left-0 top-0 h-[200%] w-[200%] origin-top-left scale-50 border-0 sm:h-full sm:w-full sm:scale-100"
      />
      <button
        type="button"
        aria-label="Open the live radar"
        aria-haspopup="dialog"
        onClick={(event) => onOpen(event.currentTarget)}
        className="absolute inset-0 cursor-pointer rounded-(--resume-card-radius) outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      />
    </>
  )
}

type AppScreen = { src: string; alt: string; height: number }

/**
 * Public App Store screenshots by project id, all 600 px wide. Listings
 * id1633178565 (Plots) and id482524585 (PropertyGuru). See NOTICE.md.
 */
const APP_SCREENS: Record<string, AppScreen[]> = {
  plots: [
    { src: plotsMap, alt: 'Plots app: map of events nearby', height: 1067 },
    { src: plotsCreateEvent, alt: 'Plots app: creating an event', height: 1067 },
    { src: plotsTickets, alt: 'Plots app: event page with tickets', height: 1067 },
  ],
  propertyguru: [
    { src: guruListings, alt: 'PropertyGuru app: property listings', height: 1304 },
    { src: guruSearch, alt: 'PropertyGuru app: search with nearby places', height: 1304 },
    { src: guruHomeValue, alt: 'PropertyGuru app: tracking a home’s value', height: 1304 },
  ],
}

function AppScreens({ screens }: { screens: AppScreen[] }) {
  return (
    <div className="grid h-full grid-cols-3 items-start gap-[2.5%] px-[4%] pt-[5%]">
      {screens.map((screen) => (
        <img
          key={screen.src}
          src={screen.src}
          alt={screen.alt}
          width={600}
          height={screen.height}
          loading="lazy"
          className="h-auto w-full rounded-[calc(var(--resume-image-radius)*0.5)] sm:rounded-(--resume-image-radius)"
        />
      ))}
    </div>
  )
}

/** Public home pages by project id, all 1440x810. See NOTICE.md. */
const WEBSITE_SCREENS: Record<string, { src: string; alt: string }> = {
  elitebrains: { src: elitebrainsHome, alt: 'Elitebrains website: home page' },
  rabbit: {
    src: rabbitHome,
    alt: 'Rabbit Care website: home page',
  },
}

function WebsiteScreen({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      width={1440}
      height={810}
      loading="lazy"
      className="h-full w-full object-cover object-top"
    />
  )
}

function CompanyArt({ project }: { project: ResumeProject }) {
  const logos = TECH_LOGOS.filter((logo) => project.stack.includes(logo.name))
  return (
    <div
      className="flex h-full flex-col items-center justify-center gap-6 px-6"
      aria-hidden
    >
      <span className="text-center font-display text-4xl font-bold tracking-tight sm:text-6xl">
        {project.name}
      </span>
      <span className="flex flex-wrap justify-center gap-5 text-foreground/70">
        {logos.map((logo) => (
          <svg
            key={logo.name}
            viewBox={logo.viewBox}
            className="h-6 w-6"
            fill="currentColor"
          >
            {logo.paths.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        ))}
      </span>
    </div>
  )
}

export function ProjectCard({ project }: { project: ResumeProject }) {
  const screens = APP_SCREENS[project.id]
  const website = WEBSITE_SCREENS[project.id]
  const { link } = project
  const titleRef = useSectionView<HTMLHeadingElement>(project.id)
  const isRadar = project.id === 'adsb-radar'
  const location = useLocation()
  const navigate = useNavigate()
  // Kept in the history entry, so Back on a phone closes the radar.
  const radarOpen = isRadar && Boolean(location.state?.radarOpen)
  const radarOpener = useRef<HTMLElement | null>(null)
  const openRadar = (source: 'picture' | 'text', opener: HTMLElement) => {
    radarOpener.current = opener
    track('Resume Radar Opened', { source })
    navigate(location.pathname, { state: { radarOpen: true } })
  }
  const trackLink = (source: 'picture' | 'text') => {
    if (!link) return
    track('Resume Project Link Clicked', {
      project_id: project.id,
      destination: link.kind,
      source,
    })
  }
  return (
    <article aria-labelledby={`project-${project.id}`}>
      <div className="resume-card relative aspect-[16/9] overflow-hidden rounded-(--resume-card-radius)">
        <div className="theme-mesh absolute inset-0 opacity-60" />
        <div className="relative h-full">
          {isRadar ? (
            <LiveRadar onOpen={(opener) => openRadar('picture', opener)} />
          ) : screens ? (
            <AppScreens screens={screens} />
          ) : website ? (
            <WebsiteScreen {...website} />
          ) : (
            <CompanyArt project={project} />
          )}
        </div>
        {link && (
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${project.name} ${link.kind === 'app_store' ? 'on the App Store' : 'website'} in a new tab`}
            onClick={() => trackLink('picture')}
            className="absolute inset-0 rounded-(--resume-card-radius) outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          />
        )}
      </div>
      <div className="mt-4 px-2 sm:px-6">
      <div className="flex items-baseline justify-between gap-4">
        <h3
          ref={titleRef}
          id={`project-${project.id}`}
          className="font-display text-xl font-semibold"
        >
          {project.name}
        </h3>
        <p className="shrink-0 text-sm text-muted-foreground">{project.years}</p>
      </div>
      <p className="mt-1 text-muted-foreground">{project.kind}</p>
      <details
        className="group mt-3"
        onToggle={(event) => {
          if (event.currentTarget.open) {
            track('Resume Project Opened', { project_id: project.id })
          }
        }}
      >
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          What I did
          <span className="sr-only"> at {project.name}</span>
          <ChevronDown
            className="h-4 w-4 transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-foreground/90">
          {project.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">
          {project.stack.join(', ')}
        </p>
      </details>
      {isRadar && (
        <>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => openRadar('text', event.currentTarget)}
            className="mt-3 flex w-fit cursor-pointer items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Open the radar
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </button>
          <RadarOverlay
            open={radarOpen}
            onClose={() => navigate(location.pathname, { replace: true })}
            onClosed={() => radarOpener.current?.focus()}
          />
        </>
      )}
      {link && (
        <a
          href={link.href}
          target="_blank"
          rel="noreferrer"
          title="Opens in a new tab"
          onClick={() => trackLink('text')}
          className="mt-3 flex w-fit items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {link.label}
          <span className="sr-only">: {project.name}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
      )}
      </div>
    </article>
  )
}
