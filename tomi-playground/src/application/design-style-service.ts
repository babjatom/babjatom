import {
  DEFAULT_DESIGN_STYLE_ID,
  designStyles,
  findDesignStyle,
  type DesignStyle,
} from '@/domain/design-styles'
import type { DesignStylePersistence } from './ports'

export class DesignStyleService {
  private readonly persistence: DesignStylePersistence

  constructor(persistence: DesignStylePersistence) {
    this.persistence = persistence
  }

  loadActiveStyle(): DesignStyle {
    return (
      findDesignStyle(this.persistence.loadDesignStyleId()) ??
      findDesignStyle(DEFAULT_DESIGN_STYLE_ID) ??
      designStyles[0]!
    )
  }

  selectStyle(style: DesignStyle): void {
    this.persistence.saveDesignStyleId(style.id)
  }
}
