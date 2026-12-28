import { useId, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  addDays,
  daysOfMonth,
  daysOfWeek,
  monthOf,
  weekOf,
} from '@/domain/flight-stats'
import { cn } from '@/lib/utils'
import { DailyCharts } from './daily-section'
import { MonthlyCharts } from './monthly-section'
import { PeriodHeading } from './stats-controls'
import { longDay, monthLabel, shortDay } from './stats-format'
import { useDayStats, useStatDays } from './use-flight-stats'
import { WeeklyCharts } from './weekly-section'

const unique = (values: string[]) => [...new Set(values)]

const weekLabel = (monday: string) =>
  `${shortDay(monday)} to ${longDay(addDays(monday, 6)).replace(/^\w+,? /, '')}`

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4 text-sm"
    >
      <p>The plane stats did not load.</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

function StatsSection({
  headingId,
  heading,
  loading,
  children,
}: {
  headingId: string
  heading: ReactNode
  loading: boolean
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={headingId}
      aria-busy={loading}
      className="flex min-w-0 flex-col gap-4"
    >
      {heading}
      <div
        className={cn('flex min-w-0 flex-col gap-6 transition-opacity', loading && 'opacity-50')}
      >
        {children}
      </div>
    </section>
  )
}

function PlaneStats({ days }: { days: string[] }) {
  const newest = days.at(-1)!
  const weeks = unique(days.map(weekOf))
  const months = unique(days.map(monthOf))
  const id = useId()
  const [day, setDay] = useState(newest)
  const [week, setWeek] = useState(weekOf(newest))
  const [month, setMonth] = useState(monthOf(newest))

  const weekDays = daysOfWeek(week)
  const monthDays = daysOfMonth(month)
  const wanted = {
    daily: [day, addDays(day, -1)],
    weekly: [...weekDays, ...weekDays.map((other) => addDays(other, -7))],
    // The first days of a month need the week before for their 7-day average.
    monthly: [...daysOfWeek(addDays(monthDays[0]!, -7)), ...monthDays],
  }
  const { stats, failed, loading, retry } = useDayStats(
    unique(Object.values(wanted).flat()).filter((other) => days.includes(other)),
  )
  const isLoading = (section: keyof typeof wanted) =>
    loading &&
    wanted[section].some(
      (other) => days.includes(other) && !stats.has(other) && !failed.includes(other),
    )

  const dayStats = stats.get(day)

  return (
    <>
      {failed.length ? <LoadError onRetry={retry} /> : null}

      <StatsSection
        headingId={`${id}-daily`}
        loading={isLoading('daily')}
        heading={
          <PeriodHeading
            title="Daily"
            unit="day"
            section="daily"
            headingId={`${id}-daily`}
            periods={days}
            value={day}
            labelOf={longDay}
            onChange={setDay}
          />
        }
      >
        {dayStats ? (
          <DailyCharts stats={dayStats} before={stats.get(addDays(day, -1))} />
        ) : (
          <div className="h-96 rounded-xl border bg-card" />
        )}
      </StatsSection>

      <StatsSection
        headingId={`${id}-weekly`}
        loading={isLoading('weekly')}
        heading={
          <PeriodHeading
            title="Weekly"
            unit="week"
            section="weekly"
            headingId={`${id}-weekly`}
            periods={weeks}
            value={week}
            labelOf={weekLabel}
            onChange={setWeek}
          />
        }
      >
        <WeeklyCharts days={weekDays} stats={stats} />
      </StatsSection>

      <StatsSection
        headingId={`${id}-monthly`}
        loading={isLoading('monthly')}
        heading={
          <PeriodHeading
            title="Monthly"
            unit="month"
            section="monthly"
            headingId={`${id}-monthly`}
            periods={months}
            value={month}
            labelOf={monthLabel}
            onChange={setMonth}
          />
        }
      >
        <MonthlyCharts days={monthDays} stats={stats} />
      </StatsSection>
    </>
  )
}

export function PlanesSection() {
  const headingId = useId()
  const { days, status, reload } = useStatDays()

  return (
    <section aria-labelledby={headingId} className="flex min-w-0 flex-col gap-10">
      <div>
        <h2 id={headingId} className="font-display text-2xl font-semibold">
          Planes
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Every plane that my ADS-B receiver saw. A visit is one pass of a
          plane, so one plane can have many visits in a day. A new day arrives
          every morning, Bangkok time.
        </p>
      </div>

      {status === 'error' ? <LoadError onRetry={reload} /> : null}
      {status === 'loading' ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading the plane stats
        </p>
      ) : null}
      {status === 'ready' && !days.length ? <p>There are no plane stats yet.</p> : null}
      {days.length ? <PlaneStats days={days} /> : null}
    </section>
  )
}
