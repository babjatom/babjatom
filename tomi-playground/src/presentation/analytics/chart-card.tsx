import type { ReactNode } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { number } from './stats-format'

export type ChartTable = {
  head: string[]
  rows: (string | number | null)[][]
}

function NumbersTable({ title, table }: { title: string; table: ChartTable }) {
  return (
    <details className="mt-4 text-sm">
      <summary className="w-fit cursor-pointer text-muted-foreground hover:text-foreground">
        Show the numbers
      </summary>
      <div className="mt-2 max-h-64 overflow-auto rounded-md border">
        <table className="w-full tabular-nums" aria-label={title}>
          <thead className="sticky top-0 bg-card">
            <tr>
              {table.head.map((cell, index) => (
                <th
                  key={cell}
                  scope="col"
                  className={cn('px-3 py-1.5 font-medium', index ? 'text-right' : 'text-left')}
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-t">
                {row.map((cell, index) => (
                  <td
                    key={index}
                    className={cn('px-3 py-1.5', index ? 'text-right' : 'text-left')}
                  >
                    {typeof cell === 'number' ? number(cell) : (cell ?? 'No data')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

export function ChartCard({
  title,
  description,
  table,
  wide = false,
  empty,
  children,
}: {
  title: string
  description: string
  table?: ChartTable
  /** Takes the full row on large screens. */
  wide?: boolean
  /** Shown in place of the chart when there is nothing to draw. */
  empty?: string | false
  children: ReactNode
}) {
  return (
    <Card className={cn('flex min-w-0 flex-col overflow-hidden', wide && 'md:col-span-2')}>
      <CardHeader className="p-4 pb-3 sm:p-6 sm:pb-4">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-1 flex-col justify-between p-4 pt-0 sm:p-6 sm:pt-0">
        {empty ? (
          <p className="py-10 text-center text-sm text-muted-foreground">{empty}</p>
        ) : (
          <>
            {children}
            {table ? <NumbersTable title={title} table={table} /> : null}
          </>
        )}
      </CardContent>
    </Card>
  )
}

export function StatTiles({
  tiles,
}: {
  tiles: { label: string; value: string; note?: string }[]
}) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map(({ label, value, note }) => (
        <Card key={label} className="flex min-w-0 flex-col p-4">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold sm:text-3xl">{value}</dd>
          {note ? <dd className="mt-1 text-xs text-muted-foreground">{note}</dd> : null}
        </Card>
      ))}
    </dl>
  )
}

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
      {items.map(({ label, color }) => (
        <li key={label} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
            style={{ background: color }}
          />
          {label}
        </li>
      ))}
    </ul>
  )
}
