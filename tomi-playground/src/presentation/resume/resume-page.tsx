import { ArrowUpRight, Calendar, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import portrait from '@/assets/portrait.jpg'
import { track } from '@/infrastructure/analytics'
import { downloadCvPdf } from '@/presentation/ask-tomi/download-cv'
import { Reveal } from '@/presentation/shared/reveal'
import { GLOBE_CITIES, GLOBE_DOTS } from './globe-dots'
import { ProjectCard } from './project-card'
import { RESUME_LINKS, RESUME_PROJECTS } from './resume-content'
import { TechCarousel } from './tech-carousel'
import { useSectionView } from './use-section-view'

const YEAR = new Date().getFullYear()

const eyebrowClassName =
  'text-xs font-medium uppercase tracking-wide text-muted-foreground'

const inlineLinkClassName =
  'inline-flex items-baseline gap-1.5 border-b border-dotted border-foreground/70 font-medium text-foreground outline-none hover:border-solid focus-visible:ring-2 focus-visible:ring-ring'

/** Simple Icons (CC0 1.0). */
const LINKEDIN_PATH =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'
const GITHUB_PATH =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'

function SocialLink({
  label,
  href,
  path,
  link,
}: {
  label: string
  href: string
  path: string
  link: 'linkedin' | 'github'
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
      onClick={() => track('Resume Link Clicked', { link, source: 'intro' })}
      className="rounded-sm text-foreground/75 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[1.125rem] w-[1.125rem]"
        fill="currentColor"
        aria-hidden
      >
        <path d={path} />
      </svg>
    </a>
  )
}

function IntroCard() {
  return (
    <div className="resume-card flex items-center overflow-hidden rounded-(--resume-card-radius)">
      <img
        src={portrait}
        alt="Tomas Babjak"
        width={240}
        height={240}
        className="h-32 w-32 shrink-0 rounded-[calc(var(--resume-card-radius)-1px)] object-cover"
      />
      <div className="min-w-0 px-4 py-3">
        <p className={eyebrowClassName}>Building products end to end</p>
        <h1 className="mt-1.5 text-lg font-medium leading-snug sm:text-xl">
          Senior Full-stack Engineer
        </h1>
        <div className="mt-3 flex gap-4">
          <SocialLink
            label="LinkedIn"
            href={RESUME_LINKS.linkedin}
            path={LINKEDIN_PATH}
            link="linkedin"
          />
          <SocialLink
            label="GitHub"
            href={RESUME_LINKS.github}
            path={GITHUB_PATH}
            link="github"
          />
        </div>
      </div>
    </div>
  )
}

function CvCard() {
  return (
    <button
      type="button"
      aria-label="Download complete resume"
      onClick={() => {
        track('Resume Link Clicked', { link: 'download_cv', source: 'intro' })
        downloadCvPdf('fullstack')
      }}
      className="resume-card group relative flex h-[8.125rem] cursor-pointer flex-col items-start justify-between overflow-hidden rounded-(--resume-card-radius) px-6 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <svg
        viewBox="0 0 200 200"
        className="absolute -right-6 top-2 h-48 w-48"
        aria-hidden
      >
        <path
          d={GLOBE_DOTS}
          fill="none"
          stroke="hsl(var(--foreground) / 0.5)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {GLOBE_CITIES.map((city) => (
          <circle
            key={city.name}
            cx={city.x}
            cy={city.y}
            r="3.2"
            fill="hsl(var(--primary))"
          />
        ))}
      </svg>
      <span className="relative flex items-center gap-2">
        <ArrowUpRight
          className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden
        />
        Complete resume
      </span>
      <span className="relative rounded-(--resume-control-radius) border border-border bg-secondary/90 px-3 py-1.5 text-xs text-secondary-foreground">
        Working remotely
      </span>
    </button>
  )
}

export function ResumePage() {
  const aboutEndRef = useSectionView<HTMLParagraphElement>('about')
  return (
    <div className="mx-auto flex w-full max-w-[45rem] flex-col gap-10 pt-2">
      <div className="animate-rise grid gap-4 sm:grid-cols-[1.54fr_1fr]">
        <IntroCard />
        <CvCard />
      </div>

      <section
        className="animate-rise-delay px-2 sm:px-6"
        aria-labelledby="resume-about"
      >
        <h2 id="resume-about" className={eyebrowClassName}>
          About me
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-foreground/85">
          Hi! I’m Tomas. For over 15 years I’ve worked with teams in Prague,
          Singapore, Bangkok and Los Angeles, from early startups to companies
          at scale. Most of my recent work is in React, Next.js, Go and Node.js
          on AWS and GCP, using Claude Code and experimenting with open-source
          LLMs.
        </p>
        <p
          ref={aboutEndRef}
          className="mt-4 text-lg leading-relaxed text-foreground/85"
        >
          Reach me via{' '}
          <a
            href={RESUME_LINKS.email}
            className={inlineLinkClassName}
            onClick={() =>
              track('Resume Link Clicked', { link: 'email', source: 'about' })
            }
          >
            <Mail className="h-4 w-4 self-center" aria-hidden />
            email
          </a>{' '}
          or{' '}
          <a
            href={RESUME_LINKS.bookCall}
            target="_blank"
            rel="noreferrer"
            className={inlineLinkClassName}
            onClick={() =>
              track('Resume Link Clicked', {
                link: 'book_call',
                source: 'about',
              })
            }
          >
            <Calendar className="h-4 w-4 self-center" aria-hidden />
            book a call
          </a>{' '}
          with me.
        </p>
      </section>

      <TechCarousel />

      <section aria-labelledby="resume-projects">
        <h2
          id="resume-projects"
          className={`${eyebrowClassName} px-2 sm:px-6`}
        >
          Projects
        </h2>
        <div className="mt-5 flex flex-col gap-14">
          {RESUME_PROJECTS.map((project) => (
            <Reveal key={project.id}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </section>

      <footer className="flex justify-between gap-4 px-2 pt-6 text-sm text-muted-foreground sm:px-6">
        <p>© {YEAR} Tomas Babjak</p>
        <Link
          to="/privacy"
          className="rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() =>
            track('Nav Clicked', { to: '/privacy', source: 'home' })
          }
        >
          Privacy
        </Link>
      </footer>
    </div>
  )
}
