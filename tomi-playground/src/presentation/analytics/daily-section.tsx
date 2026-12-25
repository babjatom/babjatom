import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  Treemap,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  PLANE_SIZES,
  airlineCounts,
  foldTypes,
  isBadSignal,
  percent,
  sizeCounts,
  typeCounts,
  type DayStats,
  type PlaneSize,
  type RecordKey,
} from '@/domain/flight-stats'
import { ChartCard, Legend, StatTiles } from './chart-card'
import {
  COUNT_LABELS,
  MAIN_COLOR,
  QUIET_COLOR,
  SIZE_COLORS,
  bangkokTime,
  hourLabel,
  number,
  type StatsFilters,
} from './stats-format'

const RECORDS: { key: RecordKey; label: string }[] = [
  { key: 'farthest', label: 'Farthest from the receiver' },
  { key: 'closest', label: 'Closest to the receiver' },
  { key: 'highest', label: 'Highest' },
  { key: 'lowest_in_air', label: 'Lowest in the air' },
  { key: 'fastest', label: 'Fastest' },
]

const TILE_TEXT_COLORS: Record<PlaneSize, string> = {
  light: 'hsl(var(--foreground))',
  medium: 'hsl(var(--primary-foreground))',
  heavy: 'hsl(var(--card))',
  unknown: 'hsl(var(--foreground))',
}

/** Recharts passes the box and the fields of the row. */
function TypeTile(props: {
  x?: number
  y?: number
  width?: number
  height?: number
  type?: string
  size?: PlaneSize
  count?: number
}) {
  const { x = 0, y = 0, width = 0, height = 0, type, size, count } = props
  if (!type || !size) return null
  const showName = width > type.length * 8 + 8 && height > 20
  return (
    <g>
      <rect
        x={x + 1}
        y={y + 1}
        width={Math.max(width - 2, 0)}
        height={Math.max(height - 2, 0)}
        rx={3}
        fill={SIZE_COLORS[size]}
      />
      {showName ? (
        <text x={x + 7} y={y + 16} fontSize={12} fill={TILE_TEXT_COLORS[size]} stroke="none">
          {type}
          {height > 36 ? (
            <tspan x={x + 7} dy={14} fontSize={11}>
              {number(count ?? 0)}
            </tspan>
          ) : null}
        </text>
      ) : null}
    </g>
  )
}

function changeNote(value: number, before: number | undefined) {
  if (before === undefined) return undefined
  const change = value - before
  return `${change > 0 ? '+' : ''}${number(change)} from the day before`
}

