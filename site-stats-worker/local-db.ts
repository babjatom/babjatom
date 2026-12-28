import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import type { Env } from './src/worker.ts'

/** The small part of D1 that the Worker uses, on SQLite in memory. */
export function localDb() {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync(fileURLToPath(new URL('./schema.sql', import.meta.url)), 'utf8'))

  const prepare = (sql: string, values: unknown[] = []) => ({
    bind: (...next: unknown[]) => prepare(sql, next),
    run: async () => db.prepare(sql).run(...(values as string[])),
    all: () => ({ results: db.prepare(sql).all(...(values as string[])) as unknown[] }),
  })
  const env: Env = {
    DB: {
      prepare,
      batch: async (statements) =>
        (statements as ReturnType<typeof prepare>[]).map((statement) => statement.all()),
    },
  }
  return { db, env }
}
