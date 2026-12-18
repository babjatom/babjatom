import type { ThemeTokens } from '@/domain/theme'
import { brandFaviconSvg } from '@/presentation/shared/brand-mark'

/** Points the page favicon at the ">TB_" mark drawn in the theme's primary colors. */
export function applyThemeFavicon(tokens: ThemeTokens, doc: Document = document) {
  let link = doc.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!link) {
    link = doc.createElement('link')
    link.rel = 'icon'
    doc.head.appendChild(link)
  }
  const svg = brandFaviconSvg(
    `hsl(${tokens.primary})`,
    `hsl(${tokens['primary-foreground']})`,
  )
  link.type = 'image/svg+xml'
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`
}
