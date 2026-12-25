import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  Rectangle,
  Sankey,
  Scatter,
  ScatterChart,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  PLANE_SIZES,
  addDays,
  airlineCounts,
  foldTypes,
  matchesDayFilter,
  sizeCounts,
  total,
  typeCounts,
  weekdayIndex,
  type DayStats,
  type PlaneSize,
} from '@/domain/flight-stats'
import { useTheme } from '@/presentation/theme/theme-provider'
import { ChartCard, Legend, StatTiles } from './chart-card'
import { CalendarHeatmap } from './heatmaps'
import {
  COUNT_LABELS,
  LINE_COLORS,
  MAIN_COLOR,
  QUIET_COLOR,
  SIZE_COLORS,
  number,
  shortDay,
  type StatsFilters,
} from './stats-format'

const sizeLabel = (id: PlaneSize) => PLANE_SIZES.find((size) => size.id === id)!.label

type FlowNode = { name: string; color: string }

/** Sizes on the left, aircraft types on the right. */
function sizeFlow(rows: ReturnType<typeof typeCounts>) {
  const nodes: FlowNode[] = []
  const indexOf = (name: string, color: string, key: string) => {
    const known = keys.indexOf(key)
    if (known >= 0) return known
    keys.push(key)
    return nodes.push({ name, color }) - 1
  }
  const keys: string[] = []
  const links = foldTypes(rows, 12)
    .filter((row) => row.count > 0)
    .sort((a, b) => a.size.localeCompare(b.size))
    .map((row) => {
      const color = SIZE_COLORS[row.size]
      return {
        source: indexOf(sizeLabel(row.size), color, row.size),
        target: indexOf(
          row.size === 'unknown'
            ? 'Unknown type'
            : row.type === 'Other'
              ? `Other ${row.size}`
              : row.type,
          color,
          `${row.size}-${row.type}`,
        ),
        value: row.count,
      }
    })
  return { nodes, links }
}

function FlowNodeShape(props: {
  x?: number
  y?: number
  width?: number
  height?: number
  payload?: FlowNode & { value: number; sourceLinks?: unknown[] }
}) {
  const { x = 0, y = 0, width = 0, height = 0, payload } = props
  if (!payload) return <g />
  // Recharts calls the incoming links of a node its source links.
  const isType = Boolean(payload.sourceLinks?.length)
  return (
    <g>
      <Rectangle x={x} y={y} width={width} height={height} fill={payload.color} radius={2} />
      <text
        x={isType ? x - 6 : x + width + 6}
        y={y + height / 2}
        dy="0.35em"
        textAnchor={isType ? 'end' : 'start'}
        fontSize={12}
        className="fill-foreground"
      >
        {payload.name} {number(payload.value)}
      </text>
    </g>
  )
}

