import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { track } from '@/infrastructure/analytics'
import { countPageView } from '@/infrastructure/site-stats-api'

export function PageViewTracker() {
  const location = useLocation()

  useEffect(() => {
    track('Page Viewed', { path: location.pathname })
    countPageView(location.pathname)
  }, [location.pathname])

  return null
}
