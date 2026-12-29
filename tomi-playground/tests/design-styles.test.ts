import { describe, expect, it } from 'vitest'
import { DesignStyleService } from '@/application/design-style-service'
import { designStyles } from '@/domain/design-styles'
import { presetThemes } from '@/domain/presets'
import { isDarkTheme } from '@/domain/theme'
import css from '@/styles/design-styles.css?raw'

function createService(saved: string | null) {
  let id = saved
  return new DesignStyleService({
    loadDesignStyleId: () => id,
    saveDesignStyleId: (next) => {
      id = next
    },
  })
}

describe('design styles', () => {
  // Scenario: Original style when nothing is remembered
  it('starts with Original when nothing or something unknown is saved', () => {
    expect(createService(null).loadActiveStyle().id).toBe('original')
    expect(createService('gone').loadActiveStyle().id).toBe('original')
  })

  it('remembers the selected style', () => {
    const service = createService(null)
    service.selectStyle(designStyles[1]!)
    expect(service.loadActiveStyle()).toBe(designStyles[1])
  })

  it('tells dark themes from light ones', () => {
    const dark = presetThemes
      .filter((theme) => isDarkTheme(theme.tokens))
      .map((theme) => theme.id)
    expect(dark).toContain('olive-night')
    expect(dark).toContain('ink-night')
    expect(dark).not.toContain('ember-day')
  })

  it.each(designStyles.filter((style) => style.id !== 'original'))(
    'has rules for $name',
    ({ id }) => {
      expect(css).toContain(`html[data-style='${id}']`)
    },
  )
})
