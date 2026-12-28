import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { Reveal } from '@/presentation/shared/reveal'
import { track } from '@/infrastructure/analytics'
import { dosGames } from './dos-games-catalog'
import { DosGameCard } from './dos-game-card'

export function DosGamesPage() {
  const [activeGameId, setActiveGameId] = useState<string | null>(null)
  const activeCardRef = useRef<HTMLLIElement>(null)

  // The card can move to another row when it grows, so bring the player into view.
  useEffect(() => {
    if (activeGameId) activeCardRef.current?.scrollIntoView?.({ block: 'start' })
  }, [activeGameId])

  // Runs for every way out: Back to catalog, another game, another page, or a closed tab.
  useEffect(() => {
    if (!activeGameId) return
    const startedAt = Date.now()
    let recorded = false
    const recordExit = (leavingPage: boolean) => {
      if (recorded) return
      recorded = true
      track(
        'Dos Game Exited',
        { game_id: activeGameId, session_ms: Date.now() - startedAt },
        { leavingPage },
      )
    }
    const onPageHide = () => recordExit(true)
    window.addEventListener('pagehide', onPageHide)
    return () => {
      window.removeEventListener('pagehide', onPageHide)
      recordExit(false)
    }
  }, [activeGameId])

  const startGame = (gameId: string) => {
    track('Dos Game Started', { game_id: gameId })
    setActiveGameId(gameId)
  }

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8">
      <header className="animate-rise">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Dos games
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          A small curated shelf of shareware and freeware DOS classics, playable
          in the browser. Saves stay on this device.
        </p>
      </header>

      <section aria-label="Game catalog">
        {/* Two rows of two on desktop. The game being played takes a full row. */}
        <ul className="grid grid-flow-dense gap-x-8 gap-y-14 lg:grid-cols-2">
          {dosGames.map((game) => {
            const playing = activeGameId === game.id
            return (
              <li
                key={game.id}
                ref={playing ? activeCardRef : undefined}
                className={cn('min-w-0 scroll-mt-4', playing && 'lg:col-span-2')}
              >
                <Reveal>
                  <DosGameCard
                    game={game}
                    playing={playing}
                    onPlay={() => startGame(game.id)}
                    onBack={() => setActiveGameId(null)}
                  />
                </Reveal>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
