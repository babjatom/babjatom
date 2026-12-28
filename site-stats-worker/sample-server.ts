/** Runs the Worker on this computer with 60 days of made-up visits. */
import { createServer } from 'node:http'
import { localDb } from './local-db.ts'
import worker from './src/worker.ts'

const PORT = 8788
const { db, env } = localDb()

function pick<T>(choices: [T, number][]): T {
  let left = Math.random() * choices.reduce((sum, [, weight]) => sum + weight, 0)
  for (const [value, weight] of choices) {
    left -= weight
    if (left <= 0) return value
  }
  return choices[0]![0]
}

const insert = db.prepare('INSERT INTO views VALUES (?, ?, ?, ?, ?, ?, ?)')
const now = Math.floor(Date.now() / 1000)
for (let hour = 0; hour < 60 * 24; hour += 1) {
  const bangkokHour = new Date((now - hour * 3600 + 7 * 3600) * 1000).getUTCHours()
  const busy = bangkokHour > 8 && bangkokHour < 24 ? 1.6 : 0.4
  const visits = Math.floor(Math.random() * 3 * busy * (1.3 - hour / 3000))
  for (let visit = 0; visit < visits; visit += 1) {
    const at = now - hour * 3600 - Math.floor(Math.random() * 3500)
    const visitor = `sample-${Math.floor(Math.random() * 400)}`
    const country = pick([['TH', 40], ['CZ', 22], ['US', 14], ['SK', 9], ['DE', 6], ['SG', 5], ['ES', 4], ['RO', 2], ['PL', 2], ['VN', 2], ['GB', 2], ['FR', 1], ['JP', 1], ['IN', 1]])
    const phone = Math.random() < 0.42
    const browser = phone
      ? pick([['Chrome', 5], ['Safari', 5], ['In-app browser', 3], ['Samsung Internet', 1]])
      : pick([['Chrome', 12], ['Firefox', 3], ['Safari', 3], ['Edge', 2]])
    const source = pick([['Direct', 40], ['GitHub', 25], ['My CV', 16], ['LinkedIn', 14], ['Instagram', 9], ['Facebook', 7], ['Google', 6]])
    const pages = 1 + Math.floor(Math.random() * 4)
    for (let page = 0; page < pages; page += 1) {
      const path = page
        ? pick([['/adsb-radar', 6], ['/ask-tomi', 5], ['/dos-games', 4], ['/analytics', 3], ['/cves', 2], ['/my-agents', 2], ['/theme-playground', 1]])
        : '/'
      insert.run(Math.min(at + page * 30, now), path, visitor, country, browser, phone ? 'phone' : 'desktop', page ? null : source)
    }
  }
}

createServer(async (request, response) => {
  const answer = await worker.fetch(
    new Request(`http://localhost:${PORT}${request.url}`, { method: request.method }),
    env,
  )
  response.writeHead(answer.status, Object.fromEntries(answer.headers))
  response.end(await answer.text())
}).listen(PORT, '127.0.0.1', () => console.log(`Sample stats on http://localhost:${PORT}/stats`))
