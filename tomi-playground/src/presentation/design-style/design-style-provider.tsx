import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { DesignStyleService } from '@/application/design-style-service'
import {
  designStyles,
  findDesignStyle,
  type DesignStyle,
} from '@/domain/design-styles'
import { track } from '@/infrastructure/analytics'
import { createLocalStorageDesignStylePersistence } from '@/infrastructure/local-storage-persistence'

type StyleSource = 'playground' | 'resume_menu'

type DesignStyleContextValue = {
  style: DesignStyle
  styles: DesignStyle[]
  selectStyle: (id: string, source: StyleSource) => void
}

const DesignStyleContext = createContext<DesignStyleContextValue | null>(null)

export function DesignStyleProvider({ children }: { children: ReactNode }) {
  const service = useMemo(
    () => new DesignStyleService(createLocalStorageDesignStylePersistence()),
    [],
  )
  const [style, setStyle] = useState(() => service.loadActiveStyle())

  // Before paint, so a remembered style does not flash the original one first.
  useLayoutEffect(() => {
    document.documentElement.dataset.style = style.id
  }, [style])

  const selectStyle = (id: string, source: StyleSource) => {
    const next = findDesignStyle(id)
    if (!next) return
    service.selectStyle(next)
    setStyle(next)
    track('Design Style Selected', { style_id: next.id, source })
  }

  return (
    <DesignStyleContext.Provider
      value={{ style, styles: designStyles, selectStyle }}
    >
      {children}
    </DesignStyleContext.Provider>
  )
}

export function useDesignStyle() {
  const ctx = useContext(DesignStyleContext)
  if (!ctx) {
    throw new Error('useDesignStyle must be used within DesignStyleProvider')
  }
  return ctx
}
