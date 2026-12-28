import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { isTrackingOff, setTrackingOff } from '@/infrastructure/analytics'

function TrackingSwitch() {
  const [recording, setRecording] = useState(() => !isTrackingOff())
  return (
    <div data-surface="card" className="flex items-center justify-between gap-4 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="space-y-1.5">
        <Label htmlFor="record-visits">Record my visits</Label>
        <p id="record-visits-hint" className="text-muted-foreground">
          Turn this off, and this browser sends no analytics events and is not counted.
        </p>
      </div>
      <Switch
        id="record-visits"
        aria-describedby="record-visits-hint"
        checked={recording}
        onCheckedChange={(next) => {
          setTrackingOff(!next)
          setRecording(next)
        }}
      />
    </div>
  )
}

export function PrivacyPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 animate-rise">
      <header>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Privacy
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Short note for this personal portfolio — not a product privacy program.
        </p>
      </header>

      <div className="space-y-5 text-sm leading-relaxed text-foreground/90">
        <p>
          This site does not use advertising cookies. Anonymous Mixpanel product
          analytics record interactions such as page views, the parts of the
          Resume that you see, contact and project links, theme, design style, and font
          choices, background and maze settings, Ask Tomi chips, composer, and
          send/result events, Recent CVEs filters and opened CVEs, My agents
          source links, and Dos games play sessions. Events go to Mixpanel’s EU
          endpoint. Without a configured token, tracking stays off.
        </p>

        <p>
          A small visit counter of my own runs on Cloudflare (
          <code className="break-all rounded bg-muted px-1 py-0.5 text-xs">
            homepage-stats.tomibabjak.workers.dev
          </code>
          ). For each page view it saves the time, the page, your country, your
          browser name, phone or desktop, the site that you came from, and a
          random visitor id from this browser. It does not save your IP
          address. It deletes the data after about one year. The Analytics page
          shows only totals.
        </p>

        <TrackingSwitch />

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">Hosting</h2>
          <p>
            The playground is hosted on GitHub Pages. GitHub (and any CDN in
            front of it) may process request metadata such as IP address, user
            agent, and referrer in access logs in order to serve the site.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">Local storage</h2>
          <p>
            Theme, design style, font, and background preferences are stored only in your
            browser (
            <code className="rounded bg-muted px-1 py-0.5 text-xs">
              localStorage
            </code>
            ). That data does not leave your device for theming, typefaces, or
            ambient background choices and maze settings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">Ask Tomi</h2>
          <p>
            If you use Ask Tomi, the question text and a short-lived session id
            are sent to a Cloudflare Worker (
            <code className="break-all rounded bg-muted px-1 py-0.5 text-xs">
              tomi-interview-bot.tomibabjak.workers.dev
            </code>
            ) to generate a reply. Match to your JD sends job-description text
            to the same Worker after this browser reads a PDF or DOCX. The site
            does not keep the uploaded file. Do not send
            secrets, passwords, or other sensitive information. Questions and
            answers stay in this browser for about 30 minutes. This site then
            removes them. The session id rotates after about 30 minutes of
            inactivity.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">Recent CVEs</h2>
          <p>
            When you open Recent CVEs, your browser loads the public CVE
            lists from GitHub (
            <code className="break-all rounded bg-muted px-1 py-0.5 text-xs">
              raw.githubusercontent.com
            </code>
            ) and CVE sighting counts from CIRCL, Luxembourg’s computer
            security response center (
            <code className="break-all rounded bg-muted px-1 py-0.5 text-xs">
              vulnerability.circl.lu
            </code>
            ). If you filter by technology, CIRCL also receives the product
            names to look up. Both receive normal request metadata such as
            your IP address.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">
            GitHub profile pixel
          </h2>
          <p>
            The GitHub profile README may load a visitor-counter image from a
            Cloudflare Worker (
            <code className="break-all rounded bg-muted px-1 py-0.5 text-xs">
              github-visitors-tracking.tomibabjak.workers.dev
            </code>
            ). That request can include typical image-request metadata when the
            README is viewed on GitHub.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">Contact</h2>
          <p>
            Questions about this page:{' '}
            <a
              href="https://github.com/babjatom"
              className="underline underline-offset-4 hover:text-foreground"
              rel="noreferrer"
              target="_blank"
            >
              github.com/babjatom
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
