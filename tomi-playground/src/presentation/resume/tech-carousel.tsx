import { TECH_LOGOS, type TechLogo } from './tech-logos'

function LogoItem({ logo }: { logo: TechLogo }) {
  return (
    <li className="flex shrink-0 items-center gap-2.5 px-5 text-muted-foreground transition-colors hover:text-foreground sm:px-7">
      <svg
        viewBox={logo.viewBox}
        className="h-7 w-7 shrink-0"
        fill="currentColor"
        aria-hidden
      >
        {logo.paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
      <span className="whitespace-nowrap text-sm font-medium">{logo.name}</span>
    </li>
  )
}

/**
 * Endless row of tool logos. The second list only fills the loop, so it is
 * hidden from screen readers. With reduced motion the first list wraps instead.
 */
export function TechCarousel() {
  return (
    <section aria-label="Tech I use" className="tech-carousel">
      <div className="tech-carousel-track">
        <ul className="tech-carousel-list">
          {TECH_LOGOS.map((logo) => (
            <LogoItem key={logo.name} logo={logo} />
          ))}
        </ul>
        <ul className="tech-carousel-list tech-carousel-copy" aria-hidden>
          {TECH_LOGOS.map((logo) => (
            <LogoItem key={logo.name} logo={logo} />
          ))}
        </ul>
      </div>
    </section>
  )
}
