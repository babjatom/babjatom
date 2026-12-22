export type CveSeverity = 'Critical' | 'High' | 'Medium' | 'Low' | 'None'

export type AffectedProduct = { vendor: string; product: string }

export type Cve = {
  id: string
  title: string | null
  description: string
  product: string | null
  affected: AffectedProduct[]
  publishedAt: string
  score: number | null
  severity: CveSeverity | null
  /** How often the CVE was seen in posts, reports, and scans in the last year. */
  sightings?: number
  /** CISA lists the CVE as used in real attacks. */
  exploited?: boolean
}

/** A CVE to load, with what the ranked list already says about it. */
export type CveRef = Pick<Cve, 'id' | 'sightings' | 'exploited'>

type CvssMetric = { baseScore?: unknown }

type CveContainer = {
  title?: string
  descriptions?: { lang?: string; value?: string }[]
  affected?: { vendor?: string; product?: string; packageName?: string }[]
  metrics?: Record<string, unknown>[]
}

/** The parts of a CVE Record Format 5.x file that the page reads. */
export type CveRecord = {
  cveMetadata?: { cveId?: string; state?: string; datePublished?: string }
  containers?: { cna?: CveContainer; adp?: CveContainer[] }
}

const CVE_ID = /^CVE-(\d{4})-(\d{4,})$/

/** Newest CVSS version first. */
const CVSS_KEYS = ['cvssV4_0', 'cvssV3_1', 'cvssV3_0', 'cvssV2_0']

export function isCveId(value: unknown): value is string {
  return typeof value === 'string' && CVE_ID.test(value)
}

/** Path of a record in the cvelistV5 repository: 2026/138xxx/CVE-2026-138775.json */
export function cveRecordPath(id: string): string {
  const match = CVE_ID.exec(id)
  if (!match) throw new Error(`Not a CVE ID: ${id}`)
  const [, year, number] = match
  return `${year}/${number.slice(0, -3)}xxx/${id}.json`
}

export function cveUrl(id: string): string {
  return `https://www.cve.org/CVERecord?id=${id}`
}

/** CVSS qualitative rating scale. */
export function severityOf(score: number): CveSeverity {
  if (score >= 9) return 'Critical'
  if (score >= 7) return 'High'
  if (score >= 4) return 'Medium'
  if (score > 0) return 'Low'
  return 'None'
}

function findScore(containers: CveContainer[]): number | null {
  for (const container of containers) {
    for (const key of CVSS_KEYS) {
      for (const metric of container.metrics ?? []) {
        const score = (metric[key] as CvssMetric | undefined)?.baseScore
        if (typeof score === 'number') return score
      }
    }
  }
  return null
}

function findProduct(container: CveContainer): string | null {
  const affected = container.affected ?? []
  const known = (value?: string) =>
    value && value.toLowerCase() !== 'n/a' ? value : ''
  for (const entry of affected) {
    const vendor = known(entry.vendor)
    const product = known(entry.product) || known(entry.packageName)
    if (!product) continue
    const name = product.toLowerCase().startsWith(vendor.toLowerCase())
      ? product
      : `${vendor} ${product}`
    return affected.length > 1 ? `${name} and others` : name
  }
  return null
}

const RECENT_YEARS = 2

/** Published in the last 2 years. Attackers still scan for much older CVEs. */
export function isRecent(cve: Pick<Cve, 'publishedAt'>, now = new Date()): boolean {
  const oldest = new Date(now)
  oldest.setFullYear(oldest.getFullYear() - RECENT_YEARS)
  return Date.parse(cve.publishedAt) >= oldest.getTime()
}

/** Rated High or Critical, or already used in real attacks. */
export function isDangerous(cve: Cve): boolean {
  return Boolean(cve.exploited) || (cve.score ?? 0) >= 7
}

/** Returns null for records that are rejected or incomplete. */
export function parseCveRecord(record: CveRecord): Cve | null {
  const { cveId, state, datePublished } = record.cveMetadata ?? {}
  const cna = record.containers?.cna
  if (state !== 'PUBLISHED' || !isCveId(cveId) || !datePublished || !cna) {
    return null
  }

  const descriptions = cna.descriptions ?? []
  const description =
    descriptions.find((entry) => entry.lang?.toLowerCase().startsWith('en')) ??
    descriptions[0]
  const score = findScore([cna, ...(record.containers?.adp ?? [])])

  return {
    id: cveId,
    title: cna.title?.trim() || null,
    description: description?.value?.trim() ?? '',
    product: findProduct(cna),
    affected: (cna.affected ?? []).map(({ vendor, product, packageName }) => ({
      vendor: vendor ?? '',
      product: product || packageName || '',
    })),
    publishedAt: datePublished,
    score,
    severity: score === null ? null : severityOf(score),
  }
}
