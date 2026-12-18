import { cn } from '@/lib/utils'

type BrandLogoProps = {
  className?: string
}

/** The ">TB_" prompt mark: white strokes on a black tile. */
export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="112 122 800 780"
      role="img"
      aria-label="TB logo"
      className={cn('block', className)}
    >
      <rect x="112" y="122" width="800" height="780" fill="#000" />
      <g
        fill="none"
        stroke="#fff"
        strokeWidth="44"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M170 428 L252 510 L170 592" />
        <path d="M326 428 H450 M384 428 V596" />
        <path d="M518 428 V596 H588 A43 43 0 0 0 588 510 H518 M518 428 H578 A41 41 0 0 1 578 510" />
        <path d="M708 596 H854" />
      </g>
    </svg>
  )
}
