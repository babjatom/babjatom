import { ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Reveal } from '@/presentation/shared/reveal'
import { AgentPortrait } from './agent-portrait'
import { type Agent, agents, MODELS_CHECKED } from './agents'

/** Full-row cards have the portrait on the side. On wide screens only the lead has a full row. */
function AgentCard({ agent, lead }: { agent: Agent; lead: boolean }) {
  const headingId = `agent-${agent.id}`
  return (
    <article
      aria-labelledby={headingId}
      className={cn(
        'resume-card flex h-full flex-col overflow-hidden rounded-(--resume-card-radius)',
        'md:flex-row',
        !lead && 'xl:flex-col',
      )}
    >
      <div
        className={cn(
          'flex shrink-0 items-end justify-center bg-primary/10 pt-6',
          'md:w-72',
          !lead && 'xl:w-auto',
        )}
      >
        <div className={cn('h-40 w-40 md:h-56 md:w-56', !lead && 'xl:h-40 xl:w-40')}>
          <AgentPortrait id={agent.id} />
        </div>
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
        {agents.map((agent, index) => (
          <li key={agent.id} className={cn('min-w-0', index === 0 && 'xl:col-span-3')}>
            <Reveal className="h-full">
              <AgentCard agent={agent} lead={index === 0} />
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  )
}
