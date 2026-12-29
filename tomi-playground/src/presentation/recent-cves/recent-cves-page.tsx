import { type ReactNode, useEffect, useId, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cveUrl, type Cve, type CveSeverity } from '@/domain/cve'
import { technologies, type Technology } from '@/domain/technologies'
import { type CveColumnId, track } from '@/infrastructure/analytics'
import {
  newestCves,
  popularCves,
  type LoadCvePage,
} from '@/infrastructure/cve-pages'
import { cn } from '@/lib/utils'
import { useCveList } from './use-cve-list'

const severityClassNames: Record<CveSeverity, string> = {
  Critical: 'border-destructive bg-destructive text-destructive-foreground',
  High: 'border-destructive bg-destructive/15',
  Medium: 'border-primary bg-primary/15',
  Low: 'bg-secondary text-secondary-foreground',
  None: 'bg-secondary text-secondary-foreground',
}

const publishedFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const badgeClassName =
  'shrink-0 rounded-md border px-2 py-0.5 text-xs font-semibold'

function SeverityBadge({ cve }: { cve: Cve }) {
  return (
    <span
      className={cn(
        badgeClassName,
        cve.severity ? severityClassNames[cve.severity] : 'text-muted-foreground',
      )}
    >
      {cve.severity ? `${cve.severity} ${cve.score?.toFixed(1)}` : 'Not scored'}
    </span>
  )
}

function CveCard({ cve, onOpen }: { cve: Cve; onOpen: () => void }) {
  return (
    <Card className="flex min-w-0 flex-col gap-2 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <SeverityBadge cve={cve} />
        {cve.exploited ? (
          <span className={cn(badgeClassName, severityClassNames.Critical)}>
            Used in attacks
          </span>
        ) : null}
        <a
          href={cveUrl(cve.id)}
          target="_blank"
          rel="noreferrer"
          title="Opens in a new tab"
          onClick={onOpen}
          className="inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
        >
          {cve.id}
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
        </a>
        <p className="basis-full text-xs text-muted-foreground">
          {cve.sightings ? `Seen ${cve.sightings} times in a year · ` : null}
          Published{' '}
          <time dateTime={cve.publishedAt}>
            {publishedFormat.format(new Date(cve.publishedAt))}
          </time>
        </p>
      </div>
      {cve.title ? (
        <h3 className="font-display text-lg font-semibold leading-snug break-words">
          {cve.title}
        </h3>
      ) : null}
      {cve.product ? (
        <p className="text-sm font-medium break-words">{cve.product}</p>
      ) : null}
      <p className="line-clamp-3 text-sm text-muted-foreground break-words">
        {cve.description}
      </p>
    </Card>
  )
}

function LoadingCards() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          data-surface="card"
          className="h-36 rounded-xl border bg-card motion-safe:animate-pulse"
        />
      ))}
    </div>
  )
}

function CveColumn({
  column,
  technology,
  title,
  description,
  emptyText,
  firstPage,
}: {
  column: CveColumnId
  /** Technology id, or `everything`. */
  technology: string
  title: string
  description: ReactNode
  emptyText: string
  firstPage: LoadCvePage
}) {
  const headingId = useId()
  const { cves, status, hasMore, loadMore } = useCveList(firstPage)
  const isLoading = status === 'loading'

  useEffect(() => {
    if (status === 'error') track('Cve List Failed', { column, technology })
  }, [status, column, technology])

  return (
    <section aria-labelledby={headingId} className="flex min-w-0 flex-col gap-4">
      <div>
        <h2 id={headingId} className="font-display text-2xl font-semibold">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground lg:min-h-15 xl:min-h-10">
          {description}
        </p>
      </div>

      <p role="status" className="sr-only">
        {isLoading ? `Loading CVEs: ${title}` : ''}
      </p>

      {cves.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {cves.map((cve) => (
            <li key={cve.id}>
              <CveCard
                cve={cve}
                onOpen={() =>
                  track('Cve Opened', { cve_id: cve.id, column, technology })
                }
              />
            </li>
          ))}
        </ul>
      ) : null}

      {isLoading && cves.length === 0 ? <LoadingCards /> : null}

      {status === 'ready' && cves.length === 0 ? (
        <p data-surface="card" className="rounded-xl border bg-card p-4 text-sm">{emptyText}</p>
      ) : null}

      {status === 'error' ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>The CVEs did not load. Check your connection and try again.</p>
          <Button type="button" variant="outline" onClick={() => void loadMore()}>
            Try again
          </Button>
        </div>
      ) : null}

      {cves.length > 0 && hasMore && status !== 'error' ? (
        <Button
          type="button"
          variant="outline"
          className="self-center"
          disabled={isLoading}
          onClick={() => {
            track('Cve Show More Clicked', { column, technology })
            void loadMore()
          }}
        >
          {isLoading ? 'Loading…' : 'Show more'}
        </Button>
      ) : null}
    </section>
  )
}

