import { useState } from 'react'
import {
  addDays,
  weekdayIndex,
  type CountKey,
  type DayStats,
} from '@/domain/flight-stats'
import { cn } from '@/lib/utils'
import { heatColor, hourLabel, longDay, number, weekdayName } from './stats-format'

const HOURS = Array.from({ length: 24 }, (_, hour) => hour)

type Cell = { key: string; label: string; value: number }

function useReadout(cells: Cell[], unit: string) {
  const [active, setActive] = useState<string | null>(null)
  const top = cells.reduce<Cell | undefined>(
    (best, cell) => (!best || cell.value > best.value ? cell : best),
    undefined,
  )
  const picked = cells.find((cell) => cell.key === active)
  const shown = picked ?? top
  return {
    max: top?.value ?? 0,
    setActive,
    text: shown
      ? `${picked ? '' : 'Busiest: '}${shown.label}, ${number(shown.value)} ${unit}`
      : '',
  }
}

/** One row for each day of the week, one column for each hour. */
export function HourHeatmap({
  days,
  stats,
  count,
}: {
  days: string[]
  stats: ReadonlyMap<string, DayStats>
  count: CountKey
}) {
  const cells = days.flatMap((day) =>
    (stats.get(day)?.hours ?? []).map((row) => ({
      key: `${day}-${row.hour}`,
      label: `${weekdayName(day)} ${hourLabel(row.hour)}`,
      value: row[count],
    })),
  )
  const { max, setActive, text } = useReadout(cells, count)
  const byKey = new Map(cells.map((cell) => [cell.key, cell]))

  return (
    <div onPointerLeave={() => setActive(null)}>
      <div
        className="grid grid-cols-[2.25rem_repeat(24,minmax(0,1fr))] gap-0.5"
        aria-hidden
      >
        {days.map((day) => [
          <span key={day} className="self-center text-xs text-muted-foreground">
            {weekdayName(day)}
          </span>,
          ...HOURS.map((hour) => {
            const cell = byKey.get(`${day}-${hour}`)
            return (
              <span
                key={hour}
                onPointerEnter={() => setActive(cell?.key ?? null)}
                className={cn(
                  'h-7 rounded-[3px] hover:outline-2 hover:outline-foreground sm:h-8',
                  !cell && 'border border-dashed opacity-60',
                )}
                style={cell ? { background: heatColor(cell.value / (max || 1)) } : undefined}
              />
            )
          }),
        ])}
        <span />
        {[0, 6, 12, 18].map((hour) => (
          <span key={hour} className="col-span-6 text-xs text-muted-foreground">
            {hourLabel(hour)}
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm">{text}</p>
    </div>
  )
}

/** Calendar page: Monday first, one cell for each day of the month. */
export function CalendarHeatmap({
  days,
  stats,
  count,
}: {
  days: string[]
  stats: ReadonlyMap<string, DayStats>
  count: CountKey
}) {
  const cells = days.flatMap((day) => {
    const value = stats.get(day)?.totals[count]
    return value === undefined ? [] : [{ key: day, label: longDay(day), value }]
  })
  const { max, setActive, text } = useReadout(cells, count)
  const byKey = new Map(cells.map((cell) => [cell.key, cell]))
  const firstDay = days[0]!
  const monday = addDays(firstDay, -weekdayIndex(firstDay))

  return (
    <div onPointerLeave={() => setActive(null)}>
      <div className="grid grid-cols-7 gap-1" aria-hidden>
        {Array.from({ length: 7 }, (_, index) => (
          <span key={index} className="text-center text-xs text-muted-foreground">
            {weekdayName(addDays(monday, index))}
          </span>
        ))}
        {days.map((day, index) => {
          const cell = byKey.get(day)
          const share = cell ? cell.value / (max || 1) : 0
          return (
            <span
              key={day}
              onPointerEnter={() => setActive(cell?.key ?? null)}
              className={cn(
                'flex h-10 items-center justify-center rounded-md text-xs tabular-nums hover:outline-2 hover:outline-foreground',
                !cell && 'border border-dashed text-muted-foreground',
                share > 0.55 && 'text-primary-foreground',
              )}
              style={{
                gridColumnStart: index === 0 ? weekdayIndex(day) + 1 : undefined,
                background: cell ? heatColor(share) : undefined,
              }}
            >
              {index + 1}
            </span>
          )
        })}
      </div>
      <p className="mt-3 text-sm">{text}</p>
    </div>
  )
}