export function MonthlyCharts({
  days,
  stats,
  filters,
}: {
  /** Every day of the month. */
  days: string[]
  stats: ReadonlyMap<string, DayStats>
  filters: StatsFilters
}) {
  const { theme } = useTheme()
  const { count, size, airline } = filters
  const unit = COUNT_LABELS[count]
  const isDark = Number(theme.tokens.card.split(' ')[2]?.replace('%', '')) < 50
  const lineColors = LINE_COLORS[isDark ? 'dark' : 'light']

  const shown = new Map(
    [...stats].filter(([day]) => matchesDayFilter(day, filters.days)),
  )
  const month = days.flatMap((day) => shown.get(day) ?? [])

  if (!month.length) {
    return (
      <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
        This month has no stats for these days yet.
      </p>
    )
  }

  const trend = month.map(({ day, totals }) => {
    const lastWeek = Array.from({ length: 7 }, (_, index) => addDays(day, -index)).flatMap(
      (other) => shown.get(other)?.totals[count] ?? [],
    )
    return {
      label: shortDay(day),
      count: totals[count],
      average: Math.round(lastWeek.reduce((sum, value) => sum + value, 0) / lastWeek.length),
    }
  })

  // The month decides the colors, so the airline filter never repaints a line.
  const topAirlines = airlineCounts(month, count).slice(0, lineColors.length)
  const lines =
    airline === 'all'
      ? topAirlines.map(({ code }, index) => ({ code, color: lineColors[index]! }))
      : [
          {
            code: airline,
            color:
              lineColors[topAirlines.findIndex(({ code }) => code === airline)] ?? MAIN_COLOR,
          },
        ]
  const airlineRows = month.map(({ day, airlines }) => ({
    label: shortDay(day),
    ...Object.fromEntries(
      lines.map(({ code }) => [code, airlines.find((row) => row.code === code)?.[count]]),
    ),
  })) as ({ label: string } & Record<string, number | string | undefined>)[]

  const shareRows = month.map((day) => {
    const sizes = sizeCounts([day], count)
    const sum = Object.values(sizes).reduce((all, value) => all + value, 0) || 1
    return {
      label: shortDay(day.day),
      ...Object.fromEntries(
        PLANE_SIZES.map(({ id }) => [id, Math.round((sizes[id] / sum) * 1000) / 10]),
      ),
    } as { label: string } & Record<PlaneSize, number>
  })
  const sizes = PLANE_SIZES.filter(({ id }) => size === 'all' || size === id)

  const dots = month.map(({ day, totals }) => ({
    label: shortDay(day),
    planes: totals.planes,
    new_planes: totals.new_planes,
    weekend: weekdayIndex(day) >= 5,
  }))
  const reach = month.map(({ day, records }) => ({
    label: shortDay(day),
    farthest: records.farthest?.value ?? undefined,
  }))
  const types = typeCounts(month, count, size)
  const flow = sizeFlow(types)
  const farthest = Math.max(...reach.map((row) => row.farthest ?? 0))
  const busiest = month.reduce((best, day) =>
    day.totals[count] > best.totals[count] ? day : best,
  )

  return (
    <>
      <StatTiles
        tiles={[
          {
            label: `${unit} a day`,
            value: number(Math.round(total(month, count) / month.length)),
            note: `Average of ${month.length} days`,
          },
          {
            label: 'Busiest day',
            value: shortDay(busiest.day),
            note: `${number(busiest.totals[count])} ${count}`,
          },
          {
            label: 'New planes',
            value: number(total(month, 'new_planes')),
            note: 'Never seen before',
          },
          {
            label: 'Farthest plane',
            value: `${number(farthest)} km`,
            note: 'Distance from the receiver',
          },
        ]}
      />
      <div className="grid min-w-0 gap-6 md:grid-cols-2">
        <ChartCard
          title="Calendar"
          description={`${unit} on each day. A dashed box has no stats.`}
        >
          <CalendarHeatmap days={days} stats={shown} count={count} />
        </ChartCard>

        <ChartCard
          title="Trend"
          description={`${unit} for each day, with the average of the last 7 days as a line.`}
          table={{
            head: ['Day', unit, '7-day average'],
            rows: trend.map((row) => [row.label, row.count, row.average]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-64 w-full min-w-0">
            <ComposedChart data={trend} margin={{ top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={16} />
              <YAxis tickLine={false} axisLine={false} width={40} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="count"
                name={unit}
                fill={MAIN_COLOR}
                fillOpacity={0.45}
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
                isAnimationActive={false}
              />
              <Line
                dataKey="average"
                name="7-day average"
                type="monotone"
                stroke="hsl(var(--foreground))"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard
          title="Airlines over the month"
          description={`${unit} for each day. A gap means that the airline was not in the top ten that day.`}
          wide
          table={{
            head: ['Day', ...lines.map(({ code }) => code)],
            rows: airlineRows.map((row) => [
              row.label,
              ...lines.map(({ code }) => row[code] ?? null),
            ]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-72 w-full min-w-0">
            <LineChart data={airlineRows} margin={{ top: 8, right: 12 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={16} />
              <YAxis tickLine={false} axisLine={false} width={40} />
              <ChartTooltip content={<ChartTooltipContent />} />
              {lines.map(({ code, color }) => (
                <Line
                  key={code}
                  dataKey={code}
                  name={code}
                  stroke={color}
                  strokeWidth={2}
                  dot={{ r: 3, fill: color }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ChartContainer>
          <Legend items={lines.map(({ code, color }) => ({ label: code, color }))} />
        </ChartCard>

        <ChartCard
          title="From size to type"
          description={`How the ${count} of the month split into sizes and aircraft types.${
            count === 'planes' ? ' A plane counts once for each day.' : ''
          }`}
          wide
          empty={!flow.links.length && 'No planes of this size in this month.'}
          table={{
            head: ['Type', unit],
            rows: types.map((row) => [row.type, row.count]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-[26rem] w-full min-w-0">
            <Sankey
              data={flow}
              nodePadding={10}
              nodeWidth={10}
              node={<FlowNodeShape />}
              link={{ stroke: QUIET_COLOR, strokeOpacity: 0.35 }}
              margin={{ top: 8, bottom: 8 }}
            >
              <ChartTooltip content={<ChartTooltipContent hideLabel hideIndicator />} />
            </Sankey>
          </ChartContainer>
        </ChartCard>

        <ChartCard
          title="Share of plane sizes"
          description={`Percent of the ${count} of each day.`}
          table={{
            head: ['Day', ...sizes.map(({ label }) => `${label} %`)],
            rows: shareRows.map((row) => [row.label, ...sizes.map(({ id }) => row[id])]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-64 w-full min-w-0">
            <AreaChart data={shareRows} margin={{ top: 8, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={16} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={40}
                unit="%"
                allowDataOverflow
                domain={size === 'all' ? [0, 100] : [0, 'auto']}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              {sizes.map(({ id, label }) => (
                <Area
                  key={id}
                  dataKey={id}
                  name={`${label} %`}
                  stackId="share"
                  stroke="hsl(var(--card))"
                  fill={SIZE_COLORS[id]}
                  fillOpacity={1}
                  isAnimationActive={false}
                />
              ))}
            </AreaChart>
          </ChartContainer>
          <Legend
            items={sizes.map(({ id, label }) => ({ label, color: SIZE_COLORS[id] }))}
          />
        </ChartCard>

        <ChartCard
          title="Do busy days bring new planes?"
          description="Each dot is one day. More to the right is busier, higher is more new planes."
          table={{
            head: ['Day', 'Planes', 'New planes'],
            rows: dots.map((row) => [row.label, row.planes, row.new_planes]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-64 w-full min-w-0">
            <ScatterChart margin={{ top: 8, right: 12 }}>
              <CartesianGrid />
              <XAxis
                type="number"
                dataKey="planes"
                name="Planes"
                tickLine={false}
                axisLine={false}
                domain={['auto', 'auto']}
              />
              <YAxis
                type="number"
                dataKey="new_planes"
                name="New planes"
                tickLine={false}
                axisLine={false}
                width={40}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    hideIndicator
                    labelFormatter={(_, payload) =>
                      (payload[0]?.payload as { label?: string } | undefined)?.label
                    }
                  />
                }
              />
              {[false, true].map((weekend) => (
                <Scatter
                  key={String(weekend)}
                  name={weekend ? 'Weekend' : 'Weekday'}
                  data={dots.filter((dot) => dot.weekend === weekend)}
                  fill={weekend ? 'hsl(var(--foreground))' : MAIN_COLOR}
                  shape={weekend ? 'diamond' : 'circle'}
                  isAnimationActive={false}
                />
              ))}
            </ScatterChart>
          </ChartContainer>
          <Legend
            items={[
              { label: 'Weekday', color: MAIN_COLOR },
              { label: 'Weekend', color: 'hsl(var(--foreground))' },
            ]}
          />
        </ChartCard>

        <ChartCard
          title="How far the receiver hears"
          description="Distance in km to the farthest plane of each day."
          wide
          table={{
            head: ['Day', 'Farthest plane (km)'],
            rows: reach.map((row) => [row.label, row.farthest ?? null]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-56 w-full min-w-0">
            <LineChart data={reach} margin={{ top: 8, right: 12 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={16} />
              <YAxis tickLine={false} axisLine={false} width={40} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                dataKey="farthest"
                name="Farthest plane (km)"
                type="step"
                stroke={MAIN_COLOR}
                strokeWidth={2}
                dot={{ r: 3, fill: MAIN_COLOR }}
                isAnimationActive={false}
              />
            </LineChart>
          </ChartContainer>
        </ChartCard>
      </div>
    </>
  )
}
