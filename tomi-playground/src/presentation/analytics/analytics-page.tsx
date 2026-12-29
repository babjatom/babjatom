import { PlanesSection } from './planes-section'
import { SiteStatsSection } from './site-section'

export function AnalyticsPage() {
  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-10">
      <header className="animate-rise">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Analytics
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Who visits this site, and which planes fly over my ADS-B receiver.
        </p>
      </header>

      <SiteStatsSection />
      <PlanesSection />
    </div>
  )
}