function TechnologyChips({
  selected,
  onSelect,
}: {
  selected?: Technology
  onSelect: (technology?: Technology) => void
}) {
  const chip = (label: string, technology?: Technology) => {
    const isSelected = selected?.id === technology?.id
    return (
      <button
        key={label}
        type="button"
        aria-pressed={isSelected}
        data-surface="chip"
        className={cn(
          'shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isSelected
            ? 'bg-primary font-medium text-primary-foreground'
            : 'bg-card hover:bg-secondary',
        )}
        onClick={() => onSelect(isSelected ? undefined : technology)}
      >
        {label}
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-label="Filter by technology"
      // One row that scrolls sideways on phones.
      className="-mx-3 flex gap-2 overflow-x-auto px-3 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
      {chip('Everything')}
      {technologies.map((technology) => chip(technology.label, technology))}
    </div>
  )
}

const sourceLinkClassName = 'underline underline-offset-4 hover:text-foreground'

export function RecentCvesPage() {
  const [technology, setTechnology] = useState<Technology>()
  const technologyId = technology?.id ?? 'everything'

  const selectTechnology = (next?: Technology) => {
    if (next?.id === technology?.id) return
    track('Cve Technology Selected', { technology: next?.id ?? 'everything' })
    setTechnology(next)
  }

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8">
      <header className="animate-rise">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Recent CVEs
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          A CVE is a public ID for a known security vulnerability.
        </p>
      </header>

      <TechnologyChips selected={technology} onSelect={selectTechnology} />

      <div className="grid items-start gap-x-6 gap-y-10 lg:grid-cols-2">
        <CveColumn
          key={`popular-${technology?.id}`}
          column="popular"
          technology={technologyId}
          title="Most popular"
          description={
            <>
              Dangerous CVEs from the last 2 years with the most attention in
              the last 12 months, counted by{' '}
              <a
                href="https://vulnerability.circl.lu/"
                target="_blank"
                rel="noreferrer"
                className={sourceLinkClassName}
              >
                CIRCL
              </a>
              . CISA reports which ones are used in attacks.
            </>
          }
          emptyText={`No ${technology?.label ?? ''} CVE is among the most popular ones of the last year.`}
          firstPage={popularCves(technology)}
        />
        <CveColumn
          key={`all-${technology?.id}`}
          column="all"
          technology={technologyId}
          title="All"
          description={
            technology ? (
              `The newest published CVEs for ${technology.label}, found by CIRCL.`
            ) : (
              <>
                Every newly published CVE from the{' '}
                <a
                  href="https://github.com/CVEProject/cvelistV5"
                  target="_blank"
                  rel="noreferrer"
                  className={sourceLinkClassName}
                >
                  official CVE list
                </a>
                , across all products.
              </>
            )
          }
          emptyText={`No CVE found for ${technology?.label ?? 'any product'}.`}
          firstPage={newestCves(technology)}
        />
      </div>
    </div>
  )
}
