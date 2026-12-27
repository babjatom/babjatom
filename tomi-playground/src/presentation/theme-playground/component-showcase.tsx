import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { track } from '@/infrastructure/analytics'
import { useFont } from '@/presentation/font/font-provider'
import { Reveal } from '@/presentation/shared/reveal'
import { VisitsDataTable } from '@/presentation/shared/visits-data-table'
import { DesignStyleControls } from '@/presentation/theme-playground/design-style-controls'
import { ThemeFontControls } from '@/presentation/theme-playground/theme-font-controls'
import { useTheme } from '@/presentation/theme/theme-provider'

export function ComponentShowcase() {
  const { theme } = useTheme()
  const { font } = useFont()
  const [notifications, setNotifications] = useState(true)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <header data-surface="card" className="animate-rise relative overflow-hidden rounded-2xl border border-border/70">
        <div className="theme-mesh absolute inset-0 opacity-80" />
        <div className="relative px-6 py-10 sm:px-10">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-foreground/70">
            Active · {theme.name} · {font.name}
          </p>
          <h1 className="font-display mt-3 max-w-2xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Theme Playground
          </h1>
          <p className="mt-3 max-w-xl text-base text-foreground/80 sm:text-lg">
            The same shadcn/ui component system, reshaped by semantic CSS
            variables for color and type — switch themes and fonts here without
            duplicating components.
          </p>
        </div>
      </header>

      <DesignStyleControls />

      <ThemeFontControls />

      <section
        className="animate-rise-delay"
        role="region"
        aria-label={`Typography sample for ${font.name}`}
      >
        <Card>
          <CardHeader>
            <CardTitle>Typography · {font.name}</CardTitle>
            <CardDescription>
              Display and body stacks from the active font preset.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="font-display text-3xl font-bold tracking-tight">
              Display heading in {font.name}
            </p>
            <p className="text-base text-foreground/85">
              Body copy uses the same preset so you can compare readability
              while you switch fonts above.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="animate-rise-delay grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
            <CardDescription>
              Buttons inherit primary, secondary, and destructive tokens.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button
              onClick={() =>
                track('Showcase Control Used', {
                  control: 'button',
                  value: 'primary',
                })
              }
            >
              Primary
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                track('Showcase Control Used', {
                  control: 'button',
                  value: 'secondary',
                })
              }
            >
              Secondary
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                track('Showcase Control Used', {
                  control: 'button',
                  value: 'outline',
                })
              }
            >
              Outline
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                track('Showcase Control Used', {
                  control: 'button',
                  value: 'ghost',
                })
              }
            >
              Ghost
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                track('Showcase Control Used', {
                  control: 'button',
                  value: 'destructive',
                })
              }
            >
              Destructive
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Form controls</CardTitle>
            <CardDescription>
              Inputs, selects, and switches share border and ring tokens.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="project">Project name</Label>
              <Input
                id="project"
                placeholder="aurora-dashboard"
                onBlur={(event) => {
                  if (event.target.value.trim()) {
                    track('Showcase Control Used', {
                      control: 'input',
                      value: 'project',
                    })
                  }
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Density</Label>
              <Select
                defaultValue="comfortable"
                onValueChange={(value) =>
                  track('Showcase Control Used', {
                    control: 'select',
                    value,
                  })
                }
              >
                <SelectTrigger aria-label="Density">
                  <SelectValue placeholder="Choose density" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compact">Compact</SelectItem>
                  <SelectItem value="comfortable">Comfortable</SelectItem>
                  <SelectItem value="spacious">Spacious</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="notifications">Email notifications</Label>
              <Switch
                id="notifications"
                checked={notifications}
                onCheckedChange={(checked) => {
                  setNotifications(checked)
                  track('Showcase Control Used', {
                    control: 'switch',
                    value: checked ? 'on' : 'off',
                  })
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Dialog</CardTitle>
            <CardDescription>
              Overlay surfaces use background and muted foreground tokens.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Dialog
              onOpenChange={(open) => {
                if (open) {
                  track('Showcase Control Used', { control: 'dialog' })
                }
              }}
            >
              <DialogTrigger asChild>
                <Button variant="outline">Open dialog</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Theme preview</DialogTitle>
                  <DialogDescription>
                    Dialogs stay visually consistent across every theme because
                    they consume the same semantic variables.
                  </DialogDescription>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">
                  Active theme: <strong>{theme.name}</strong>
                </p>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </section>

      <Reveal as="section" className="flex flex-col gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold">Recent visits</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Sortable mock data table with row selection, drag reorder, and a
            row actions menu — styled with the active theme tokens.
          </p>
        </div>
        <VisitsDataTable />
      </Reveal>

      <Reveal
        as="section"
        data-surface="card"
        className="rounded-2xl border border-dashed border-border/80 bg-card/50 p-6"
        delayMs={60}
      >
        <h2 className="font-display text-2xl font-semibold">Visual effects</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Mesh gradients, soft pulses, and fade-in-up motion are pure CSS —
          they recolor automatically when theme tokens change.
        </p>
        <Separator className="my-4" />
        <div className="grid gap-4 sm:grid-cols-3">
          {['Primary wash', 'Accent bloom', 'Muted haze'].map((label, index) => (
            <Reveal
              key={label}
              className="theme-mesh rounded-xl border border-border/60 p-5"
              delayMs={index * 90}
            >
              <p className="font-medium">{label}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                CSS-variable driven
              </p>
            </Reveal>
          ))}
        </div>
      </Reveal>
    </div>
  )
}
