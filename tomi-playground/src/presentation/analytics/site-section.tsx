import { useId, useState, type ReactNode } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  XAxis,
  YAxis,
} from 'recharts'
import { ChevronDown, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  SITE_RANGES,
  changePercent,
  topWithOther,
  viewBars,
  type NamedCount,
  type SiteRange,
  type SiteStats,
  type Totals,
} from '@/domain/site-stats'
import { track } from '@/infrastructure/analytics'
import { cn } from '@/lib/utils'
import { useTheme } from '@/presentation/theme/theme-provider'
import { LINE_COLORS, MAIN_COLOR, QUIET_COLOR, number } from './stats-format'
import { useSiteStats } from './use-site-stats'

const PAGE_NAMES: Record<string, string> = {
  '/': 'Resume',
  '/ask-tomi': 'Ask Tomi',
  '/adsb-radar': 'ADS-B radar',
  '/theme-playground': 'Theme Playground',
  '/analytics': 'Analytics',
  '/dos-games': 'Dos games',
  '/cves': 'Recent CVEs',
  '/my-agents': 'My agents',
  '/privacy': 'Privacy',
}

const RANGE_TEXT: Record<SiteRange, string> = {
  '24h': 'the last 24 hours',
  '7d': 'the last 7 days',
  '30d': 'the last 30 days',
}

const regionNames = new Intl.DisplayNames('en', { type: 'region' })
function countryName(code: string) {
  // XX is "no country" and T1 is the Tor network.
  if (!/^[A-Z]{2}$/.test(code) || code === 'XX') return 'Unknown'
  return regionNames.of(code) ?? code
}

const dayText = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const hourText = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

const share = (count: number, total: number) =>
  total ? `${Math.round((count / total) * 100)}%` : '0%'
const sum = (list: NamedCount[]) => list.reduce((total, { count }) => total + count, 0)

function BigNumber({ label, stats, field }: { label: string; stats: SiteStats; field: keyof Totals }) {
  const change = changePercent(stats, field)
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-semibold sm:text-3xl">{number(stats.now[field])}</dd>
      {change === null ? null : (
        <dd className="text-xs text-muted-foreground">
          {change > 0 ? '+' : ''}
          {change}% from the period before
        </dd>
      )}
    </div>
  )
}

