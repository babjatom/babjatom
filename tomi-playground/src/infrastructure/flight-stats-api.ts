import { parseDayList, parseDayStats, type DayStats } from '@/domain/flight-stats'

/** Public files of the pi-adsb receiver. A new day arrives at 04:00 Bangkok time. */
const STATS_URL = import.meta.env.DEV
  ? '/plane-stats'
  : 'https://pi-adsb.tomibabjak.dev/stats'

async function getJson(file: string): Promise<unknown> {
  const response = await fetch(`${STATS_URL}/${file}`)
  if (!response.ok) throw new Error(`${file} answered ${response.status}`)
  return response.json()
}

/** Days that have a file, oldest first. */
export async function fetchStatDays(): Promise<string[]> {
  return parseDayList(await getJson('index.json'))
}

export async function fetchDayStats(day: string): Promise<DayStats> {
  return parseDayStats(await getJson(`${day}.json`))
}
