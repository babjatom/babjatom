import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdsbRadarPage } from '@/presentation/adsb-radar/adsb-radar-page'
import { AnalyticsPage } from '@/presentation/analytics/analytics-page'
import { AskTomiPage } from '@/presentation/ask-tomi/ask-tomi-page'
import { TomiChatProvider } from '@/presentation/ask-tomi/use-tomi-chat'
import { DesignStyleProvider } from '@/presentation/design-style/design-style-provider'
import { DosGamesPage } from '@/presentation/dos-games/dos-games-page'
import { FontProvider } from '@/presentation/font/font-provider'
import { MazeProvider } from '@/presentation/maze/maze-provider'
import { MyAgentsPage } from '@/presentation/my-agents/my-agents-page'
import { PrivacyPage } from '@/presentation/privacy/privacy-page'
import { RecentCvesPage } from '@/presentation/recent-cves/recent-cves-page'
import { ResumePage } from '@/presentation/resume/resume-page'
import { AppShell } from '@/presentation/shell/app-shell'
import { PageViewTracker } from '@/presentation/shell/page-view-tracker'
import { ThemeProvider } from '@/presentation/theme/theme-provider'
import { ComponentShowcase } from '@/presentation/theme-playground/component-showcase'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export default function App() {
  return (
    <ThemeProvider>
      <DesignStyleProvider>
        <FontProvider>
          <MazeProvider>
            <BrowserRouter basename={basename}>
              <TomiChatProvider>
                <PageViewTracker />
                <Routes>
                  <Route element={<AppShell />}>
                    <Route index element={<ResumePage />} />
                    <Route path="ask-tomi" element={<AskTomiPage />} />
                    <Route path="adsb-radar" element={<AdsbRadarPage />} />
                    <Route path="theme-playground" element={<ComponentShowcase />} />
                    <Route path="analytics" element={<AnalyticsPage />} />
                    <Route path="dos-games" element={<DosGamesPage />} />
                    <Route path="cves" element={<RecentCvesPage />} />
                    <Route path="my-agents" element={<MyAgentsPage />} />
                    <Route path="privacy" element={<PrivacyPage />} />
                    <Route path="tomi-ai" element={<Navigate to="/ask-tomi" replace />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Route>
                </Routes>
              </TomiChatProvider>
            </BrowserRouter>
          </MazeProvider>
        </FontProvider>
      </DesignStyleProvider>
    </ThemeProvider>
  )
}
