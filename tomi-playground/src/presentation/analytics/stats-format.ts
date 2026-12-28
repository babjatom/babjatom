export const number = (value: number) => value.toLocaleString('en-US')

export const MAIN_COLOR = 'hsl(var(--primary))'
export const QUIET_COLOR =
  'color-mix(in oklab, hsl(var(--muted-foreground)) 60%, hsl(var(--card)))'

/** Colorblind-safe in this order, one set for light and one for dark cards. */
export const LINE_COLORS = {
  light: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac'],
  dark: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b'],
}
