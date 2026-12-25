import { useId } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PLANE_SIZES } from '@/domain/flight-stats'
import { track } from '@/infrastructure/analytics'
import type { StatsFilters } from './stats-format'

type Option = { value: string; label: string }

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: Option[]
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span id={id} className="text-xs text-muted-foreground">
        {label}
      </span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-labelledby={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export function StatsFilterBar({
  filters,
  airlines,
  onChange,
}: {
  filters: StatsFilters
  airlines: string[]
  onChange: (filters: StatsFilters) => void
}) {
  const set = (filter: keyof StatsFilters) => (value: string) => {
    track('Plane Stats Filtered', { filter, value })
    onChange({ ...filters, [filter]: value })
  }

  return (
    <div
      role="group"
      aria-label="Filters"
      className="z-20 rounded-xl border bg-card p-4 shadow-sm lg:sticky lg:top-3"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <FilterSelect
          label="Count"
          value={filters.count}
          onChange={set('count')}
          options={[
            { value: 'visits', label: 'Visits' },
            { value: 'planes', label: 'Planes' },
          ]}
        />
        <FilterSelect
          label="Days (weekly and monthly)"
          value={filters.days}
          onChange={set('days')}
          options={[
            { value: 'all', label: 'Every day' },
            { value: 'weekdays', label: 'Weekdays' },
            { value: 'weekends', label: 'Weekends' },
          ]}
        />
        <FilterSelect
          label="Plane size (type charts)"
          value={filters.size}
          onChange={set('size')}
          options={[
            { value: 'all', label: 'All sizes' },
            ...PLANE_SIZES.map(({ id, label }) => ({ value: id, label })),
          ]}
        />
        <FilterSelect
          label="Airline (airline charts)"
          value={filters.airline}
          onChange={set('airline')}
          options={[
            { value: 'all', label: 'All airlines' },
            ...airlines.map((code) => ({ value: code, label: code })),
          ]}
        />
      </div>
    </div>
  )
}

/** Section heading with a period select and buttons for the period before and after. */
export function PeriodHeading({
  title,
  unit,
  section,
  headingId,
  periods,
  value,
  labelOf,
  onChange,
}: {
  title: string
  unit: 'day' | 'week' | 'month'
  section: 'daily' | 'weekly' | 'monthly'
  headingId: string
  /** Oldest first. */
  periods: string[]
  value: string
  labelOf: (period: string) => string
  onChange: (period: string) => void
}) {
  const index = periods.indexOf(value)
  const pick = (period: string | undefined) => {
    if (!period) return
    track('Plane Stats Period Picked', { section })
    onChange(period)
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id={headingId} className="font-display text-2xl font-semibold">
        {title}
      </h2>
      <div className="flex w-full items-center gap-2 sm:w-auto">
        <Button
          variant="outline"
          size="icon"
          className="shrink-0"
          aria-label={`Previous ${unit}`}
          disabled={index <= 0}
          onClick={() => pick(periods[index - 1])}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </Button>
        <Select value={value} onValueChange={pick}>
          <SelectTrigger aria-label={`Pick a ${unit}`} className="sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[...periods].reverse().map((period) => (
              <SelectItem key={period} value={period}>
                {labelOf(period)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon"
          className="shrink-0"
          aria-label={`Next ${unit}`}
          disabled={index >= periods.length - 1}
          onClick={() => pick(periods[index + 1])}
        >
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </div>
  )
}
