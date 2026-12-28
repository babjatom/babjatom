import { useEffect, useRef } from 'react'
import { track } from '@/infrastructure/analytics'

/** Sections already counted. A visitor who comes back to the Resume is not counted twice. */
const viewed = new Set<string>()

/**
 * Records once per page load that a section was on the screen. Put the ref on a
 * small element, because the whole element must be visible.
 */
export function useSectionView<T extends Element>(section: string) {
  const ref = useRef<T>(null)

  useEffect(() => {
    if (!ref.current || viewed.has(section)) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        if (viewed.has(section)) return
        viewed.add(section)
        track('Resume Section Viewed', { section })
      },
      { threshold: 1 },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [section])

  return ref
}
