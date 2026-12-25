import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  PLANE_SIZES,
  addDays,
  airlineChanges,
  matchesDayFilter,
  sizeCounts,
  total,
  type DayStats,
} from '@/domain/flight-stats'
import { ChartCard, Legend, StatTiles } from './chart-card'
import { HourHeatmap } from './heatmaps'
import {
  COUNT_LABELS,
  MAIN_COLOR,
  QUIET_COLOR,
  SIZE_COLORS,
  number,
  weekdayName,
  type StatsFilters,
} from './stats-format'

export function WeeklyCharts({
  days,
  stats,
  filters,
}: {
  /** Monday to Sunday. */
  days: string[]
  stats: ReadonlyMap<string, DayStats>
  filters: StatsFilters
}) {
  const { count, size, airline } = filters
  const unit = COUNT_LABELS[count]
  const shownDays = days.filter((day) => matchesDayFilter(day, filters.days))
  const pickStats = (wanted: string[]) =>
    wanted.flatMap((day) => stats.get(day) ?? [])
  const week = pickStats(shownDays)
  const weekBefore = pickStats(shownDays.map((day) => addDays(day, -7)))

  if (!week.length) {
    return (
      <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
        This week has no stats for these days yet.
      </p>
    )
  }

  const average = Math.round(total(week, count) / week.length)
  const averageBefore = weekBefore.length
    ? Math.round(total(weekBefore, count) / weekBefore.length)
    : undefined
  const busiest = week.reduce((best, day) =>
    day.totals[count] > best.totals[count] ? day : best,
  )

  const sizes = PLANE_SIZES.filter(({ id }) => size === 'all' || size === id)
  const sizeRows = shownDays.map((day) => {
    const dayStats = stats.get(day)
    return {
      label: weekdayName(day),
      ...(dayStats ? sizeCounts([dayStats], count) : {}),
    } as { label: string } & Partial<ReturnType<typeof sizeCounts>>
  })
  const compareRows = shownDays.map((day) => ({
    label: weekdayName(day),
    now: stats.get(day)?.totals[count],
    before: stats.get(addDays(day, -7))?.totals[count],
  }))
  const changes = airlineChanges(week, weekBefore, count, 12)

  return (
    <>
      <StatTiles
        tiles={[
          {
            label: `${unit} a day`,
            value: number(average),
            note:
              averageBefore === undefined
                ? 'Average of the week'
                : `${number(averageBefore)} in the week before`,
          },
          {
            label: 'Busiest day',
            value: weekdayName(busiest.day),
            note: `${number(busiest.totals[count])} ${count}`,
          },
          {
            label: 'New planes',
            value: number(total(week, 'new_planes')),
            note: 'Never seen before',
          },
          {
            label: 'Days with stats',
            value: `${week.length} of ${shownDays.length}`,
          },
        ]}
      />
      <div className="grid min-w-0 gap-6 md:grid-cols-2">
        <ChartCard
          title="When it is busy"
          description={`${unit} for each day and hour. A stronger color means more traffic.`}
          wide
          table={{
            head: ['Day and hour', unit],
            rows: week.flatMap((day) =>
              day.hours.map((row) => [
                `${weekdayName(day.day)} ${String(row.hour).padStart(2, '0')}:00`,
                row[count],
              ]),
            ),
          }}
        >
          <HourHeatmap days={shownDays} stats={stats} count={count} />
        </ChartCard>

        <ChartCard
          title="Plane sizes by day"
          description={`${unit} by weight class, stacked for each day.`}
          table={{
            head: ['Day', ...sizes.map(({ label }) => label)],
            rows: sizeRows.map((row) => [row.label, ...sizes.map(({ id }) => row[id] ?? null)]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-64 w-full min-w-0">
            <BarChart data={sizeRows} margin={{ top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} width={40} />
              <ChartTooltip content={<ChartTooltipContent />} />
              {sizes.map(({ id, label }) => (
                <Bar
                  key={id}
                  dataKey={id}
                  name={label}
                  stackId="size"
                  fill={SIZE_COLORS[id]}
                  stroke="hsl(var(--card))"
                  strokeWidth={1}
                  maxBarSize={44}
                  isAnimationActive={false}
                />
              ))}
            </BarChart>
          </ChartContainer>
          <Legend
            items={sizes.map(({ id, label }) => ({ label, color: SIZE_COLORS[id] }))}
          />
        </ChartCard>

        <ChartCard
          title="Against the week before"
          description={`${unit} on each day of the week.`}
          table={{
            head: ['Day', 'This week', 'Week before'],
            rows: compareRows.map((row) => [row.label, row.now ?? null, row.before ?? null]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-64 w-full min-w-0">
            <LineChart data={compareRows} margin={{ top: 8, right: 12 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                padding={{ left: 12, right: 12 }}
              />
              <YAxis tickLine={false} axisLine={false} width={40} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                dataKey="before"
                name="Week before"
                stroke="hsl(var(--muted-foreground))"
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={{ r: 3, fill: 'hsl(var(--muted-foreground))' }}
                isAnimationActive={false}
              />
              <Line
                dataKey="now"
                name="This week"
                stroke={MAIN_COLOR}
                strokeWidth={2.5}
                dot={{ r: 4, fill: MAIN_COLOR }}
                isAnimationActive={false}
              />
            </LineChart>
          </ChartContainer>
          <Legend
            items={[
              { label: 'This week', color: MAIN_COLOR },
              { label: 'Week before', color: 'hsl(var(--muted-foreground))' },
            ]}
          />
        </ChartCard>

        <ChartCard
          title="Airlines up and down"
          description={`Change in ${count} a day from the week before. The numbers only use the ten busiest airlines of each day.`}
          wide
          empty={!changes.length && 'There is no week before to compare with.'}
          table={{
            head: ['Airline', `Change in ${count} a day`],
            rows: changes.map((row) => [row.code, row.change]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-64 w-full min-w-0">
            <BarChart data={changes} margin={{ top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="code"
                tickLine={false}
                axisLine={false}
                interval={0}
                angle={-45}
                textAnchor="end"
                height={40}
              />
              <YAxis tickLine={false} axisLine={false} width={40} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" />
              <Bar
                dataKey="change"
                name={`Change in ${count} a day`}
                maxBarSize={36}
                isAnimationActive={false}
              >
                {changes.map((row) => (
                  <Cell
                    key={row.code}
                    fill={row.change >= 0 ? MAIN_COLOR : QUIET_COLOR}
                    fillOpacity={airline === 'all' || airline === row.code ? 1 : 0.3}
                  />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        </ChartCard>
      </div>
    </>
  )
}
