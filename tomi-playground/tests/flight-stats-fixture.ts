import type { DayStats } from '@/domain/flight-stats'

/** One day file. `visits` scales the numbers so that days differ. */
export function dayFile(day: string, visits: number): DayStats {
  return {
    day,
    totals: { planes: visits / 2, visits, ufo_visits: 7, new_planes: 5 },
    hours: Array.from({ length: 24 }, (_, hour) => ({
      hour,
      planes: hour,
      visits: hour * 2,
    })),
    types: [
      { type: 'A320', wtc: 'M', planes: 10, visits: visits - 30 },
      { type: 'B77W', wtc: 'H', planes: 5, visits: 20 },
      { type: null, wtc: null, planes: 2, visits: 10 },
    ],
    airlines: [
      { code: 'THA', planes: 6, visits: visits - 50 },
      { code: 'AIQ', planes: 4, visits: 30 },
    ],
    rare_types: [{ type: 'C510', planes_ever: 1 }],
    records: {
      highest: {
        value: 126600,
        unit: 'ft',
        callsign: 'TVJ567',
        icao: '885b46',
        type: 'B38M',
        ts: 1798109308,
      },
      farthest: {
        value: 389,
        unit: 'km',
        callsign: 'MMA372',
        icao: '704009',
        type: 'A320',
        ts: 1798128217,
      },
    },
    emergencies: [],
  }
}
