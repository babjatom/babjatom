import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { track } from '@/infrastructure/analytics'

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
