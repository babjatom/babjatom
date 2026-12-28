import { ExternalLink } from 'lucide-react'
import { track } from '@/infrastructure/analytics'
import { cn } from '@/lib/utils'
import { Reveal } from '@/presentation/shared/reveal'
import { type Agent, agents, MODELS_CHECKED } from './agents'

/** Full-row cards have the logo on the side. On wide screens the others stand three in a row. */
function AgentCard({ agent }: { agent: Agent }) {
  const headingId = `agent-${agent.id}`
  return (
    <article
      aria-labelledby={headingId}
      className={cn(
        'resume-card flex h-full flex-col overflow-hidden rounded-(--resume-card-radius)',
        'md:flex-row',
        !agent.fullRow && 'xl:flex-col',
      )}
    >
      <div
        className={cn(
          'flex shrink-0 items-center justify-center gap-8 bg-primary/10 px-6 py-10',
          'md:w-72',
          !agent.fullRow && 'xl:w-auto',
        )}
      >
        {agent.logos.map((logo) => (
          <svg
            key={logo.name}
            role="img"
            aria-label={`${logo.name} logo`}
            viewBox="0 0 24 24"
            fill="currentColor"
            fillRule="evenodd"
            style={{ color: logo.color }}
            className={agent.logos.length > 1 ? 'h-20 w-20' : 'h-28 w-28'}
          >
            {logo.paths.map((path) => (
              <path key={path} d={path} />
            ))}
          </svg>
        ))}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h2 id={headingId} className="font-display text-2xl font-semibold">
          {agent.role}
        </h2>
        <p className="mt-1">
          <span className="font-semibold">{agent.model}</span>{' '}
          <span className="text-muted-foreground">by {agent.maker}</span>
        </p>
        <ul aria-label="Tasks" className="mt-4 flex flex-wrap gap-2">
          {agent.tasks.map((task) => (
            <li
              key={task}
              className="rounded-md border bg-background/50 px-2 py-0.5 text-sm"
            >
              {task}
            </li>
          ))}
        </ul>
        <p className="mt-4 mb-4 max-w-prose text-foreground/80">{agent.reason}</p>
        <a
          href={agent.source.href}
          target="_blank"
          rel="noreferrer"
          title="Opens in a new tab"
          onClick={() => track('Agent Source Clicked', { agent_id: agent.id })}
          className="mt-auto inline-flex items-center gap-1.5 self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Source: {agent.source.label}
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
        </a>
      </div>
    </article>
  )
}

export function MyAgentsPage() {
  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-8">
      <header className="animate-rise">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          My agents
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          The AI model I would hire for each role on a software team. Last
          checked in {MODELS_CHECKED}.
        </p>
      </header>

      <ul aria-label="Agents" className="grid gap-6 xl:grid-cols-3">
        {agents.map((agent) => (
          <li key={agent.id} className={cn('min-w-0', agent.fullRow && 'xl:col-span-3')}>
            <Reveal className="h-full">
              <AgentCard agent={agent} />
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  )
}
