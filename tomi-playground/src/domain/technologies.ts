import type { AffectedProduct, Cve } from './cve'

export type Technology = {
  id: string
  label: string
  /** Product names to look up. Each one costs a request, so keep the list short. */
  products: string[]
  /** Other vendors use the same product names, so both patterns must match. */
  vendor: RegExp
  product: RegExp
}

const technology = (
  id: string,
  label: string,
  products: string[],
  vendor: RegExp,
  product: RegExp = /./,
): Technology => ({ id, label, products, vendor, product })

export const technologies: Technology[] = [
  technology('nodejs', 'Node.js', ['node'], /^node(\.?js)?$/i, /^node(\.?js)?$/i),
  technology('react', 'React', ['react', 'react-server-dom-webpack'], /^(meta|facebook|react)$/i, /^react(-dom|-server.*)?$/i),
  technology('nextjs', 'Next.js', ['next.js'], /^vercel$/i, /^next\.?js$/i),
  technology('go', 'Go', ['net/http', 'crypto/x509', 'crypto/tls'], /^(go standard library|go toolchain|golang)$/i),
  technology('python', 'Python', ['cpython'], /^python/i, /^c?python$/i),
  technology('django', 'Django', ['django'], /^django(project)?$/i, /^django$/i),
  technology('php', 'PHP', ['php'], /^php( group)?$/i, /^php$/i),
  technology('laravel', 'Laravel', ['framework'], /^laravel$/i),
  technology('wordpress', 'WordPress', ['wordpress'], /^(wordpress(\.org| foundation)?|automattic)$/i, /^wordpress$/i),
  technology('spring', 'Spring', ['spring framework', 'spring boot'], /^(spring|vmware|pivotal)/i, /^spring/i),
  technology('dotnet', '.NET', ['.net 10.0', 'microsoft .net framework 4.8', 'microsoft .net framework 3.5'], /^microsoft$/i, /^(microsoft )?(asp)?\.net/i),
  technology('docker', 'Docker', ['docker desktop', 'moby'], /^(docker|moby)/i),
  technology('kubernetes', 'Kubernetes', ['kubernetes', 'ingress-nginx', 'kube-apiserver'], /^kubernetes/i),
  technology('nginx', 'nginx', ['nginx open source', 'nginx plus'], /^(f5|nginx)/i, /^nginx/i),
  technology('redis', 'Redis', ['redis'], /^redis/i, /^redis$/i),
  technology('mongodb', 'MongoDB', ['mongodb server'], /^mongodb/i),
  technology('linux', 'Linux', ['linux'], /^linux$/i, /^linux/i),
  technology('windows', 'Windows', ['windows 11 version 24h2', 'windows server 2025'], /^microsoft$/i, /^windows/i),
  technology('macos', 'macOS', ['macos'], /^apple$/i, /^macos/i),
  technology('ios', 'iOS', ['ios and ipados'], /^apple$/i, /^(ios|ipados)/i),
  technology('android', 'Android', ['android'], /^google$/i, /^android$/i),
  technology('chrome', 'Chrome', ['chrome'], /^google$/i, /^chrom(e|ium)/i),
]

export function affectsTechnology(cve: Cve, { vendor, product }: Technology) {
  return cve.affected.some(
    (entry: AffectedProduct) =>
      vendor.test(entry.vendor) && product.test(entry.product),
  )
}
