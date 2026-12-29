import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useDesignStyle } from '@/presentation/design-style/design-style-provider'

export function DesignStyleControls() {
  const { style, styles, selectStyle } = useDesignStyle()

  return (
    <Card className="animate-rise-delay">
      <CardHeader>
        <CardTitle>Design style</CardTitle>
        <CardDescription>
          What the surfaces are made of. Works with every theme, font, and
          background below.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
          role="group"
          aria-label="Design styles"
        >
          {styles.map((item) => (
            <Button
              key={item.id}
              type="button"
              variant="ghost"
              aria-pressed={item.id === style.id}
              onClick={() => selectStyle(item.id, 'playground')}
              className={cn(
                'h-auto w-full flex-col items-start gap-0.5 whitespace-normal rounded-lg border px-3 py-2 text-left',
                item.id === style.id
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-transparent bg-secondary/50 hover:bg-secondary',
              )}
            >
              <span className="font-medium">{item.name}</span>
              <span className="text-xs font-normal opacity-75">
                {item.description}
              </span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
