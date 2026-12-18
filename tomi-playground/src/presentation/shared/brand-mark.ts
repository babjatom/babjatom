/** Stroke paths of the ">TB_" prompt mark, in a 1024×1024 space. */
export const BRAND_MARK_PATHS = [
  'M170 428 L252 510 L170 592',
  'M326 428 H450 M384 428 V596',
  'M518 428 V596 H588 A43 43 0 0 0 588 510 H518 M518 428 H578 A41 41 0 0 1 578 510',
  'M708 596 H854',
] as const

export const BRAND_MARK_STROKE_WIDTH = 44

/** Favicon SVG: the mark on a rounded tile, in the given CSS colors. */
export function brandFaviconSvg(tile: string, stroke: string): string {
  const paths = BRAND_MARK_PATHS.map((d) => `<path d="${d}"/>`).join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="122 122 780 780">' +
    `<rect x="122" y="122" width="780" height="780" rx="120" fill="${tile}"/>` +
    `<g fill="none" stroke="${stroke}" stroke-width="${BRAND_MARK_STROKE_WIDTH}" stroke-linecap="round" stroke-linejoin="round">` +
    paths +
    '</g></svg>'
  )
}
