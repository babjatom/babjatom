/**
 * A design style is the material a surface is made of: borders, shadows, blur.
 * It holds no colors, so every color theme works with every style.
 * The looks live in `src/styles/design-styles.css`, keyed by `id`.
 */
export type DesignStyle = {
  id: string
  name: string
  description: string
}

export const DEFAULT_DESIGN_STYLE_ID = 'original'

export const designStyles: DesignStyle[] = [
  {
    id: 'original',
    name: 'Original',
    description: 'Clean cards with a thin two-color rim',
  },
  {
    id: 'glass',
    name: 'Glass',
    description: 'Frosted, see-through layers over soft light',
  },
  {
    id: 'material',
    name: 'Material',
    description: 'Tinted surfaces, pill buttons, soft elevation',
  },
  {
    id: 'neobrutalism',
    name: 'Neobrutalism',
    description: 'Thick outlines and hard offset shadows',
  },
  {
    id: 'soft',
    name: 'Soft UI',
    description: 'Shapes pressed out of the page itself',
  },
]

export function findDesignStyle(id: string | null): DesignStyle | undefined {
  return designStyles.find((style) => style.id === id)
}
