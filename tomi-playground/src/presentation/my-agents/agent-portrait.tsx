import type { ReactNode } from 'react'
import type { AgentId } from './agents'

const line = {
  fill: 'none',
  strokeWidth: 4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** What tells the four robots apart. Drawn over the shared head and body. */
const outfits: Record<AgentId, ReactNode> = {
  // Shirt collar and tie
  cto: (
    <>
      <path d="M62 122 80 138 98 122" className="stroke-primary-foreground" {...line} />
      <path d="M75 138h10l-2 7 5 21H72l5-21z" className="fill-primary-foreground" />
    </>
  ),
  // Beret and paintbrush
  designer: (
    <>
      <path d="M36 50c-4-20 20-32 46-31 28 1 46 13 42 25-3 8-20 6-42 6z" className="fill-accent" />
      <path d="m84 20 4-9" className="stroke-accent" {...line} />
      <path d="m126 158 15-39" className="stroke-foreground" {...line} strokeWidth={5} />
      <path d="M137 119c-3-9 3-13 9-21 3 10 5 18-1 24z" className="fill-accent" />
    </>
  ),
  // Headphones and code on the chest
  swe: (
    <>
      <path d="M34 72V62a46 42 0 0 1 92 0v10" className="stroke-accent" {...line} strokeWidth={6} />
      <rect x="25" y="66" width="14" height="28" rx="6" className="fill-accent" />
      <rect x="121" y="66" width="14" height="28" rx="6" className="fill-accent" />
      <path d="m68 137-9 9 9 9M92 137l9 9-9 9M84 133l-8 26" className="stroke-primary-foreground" {...line} />
    </>
  ),
  // Magnifying glass and a check mark
  qa: (
    <>
      <path d="m66 145 10 10 19-20" className="stroke-primary-foreground" {...line} strokeWidth={5} />
      <path d="m128 124 11 28" className="stroke-foreground" {...line} strokeWidth={7} />
      <circle cx="121" cy="106" r="18" className="fill-card/70 stroke-accent" strokeWidth={6} />
    </>
  ),
}

/** Decorative: the role next to it says who this is. */
export function AgentPortrait({ id }: { id: AgentId }) {
  const hasAntenna = id === 'cto' || id === 'qa'
  return (
    <svg viewBox="0 0 160 160" aria-hidden className="h-full w-full">
      {hasAntenna ? (
        <>
          <path d="M80 40V25" className="stroke-primary" {...line} />
          <circle cx="80" cy="21" r="6" className="fill-accent" />
        </>
      ) : null}
      <path d="M30 170v-22c0-15 11-26 26-26h48c15 0 26 11 26 26v22z" className="fill-primary" />
      <rect x="69" y="106" width="22" height="18" className="fill-primary/60" />
      <rect x="36" y="40" width="88" height="70" rx="22" className="fill-primary" />
      <rect x="46" y="54" width="68" height="42" rx="15" className="fill-background" />
      <circle cx="66" cy="71" r="6" className="fill-foreground" />
      <circle cx="94" cy="71" r="6" className="fill-foreground" />
      <path d="M71 84q9 6 18 0" className="stroke-foreground" {...line} strokeWidth={3} />
      {outfits[id]}
    </svg>
  )
}
