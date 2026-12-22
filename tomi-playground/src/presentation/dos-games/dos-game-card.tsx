import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { DosGame } from './dos-games-catalog'
import { DosGamePlayer } from './dos-game-player'

type DosGameCardProps = {
  game: DosGame
  playing: boolean
  onPlay: () => void
  onBack: () => void
}

/** Same look as the project cards on the Resume. The player replaces the picture. */
export function DosGameCard({ game, playing, onPlay, onBack }: DosGameCardProps) {
  return (
    <article aria-labelledby={`dos-game-${game.id}`}>
      {playing ? null : (
        <div className="resume-card relative aspect-[16/10] overflow-hidden rounded-(--resume-card-radius)">
          <img
            src={game.image.src}
            alt={game.image.alt}
            width={1280}
            height={800}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            aria-label={`Start ${game.title}`}
            onClick={onPlay}
            className="absolute inset-0 cursor-pointer rounded-(--resume-card-radius) outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          />
        </div>
      )}
      <div className={playing ? undefined : 'mt-4 px-2 sm:px-6'}>
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id={`dos-game-${game.id}`}
            className="font-display text-xl font-semibold"
          >
            {game.title}
          </h2>
          <p className="shrink-0 text-sm text-foreground/80">{game.year}</p>
        </div>
        {game.summary ? (
          <p className="mt-1 text-muted-foreground">{game.summary}</p>
        ) : null}
        <p className="mt-1 text-sm text-foreground/80">{game.credit}</p>
        {playing ? null : (
          <Button type="button" size="sm" className="mt-3" onClick={onPlay}>
            <Play className="h-4 w-4" aria-hidden />
            Play {game.title}
          </Button>
        )}
      </div>
      {playing ? (
        <div className="mt-4">
          <DosGamePlayer game={game} onBack={onBack} />
        </div>
      ) : null}
    </article>
  )
}