function ViewsChart({ stats }: { stats: SiteStats }) {
  const daily = stats.range === '30d'
  const bars = viewBars(stats).map((bar) => {
    const date = new Date(bar.at * 1000)
    return {
      ...bar,
      label: daily ? dayText.format(date) : `${dayText.format(date)}, ${hourText.format(date)}`,
    }
  })
  // A label at each midnight in the week view keeps the days readable.
  const midnights = bars
    .filter(({ at }) => new Date(at * 1000).getHours() === 0)
    .map(({ at }) => at)

  return (
    <div role="img" aria-label={`Page views for each ${daily ? 'day' : 'hour'} in ${RANGE_TEXT[stats.range]}`}>
      <ChartContainer
        config={{ views: { label: 'Page views' } }}
        className="aspect-auto h-48 w-full min-w-0"
      >
        <BarChart data={bars} margin={{ top: 8, right: 0 }} barCategoryGap="15%">
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="at"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            ticks={stats.range === '7d' ? midnights : undefined}
            minTickGap={16}
            tickFormatter={(at: number) =>
              (stats.range === '24h' ? hourText : dayText).format(new Date(at * 1000))
            }
          />
          <YAxis allowDecimals={false} width={32} tickLine={false} axisLine={false} />
          <ChartTooltip
            content={
              <ChartTooltipContent labelFormatter={(_, payload) => payload?.[0]?.payload?.label} />
            }
          />
          <Bar
            dataKey="views"
            fill={MAIN_COLOR}
            radius={stats.range === '7d' ? 0 : [3, 3, 0, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ChartContainer>
    </div>
  )
}

function SmallCard({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  const id = useId()
  return (
    <Card role="group" aria-labelledby={id} className="flex min-w-0 flex-col gap-3 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 id={id} className="font-medium">
          {title}
        </h3>
        <span className="text-xs text-muted-foreground">{note}</span>
      </div>
      {children}
    </Card>
  )
}

const TOP_COUNTRIES = 5

type Slice = NamedCount & { fill: string }

function ColorList({ slices, total = sum(slices) }: { slices: Slice[]; total?: number }) {
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {slices.map(({ name, count, fill }) => (
        <li key={name} className="flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: fill }} />
          <span className="min-w-0 flex-1 truncate">{name}</span>
          <span className="tabular-nums text-muted-foreground">
            {number(count)} ({share(count, total)})
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The largest countries, and a button that opens the rest. */
function CountryList({ slices }: { slices: Slice[] }) {
  const [open, setOpen] = useState(false)
  const hidden = slices.length - TOP_COUNTRIES
  return (
    <div className="flex flex-col gap-1">
      <ColorList
        slices={open ? slices : slices.slice(0, TOP_COUNTRIES)}
        total={sum(slices)}
      />
      {hidden > 0 ? (
        <Button
          variant="ghost"
          size="sm"
          className="-mx-2 justify-start px-2 text-muted-foreground"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <ChevronDown
            className={cn('h-4 w-4 transition-transform', open && 'rotate-180')}
            aria-hidden
          />
          {open ? 'Show less' : `${hidden} more`}
        </Button>
      ) : null}
    </div>
  )
}

/** A ranked list with a bar behind each name. With `onPick`, each name is a toggle. */
function BarList({
  entries,
  picked,
  onPick,
}: {
  entries: NamedCount[]
  picked?: string | null
  onPick?: (name: string) => void
}) {
  const largest = Math.max(...entries.map(({ count }) => count))
  return (
    <ol className="flex flex-col gap-1.5 text-sm">
      {entries.map(({ name, count }) => {
        const row = (
          <>
            <span
              aria-hidden
              className={cn(
                'absolute inset-y-0 left-0 rounded-md bg-primary/20',
                name === picked && 'bg-primary/50',
              )}
              style={{ width: `${(count / largest) * 100}%` }}
            />
            <span className="relative min-w-0 truncate">{name}</span>
            <span className="relative tabular-nums">{number(count)}</span>
          </>
        )
        const rowClassName =
          'relative flex w-full justify-between gap-2 overflow-hidden rounded-md px-2 py-1 text-left'
        return (
          <li key={name}>
            {onPick ? (
              <button
                type="button"
                aria-pressed={name === picked}
                onClick={() => onPick(name)}
                className={cn(
                  rowClassName,
                  'cursor-pointer hover:bg-primary/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                )}
              >
                {row}
              </button>
            ) : (
              <div className={rowClassName}>{row}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function DeviceSplit({ devices }: { devices: NamedCount[] }) {
  const total = sum(devices)
  const phone = devices.find(({ name }) => name === 'phone')?.count ?? 0
  return (
    <div className="mt-auto text-xs text-muted-foreground">
      <div aria-hidden className="mb-1.5 flex h-2 gap-0.5 overflow-hidden rounded-full">
        <span style={{ width: share(phone, total), background: MAIN_COLOR }} />
        <span className="flex-1" style={{ background: QUIET_COLOR }} />
      </div>
      <p className="flex justify-between gap-2">
        <span>Phone or tablet {share(phone, total)}</span>
        <span>Desktop {share(total - phone, total)}</span>
      </p>
    </div>
  )
}

function SiteCharts({
  stats,
  onPickSource,
}: {
  stats: SiteStats
  onPickSource: (source: string) => void
}) {
  const { theme } = useTheme()
  const isDark = Number(theme.tokens.card.split(' ')[2]?.replace('%', '')) < 50
  const colors = LINE_COLORS[isDark ? 'dark' : 'light']
  const paint = (list: NamedCount[]): Slice[] =>
    list.map((entry, index) => ({
      ...entry,
      fill: entry.name === 'Other' ? QUIET_COLOR : colors[index % colors.length]!,
    }))

  const countries = stats.countries.map(({ name, count }, index) => ({
    name: countryName(name),
    count,
    fill: index < TOP_COUNTRIES ? colors[index]! : QUIET_COLOR,
  }))
  // The pie joins the small countries. The list below it names all of them.
  const smallCountries = sum(countries.slice(TOP_COUNTRIES))
  const countrySlices = countries.slice(0, TOP_COUNTRIES)
  if (smallCountries) {
    countrySlices.push({ name: 'Others', count: smallCountries, fill: QUIET_COLOR })
  }
  const browsers = paint(topWithOther(stats.browsers, 4))
  const pages = topWithOther(
    stats.pages.map(({ name, count }) => ({ name: PAGE_NAMES[name] ?? 'Other', count })),
    6,
  )

  return (
    <>
      <Card className="flex min-w-0 flex-col gap-4 p-4">
        <dl className="flex flex-wrap gap-x-6 gap-y-3 sm:gap-x-10">
          <BigNumber label="Visitors" stats={stats} field="visitors" />
          <BigNumber label="Page views" stats={stats} field="views" />
        </dl>
        <ViewsChart stats={stats} />
      </Card>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SmallCard title="Countries" note="Visitors">
          <ChartContainer config={{}} className="mx-auto aspect-square h-40">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="name" />} />
              <Pie
                data={countrySlices}
                dataKey="count"
                nameKey="name"
                stroke="hsl(var(--card))"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </PieChart>
          </ChartContainer>
          <CountryList slices={countries} />
        </SmallCard>

        <SmallCard title="Browsers" note="Visitors">
          <ChartContainer config={{}} className="mx-auto aspect-square h-40">
            <RadialBarChart
              // The first entry is the inner ring, so the largest browser goes last.
              data={[...browsers].reverse()}
              startAngle={90}
              endAngle={-270}
              innerRadius="30%"
              outerRadius="100%"
            >
              {/* A full ring is all visitors. */}
              <PolarAngleAxis type="number" domain={[0, sum(browsers)]} tick={false} axisLine={false} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="name" />} />
              <RadialBar dataKey="count" background cornerRadius={4} isAnimationActive={false} />
            </RadialBarChart>
          </ChartContainer>
          <ColorList slices={browsers} />
          <DeviceSplit devices={stats.devices} />
        </SmallCard>

        <SmallCard title="Top pages" note="Page views">
          <BarList entries={pages} />
        </SmallCard>

        <SmallCard title="Came from" note="Visitors">
          {stats.sources.length ? (
            <>
              <BarList entries={stats.sources} picked={stats.source} onPick={onPickSource} />
              <p className="mt-auto text-xs text-muted-foreground">
                Pick a source to see only its visitors.
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>
          )}
        </SmallCard>
      </div>
    </>
  )
}

export function SiteStatsSection() {
  const headingId = useId()
  const [range, setRange] = useState<SiteRange>('7d')
  const [source, setSource] = useState<string | null>(null)
  const { stats, failed, loading, retry } = useSiteStats(range, source)
  const pickSource = (next: string) => {
    if (next === source) return setSource(null)
    track('Site Stats Source Picked', { source: next })
    setSource(next)
  }

  return (
    <section aria-labelledby={headingId} aria-busy={loading} className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="font-display text-2xl font-semibold">
          Visitors
        </h2>
        {source ? (
          <Button
            size="sm"
            variant="secondary"
            className="sm:mr-auto"
            aria-label={`From ${source}. Show all sources`}
            onClick={() => setSource(null)}
          >
            From {source}
            <X className="h-4 w-4" aria-hidden />
          </Button>
        ) : null}
        <div role="group" aria-label="Period" className="flex gap-1">
          {SITE_RANGES.map(({ id, label }) => (
            <Button
              key={id}
              size="sm"
              variant={id === range ? 'default' : 'outline'}
              aria-pressed={id === range}
              onClick={() => {
                if (id === range) return
                track('Site Stats Range Picked', { range: id })
                setRange(id)
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {failed ? (
        <div
          role="alert"
          data-surface="card"
          className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4 text-sm"
        >
          <p>The visitor numbers did not load.</p>
          <Button variant="outline" size="sm" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : stats ? (
        <div className={cn('flex min-w-0 flex-col gap-4 transition-opacity', loading && 'opacity-50')}>
          {stats.now.views ? (
            <SiteCharts stats={stats} onPickSource={pickSource} />
          ) : (
            <p data-surface="card" className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
              No visits{stats.source ? ` from ${stats.source}` : ''} in {RANGE_TEXT[stats.range]}.
            </p>
          )}
        </div>
      ) : (
        <div data-surface="card" className="h-96 rounded-xl border bg-card" />
      )}
    </section>
  )
}
