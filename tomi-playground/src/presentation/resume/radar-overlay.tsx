import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import iphone from '@/assets/iphone/iphone.webp'
import { ADSB_URL } from '@/presentation/adsb-radar/adsb-url'

/**
 * The live radar over the home page, where the map is usable. It fills a phone's
 * screen. On a larger screen it runs inside a photo of an iPhone, with the page
 * blurred around it (`.radar-phone` in index.css).
 */
export function RadarOverlay({
  open,
  onClose,
  onClosed,
}: {
  open: boolean
  onClose: () => void
  /** Runs once it is gone, to give the focus back. */
  onClosed: () => void
}) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background/60 backdrop-blur-xl" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onCloseAutoFocus={onClosed}
          className="radar-phone fixed inset-0 z-50 m-auto bg-background outline-none"
        >
          <DialogPrimitive.Title className="sr-only">
            Live ADS-B radar
          </DialogPrimitive.Title>
          <img src={iphone} alt="" className="radar-phone-photo" />
          {/* First in the tab order, so Escape reaches the dialog and not the map. */}
          <DialogPrimitive.Close
            aria-label="Close the radar"
            className="fixed right-3 top-[calc(env(safe-area-inset-top)+0.75rem)] z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-card-foreground shadow-lg outline-none transition-colors hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring sm:right-5 sm:top-5"
          >
            <X className="h-5 w-5" aria-hidden />
          </DialogPrimitive.Close>
          <iframe
            title="Live ADS-B radar map"
            src={ADSB_URL}
            className="radar-phone-screen border-0"
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
