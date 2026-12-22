import { describe, expect, it } from 'vitest'
import { cveRecordPath, parseCveRecord, severityOf } from '@/domain/cve'

function record(cna: object, adp?: object[]) {
  return {
    cveMetadata: {
      cveId: 'CVE-2026-1234',
      state: 'PUBLISHED',
      datePublished: '2026-12-22T10:00:00.000Z',
    },
    containers: { cna, adp },
  }
}

describe('cve domain', () => {
  it('builds the record path from the ID', () => {
    expect(cveRecordPath('CVE-2026-138775')).toBe('2026/138xxx/CVE-2026-138775.json')
    expect(cveRecordPath('CVE-2026-0042')).toBe('2026/0xxx/CVE-2026-0042.json')
    expect(() => cveRecordPath('../secret')).toThrow()
  })

  it('maps scores to the CVSS rating scale', () => {
    expect([10, 9, 8.9, 7, 6.9, 4, 3.9, 0.1, 0].map(severityOf)).toEqual([
      'Critical', 'Critical', 'High', 'High', 'Medium', 'Medium', 'Low', 'Low', 'None',
    ])
  })

  it('prefers the newest CVSS version', () => {
    const cve = parseCveRecord(
      record({
        metrics: [{ cvssV3_1: { baseScore: 5 } }, { cvssV4_0: { baseScore: 9.3 } }],
      }),
    )
    expect(cve).toMatchObject({ score: 9.3, severity: 'Critical' })
  })

  it('uses a score added by another organization when the publisher gave none', () => {
    const cve = parseCveRecord(
      record({}, [{ metrics: [{ other: {} }, { cvssV3_1: { baseScore: 7.5 } }] }]),
    )
    expect(cve).toMatchObject({ score: 7.5, severity: 'High' })
  })

  it('names the product once and skips n/a', () => {
    const product = (affected: object[]) => parseCveRecord(record({ affected }))?.product
    expect(product([{ vendor: 'n/a', product: 'n/a' }])).toBeNull()
    expect(product([{ vendor: 'n/a', product: 'curl' }])).toBe('curl')
    expect(product([{ vendor: 'Dell', product: 'Dell BIOS' }])).toBe('Dell BIOS')
    expect(product([{ vendor: 'Dell', product: 'BIOS' }, { product: 'x' }])).toBe(
      'Dell BIOS and others',
    )
  })
})
