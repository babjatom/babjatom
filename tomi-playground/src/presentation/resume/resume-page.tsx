import { Calendar, FileDown, Mail, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import portrait from '@/assets/portrait.jpg'
import { Button } from '@/components/ui/button'
import { track } from '@/infrastructure/analytics'
import { downloadCvPdf } from '@/presentation/ask-tomi/download-cv'
import { Reveal } from '@/presentation/shared/reveal'
import { ProjectCard } from './project-card'
import { RESUME_LINKS, RESUME_PROJECTS } from './resume-content'
import { TechCarousel } from './tech-carousel'

const textLinkClassName =
  'rounded-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring'

function ProfileLinks() {
  return (
    <>
      <a
        href={RESUME_LINKS.linkedin}
        target="_blank"
        rel="noreferrer"
        className={textLinkClassName}
        onClick={() => track('Resume Link Clicked', { link: 'linkedin' })}
      >
        LinkedIn
      </a>
      <a
        href={RESUME_LINKS.github}
        target="_blank"
        rel="noreferrer"
        className={textLinkClassName}
        onClick={() => track('Resume Link Clicked', { link: 'github' })}
      >
        GitHub
      </a>
    </>
  )
}

function BookCallButton() {
  return (
    <Button asChild>
      <a
        href={RESUME_LINKS.bookCall}
        target="_blank"
        rel="noreferrer"
        onClick={() => track('Resume Link Clicked', { link: 'book_call' })}
      >
        <Calendar className="h-4 w-4" aria-hidden />
        Book a call
      </a>
    </Button>
  )
}

export function ResumePage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-16 pb-10 pt-6 sm:gap-24 sm:pt-14">
      <header className="animate-rise">
        <img
          src={portrait}
          alt="Tomas Babjak"
          width={240}
          height={240}
          className="h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28"
        />
        <p className="mt-6 text-lg text-muted-foreground">Hi! I’m Tomas.</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-tight sm:text-6xl">
          Senior Full-stack Engineer
        </h1>
        <p className="mt-4 max-w-xl text-lg text-foreground/85">
          I build and ship products end to end, from small fixes to complex
          production systems.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <BookCallButton />
          <Button asChild variant="outline">
            <Link
              to="/ask-tomi"
              onClick={() =>
                track('Nav Clicked', { to: '/ask-tomi', source: 'home' })
              }
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              Ask Tomi
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              track('Resume Link Clicked', { link: 'download_cv' })
              downloadCvPdf('fullstack')
            }}
          >
            <FileDown className="h-4 w-4" aria-hidden />
            Download CV
          </Button>
        </div>
        <div className="mt-5 flex flex-wrap gap-5 text-sm">
          <ProfileLinks />
          <a
            href={RESUME_LINKS.email}
            className={textLinkClassName}
            onClick={() => track('Resume Link Clicked', { link: 'email' })}
          >
            Email
          </a>
        </div>
      </header>

      <TechCarousel />

      <Reveal as="section">
        <h2 className="font-display text-2xl font-semibold">About me</h2>
        <p className="mt-4 text-lg leading-relaxed text-foreground/85">
          For over 15 years I’ve worked with teams in Prague, Singapore, Bangkok
          and Los Angeles, from early startups to companies at scale. Most of my
          recent work is in React, Next.js, Go and Node.js on AWS and GCP, using
          Claude Code and experimenting with open-source LLMs.
        </p>
      </Reveal>

      <section aria-labelledby="resume-projects">
        <h2
          id="resume-projects"
          className="font-display text-2xl font-semibold"
        >
          Projects
        </h2>
        <div className="mt-6 flex flex-col gap-14">
          {RESUME_PROJECTS.map((project) => (
            <Reveal key={project.id}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/70 pt-8">
        <h2 className="font-display text-2xl font-semibold">Let’s talk</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          <BookCallButton />
          <Button asChild variant="outline">
            <a
              href={RESUME_LINKS.email}
              onClick={() => track('Resume Link Clicked', { link: 'email' })}
            >
              <Mail className="h-4 w-4" aria-hidden />
              Email me
            </a>
          </Button>
        </div>
        <div className="mt-8 flex flex-wrap gap-5 text-sm">
          <ProfileLinks />
          <Link
            to="/privacy"
            className={textLinkClassName}
            onClick={() =>
              track('Nav Clicked', { to: '/privacy', source: 'home' })
            }
          >
            Privacy
          </Link>
        </div>
      </footer>
    </div>
  )
}
