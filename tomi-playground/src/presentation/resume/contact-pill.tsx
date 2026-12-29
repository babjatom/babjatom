import { type FormEvent, useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, Calendar, Mail, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { track } from '@/infrastructure/analytics'
import { cn } from '@/lib/utils'
import { useTomiChat } from '@/presentation/ask-tomi/use-tomi-chat'
import { RESUME_LINKS } from './resume-content'

/**
 * Opens a small panel to book, email, or ask. A question is sent right away and
 * the visitor lands on Ask Tomi, where the answer is already on its way.
 * Sits in the middle of the header, and at the bottom of the screen on a phone.
 */
export function ContactPill() {
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const navigate = useNavigate()
  const { send, pending } = useTomiChat()
  const hasQuestion = question.trim().length > 0

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    // The chat ignores a question while it still answers the last one.
    if (!hasQuestion || pending) return
    void send(question, { source: 'typed', submit_method: 'resume' })
    navigate('/ask-tomi')
  }

  return (
    <div
      ref={rootRef}
      className="absolute left-1/2 top-[calc(100dvh-4.5rem)] -translate-x-1/2 sm:top-[calc(env(safe-area-inset-top)+1rem)]"
    >
      <button
        ref={triggerRef}
        type="button"
        data-surface="pill"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (!open) track('Contact Panel Opened', {})
          setOpen(!open)
        }}
        className="flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-(--resume-control-radius) border border-border bg-secondary px-4 text-sm text-secondary-foreground shadow-lg outline-none transition-colors hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring sm:shadow-none"
      >
        Book a call or ask me
        {open && <X className="h-4 w-4" aria-hidden />}
      </button>

      <div
        id={panelId}
        role="region"
        data-surface="panel"
        aria-label="Contact Tomi"
        hidden={!open}
        className={cn(
          'absolute bottom-full left-1/2 mb-2 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 rounded-(--resume-panel-radius) border border-border bg-card p-4 text-card-foreground shadow-2xl sm:bottom-auto sm:top-full sm:mb-0 sm:mt-2',
        )}
      >
        <p className="px-1 font-medium">Hey! Let’s chat 👋</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button asChild className="rounded-(--resume-control-radius)">
            <a
              href={RESUME_LINKS.bookCall}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                track('Resume Link Clicked', {
                  link: 'book_call',
                  source: 'contact_panel',
                })
              }
            >
              <Calendar className="h-4 w-4" aria-hidden />
              Book a call
            </a>
          </Button>
          <Button asChild variant="outline" className="rounded-(--resume-control-radius)">
            <a
              href={RESUME_LINKS.email}
              onClick={() =>
                track('Resume Link Clicked', {
                  link: 'email',
                  source: 'contact_panel',
                })
              }
            >
              <Mail className="h-4 w-4" aria-hidden />
              Email me
            </a>
          </Button>
        </div>
        <form
          onSubmit={handleSubmit}
          data-surface="field"
          className="mt-2 flex h-12 items-center rounded-(--resume-control-radius) border border-input bg-background pl-4 pr-1.5 focus-within:ring-2 focus-within:ring-ring"
        >
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            aria-label="Ask me anything"
            placeholder="Ask me anything now"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
          />
          {hasQuestion && (
            <Button
              type="submit"
              size="sm"
              disabled={pending}
              className="animate-fade-in-up rounded-(--resume-control-radius)"
            >
              Tomi AI
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          )}
        </form>
      </div>
    </div>
  )
}