function RecordList({ stats }: { stats: DayStats }) {
  const rare = stats.rare_types.map((row) => row.type)
  return (
    <ChartCard
      title="Records"
      description="The extremes of the day. Times are in Bangkok."
      wide
    >
      <div className="grid gap-x-10 gap-y-6 text-sm md:grid-cols-2">
        <ul className="divide-y">
          {RECORDS.map(({ key, label }) => {
            const record = stats.records[key]
            if (!record || record.value === null) return null
            return (
              <li key={key} className="flex items-baseline justify-between gap-3 py-2">
                <span className="min-w-0">
                  {label}
                  <span className="block text-xs text-muted-foreground">
                    {[
                      record.callsign ?? record.icao?.toUpperCase(),
                      record.type,
                      bangkokTime(record.ts),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    {isBadSignal(key, record.value)
                      ? '. Probably a broken signal.'
                      : null}
                  </span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums">
                  {number(record.value)} {record.unit}
                </span>
              </li>
            )
          })}
        </ul>
        <div className="flex flex-col gap-4">
          <div>
            <h4 className="font-semibold">Rare aircraft types</h4>
            <p className="mt-1 text-muted-foreground">
              {rare.length
                ? `${rare.join(', ')}. The receiver saw three planes or fewer of each type.`
                : 'None on this day.'}
            </p>
          </div>
          <div>
            <h4 className="font-semibold">Emergency codes</h4>
            {stats.emergencies.length ? (
              <ul className="mt-1 text-muted-foreground">
                {stats.emergencies.map((plane, index) => (
                  <li key={index}>
                    {plane.callsign ?? plane.icao?.toUpperCase()} sent{' '}
                    {plane.squawks.filter((code) => /^7[567]00$/.test(code)).join(', ')} at{' '}
                    {bangkokTime(plane.ts)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-muted-foreground">None on this day.</p>
            )}
          </div>
        </div>
      </div>
    </ChartCard>
  )
}

export function DailyCharts({
  stats,
  before,
  filters,
}: {
  stats: DayStats
  before: DayStats | undefined
  filters: StatsFilters
}) {
  const { count, size, airline } = filters
  const unit = COUNT_LABELS[count]
  const { totals } = stats

  const hours = stats.hours.map((row) => ({
    label: hourLabel(row.hour),
    count: row[count],
    before: before?.hours.find((other) => other.hour === row.hour)?.[count],
  }))
  const types = typeCounts([stats], count, size)
  const tiles = foldTypes(types, 18)
  const sizes = sizeCounts([stats], count)
  const sizeRows = PLANE_SIZES.map(({ id, label }) => ({
    id,
    label,
    count: sizes[id],
    fill: SIZE_COLORS[id],
  })).filter((row) => row.count > 0)
  const airlines = airlineCounts([stats], count)
  const planesBySize = sizeCounts([stats], 'planes')
  const shares = [
    {
      label: 'Heavy planes',
      share: percent(planesBySize.heavy, totals.planes),
      fill: SIZE_COLORS.heavy,
    },
    {
      label: 'New planes',
      share: percent(totals.new_planes, totals.planes),
      fill: MAIN_COLOR,
    },
    {
      label: 'Visits without a callsign',
      share: percent(totals.ufo_visits, totals.visits),
      fill: SIZE_COLORS.light,
    },
  ]

  return (
    <>
      <StatTiles
        tiles={[
          {
            label: 'Planes',
            value: number(totals.planes),
            note: changeNote(totals.planes, before?.totals.planes),
          },
          {
            label: 'Visits',
            value: number(totals.visits),
            note: changeNote(totals.visits, before?.totals.visits),
          },
          {
            label: 'New planes',
            value: number(totals.new_planes),
            note: 'Never seen before this day',
          },
          {
            label: 'UFOs',
            value: number(totals.ufo_visits),
            note: 'Visits without a callsign',
          },
        ]}
      />
      <div className="grid min-w-0 gap-6 md:grid-cols-2">
        <ChartCard
          title="Hour by hour"
          description={`${unit} in each hour, Bangkok time.${before ? ' The dashed line is the day before.' : ''}`}
          wide
          table={{
            head: ['Hour', unit, 'Day before'],
            rows: hours.map((row) => [row.label, row.count, row.before ?? null]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-64 w-full min-w-0">
            <ComposedChart data={hours} margin={{ left: 0, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis tickLine={false} axisLine={false} width={36} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                dataKey="count"
                name={unit}
                type="monotone"
                stroke={MAIN_COLOR}
                strokeWidth={2}
                fill={MAIN_COLOR}
                fillOpacity={0.25}
                isAnimationActive={false}
              />
              {before ? (
                <Line
                  dataKey="before"
                  name="Day before"
                  type="monotone"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={false}
                  isAnimationActive={false}
                />
              ) : null}
            </ComposedChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard
          title="Around the clock"
          description={`${unit} on a 24-hour dial, with midnight at the top.`}
        >
          <ChartContainer config={{}} className="mx-auto aspect-square max-h-72 w-full min-w-0">
            <RadarChart data={hours} outerRadius="78%">
              <ChartTooltip content={<ChartTooltipContent />} />
              <PolarGrid />
              <PolarAngleAxis
                dataKey="label"
                tickFormatter={(label: string) =>
                  Number(label.slice(0, 2)) % 3 === 0 ? label : ''
                }
              />
              <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 'dataMax']} />
              <Radar
                dataKey="count"
                name={unit}
                stroke={MAIN_COLOR}
                strokeWidth={2}
                fill={MAIN_COLOR}
                fillOpacity={0.3}
                isAnimationActive={false}
              />
            </RadarChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard
          title="Plane sizes"
          description={`${unit} by weight class.`}
          table={{
            head: ['Size', unit],
            rows: sizeRows.map((row) => [row.label, row.count]),
          }}
        >
          <ChartContainer config={{}} className="mx-auto aspect-square max-h-64 w-full min-w-0">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <Pie
                data={sizeRows}
                dataKey="count"
                nameKey="label"
                innerRadius="58%"
                outerRadius="90%"
                stroke="hsl(var(--card))"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {sizeRows.map((row) => (
                  <Cell
                    key={row.id}
                    fill={row.fill}
                    fillOpacity={size === 'all' || size === row.id ? 1 : 0.25}
                  />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          <Legend
            items={sizeRows.map((row) => ({
              label: `${row.label} ${percent(row.count, sizeRows.reduce((sum, { count: n }) => sum + n, 0))}%`,
              color: row.fill,
            }))}
          />
        </ChartCard>

        <ChartCard
          title="Aircraft types"
          description={`A bigger box means more ${unit.toLowerCase()}. The color is the plane size.`}
          wide
          empty={!tiles.length && 'No planes of this size on this day.'}
          table={{
            head: ['Type', unit],
            rows: types.map((row) => [row.type, row.count]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-80 w-full min-w-0">
            <Treemap
              data={tiles}
              dataKey="count"
              nameKey="type"
              content={<TypeTile />}
              isAnimationActive={false}
            >
              <ChartTooltip content={<ChartTooltipContent hideLabel hideIndicator />} />
            </Treemap>
          </ChartContainer>
          <Legend
            items={PLANE_SIZES.filter(({ id }) => tiles.some((row) => row.size === id)).map(
              ({ id, label }) => ({ label, color: SIZE_COLORS[id] }),
            )}
          />
        </ChartCard>

        <ChartCard
          title="Top airlines"
          description={`${unit} by airline code. The receiver keeps the ten busiest airlines of each day.`}
          empty={!airlines.length && 'No airlines on this day.'}
          table={{
            head: ['Airline', unit],
            rows: airlines.map((row) => [row.code, row.count]),
          }}
        >
          <ChartContainer config={{}} className="aspect-auto h-72 w-full min-w-0">
            <BarChart data={airlines} layout="vertical" margin={{ right: 40 }}>
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="code"
                tickLine={false}
                axisLine={false}
                width={40}
                interval={0}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" name={unit} radius={[0, 4, 4, 0]} isAnimationActive={false}>
                {airlines.map((row) => (
                  <Cell
                    key={row.code}
                    fill={airline === 'all' || airline === row.code ? MAIN_COLOR : QUIET_COLOR}
                  />
                ))}
                <LabelList dataKey="count" position="right" className="fill-foreground" />
              </Bar>
            </BarChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard
          title="The day in percent"
          description="How much of the day's traffic was heavy, new, or without a callsign."
        >
          <ChartContainer config={{}} className="mx-auto aspect-square max-h-64 w-full min-w-0">
            <RadialBarChart
              data={shares}
              innerRadius="35%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    hideLabel
                    formatter={(value, _name, item) =>
                      `${(item.payload as { label: string }).label}: ${String(value)}%`
                    }
                  />
                }
              />
              <RadialBar dataKey="share" background cornerRadius={4} isAnimationActive={false} />
            </RadialBarChart>
          </ChartContainer>
          <Legend
            items={shares.map((row) => ({ label: `${row.label} ${row.share}%`, color: row.fill }))}
          />
        </ChartCard>

        <RecordList stats={stats} />
      </div>
    </>
  )
}
