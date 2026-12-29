import { Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useDesignStyle } from './design-style-provider'

/** Header button on the Resume that opens the list of design styles. */
export function DesignStyleMenu() {
  const { style, styles, selectStyle } = useDesignStyle()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-(--resume-control-radius)"
          aria-label="Design style"
          title="Design style"
        >
          <Layers className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-44 rounded-(--resume-panel-radius) p-2"
      >
        <DropdownMenuRadioGroup
          value={style.id}
          onValueChange={(id) => selectStyle(id, 'resume_menu')}
        >
          {styles.map((item) => (
            <DropdownMenuRadioItem
              key={item.id}
              value={item.id}
              className="rounded-(--resume-control-radius) pr-3"
            >
              {item.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
