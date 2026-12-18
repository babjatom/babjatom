import { cn } from '@/lib/utils'
import { BRAND_MARK_PATHS, BRAND_MARK_STROKE_WIDTH } from './brand-mark'

type BrandLogoProps = {
  className?: string
}

/** The ">TB_" prompt mark. Tile uses the theme primary, strokes the primary foreground. */
export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="112 122 800 780"
      role="img"
      aria-label="TB logo"
      className={cn('block', className)}
    >
      <rect
        x="112"
        y="122"
        width="800"
        height="780"
        fill="hsl(var(--primary))"
      />
      <g
        fill="none"
        stroke="hsl(var(--primary-foreground))"
        strokeWidth={BRAND_MARK_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {BRAND_MARK_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  )
}
